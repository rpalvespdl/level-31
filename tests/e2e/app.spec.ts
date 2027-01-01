import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

// O dispositivo está em Nova Iorque de propósito: a app tem de seguir os Açores na mesma.
const open = async (page: Page, time: string, onboard = true) => {
  await page.clock.install({ time: new Date(time) })
  await page.goto('./')
  if (onboard) { await page.getByLabel('Como te chamas?').fill('Teste'); await page.getByRole('button', { name: 'Continuar' }).click(); await page.getByRole('button', { name: 'Entrar no Level 31' }).click(); await expect(page.getByRole('navigation')).toBeVisible() }
}
/** Muda de ecrã e espera pelo novo: o endereço muda antes do ecrã, e um teste rápido ainda escrevia no anterior. */
const visit = async (page: Page, route: string) => {
  await page.locator('main').evaluate(m => m.setAttribute('data-old', '')); await page.goto(`./#/${route}`); await page.locator('main:not([data-old])').waitFor()
}
/** Responde a todas as perguntas de uma aula ou revisão. */
const answer = async (page: Page, right = true) => {
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.finished').count()) return
    const q = await page.locator('.ask-q').innerText()
    if (await page.locator('.options').count()) {
      await page.locator('.options button').first().click(); await expect(page.locator('.feedback')).toBeVisible()
      if (await page.getByText('Certo.').count()) await page.getByRole('button', { name: 'Sabia', exact: true }).click()
      else await page.locator('.feedback .btn').click()
    } else { await page.getByRole('button', { name: 'Comparar com a resposta' }).click(); await page.getByRole('button', { name: right ? 'Sabia' : 'Não sabia', exact: true }).click() }
    // Lido de uma só vez na página: em dois passos, o ecrã podia mudar a meio.
    await page.waitForFunction(old => document.querySelector('.finished') || (document.querySelector<HTMLElement>('.ask-q')?.innerText ?? old) !== old, q)
  }
}
const doLesson = async (page: Page) => { await page.getByRole('button', { name: 'Começar a aula' }).click(); await page.getByRole('button', { name: /Responder a/ }).click(); await answer(page) }

test('antes da época: contagem e prólogo sem XP', async ({ page }) => {
  await open(page, '2026-12-30T12:00:00Z')
  await expect(page.getByText('A época começa daqui a 2 dias')).toBeVisible()
  await page.getByRole('button', { name: 'Fazer o prólogo' }).click(); await page.getByRole('button', { name: /Responder a/ }).click(); await answer(page)
  await expect(page.getByRole('heading', { name: 'Prólogo concluído' })).toBeVisible()
  await page.getByRole('button', { name: 'Voltar ao Today' }).click(); await expect(page.locator('.hero-xp')).toHaveText('0 de 250 XP')
})
test('primeiro dia: aula em dois toques, XP uma vez, persiste ao reabrir', async ({ page, context }) => {
  await open(page, '2027-01-01T12:00:00Z')
  await doLesson(page); await expect(page.getByRole('heading', { name: '+10 XP' })).toBeVisible()
  await expect(page.locator('.celebrate')).toContainText('First Steps'); await page.locator('.celebrate .btn').click()
  await page.getByRole('button', { name: 'Voltar ao Today' }).click(); await expect(page.locator('.hero-xp')).toHaveText('10 de 250 XP'); await expect(page.getByText('Feito por hoje')).toBeVisible()
  await page.close()
  const again = await context.newPage(); await again.clock.install({ time: new Date('2027-01-01T18:00:00Z') }); await again.goto('./'); await expect(again.locator('.hero-xp')).toHaveText('10 de 250 XP')
  await again.getByRole('button', { name: 'Reler a aula' }).click(); await expect(again.getByRole('button', { name: /Responder a/ })).toHaveCount(0)
})
test('muda de dia à meia-noite dos Açores com a app aberta', async ({ page }) => {
  await open(page, '2027-01-02T00:58:00Z'); await expect(page.getByText('Dia 1 de 365')).toBeVisible()
  await page.clock.runFor(150_000); await expect(page.getByText('Dia 2 de 365')).toBeVisible()
})
test('último dia do ano e fim da época', async ({ page }) => {
  await open(page, '2028-01-01T00:30:00Z'); await expect(page.getByText('Dia 365 de 365')).toBeVisible()
  await page.clock.runFor(3_600_000); await expect(page.getByText('Season 2027 terminada')).toBeVisible()
})
test('regresso após ausência: uma sugestão, sem pilha de tarefas', async ({ page }) => {
  await open(page, '2027-01-01T12:00:00Z'); await doLesson(page)
  await page.clock.setSystemTime(new Date('2027-01-09T12:00:00Z')); await page.goto('./'); await page.reload()
  await expect(page.getByText(/Recuperar:/)).toHaveCount(1); await expect(page.locator('.hero-xp')).toHaveText('10 de 250 XP')
  await page.getByText(/Recuperar:/).click(); await page.getByRole('button', { name: /Responder a/ }).click(); await answer(page)
  await expect(page.locator('.celebrate')).toContainText('The Comeback')
})
// Dezembro é o último mês a receber aulas: o dia tem de estar vazio para se poder colar uma.
test('importa uma aula do ChatGPT, recusa erros e não duplica', async ({ page }) => {
  await open(page, '2027-12-10T12:00:00Z'); await page.goto('./#/content')
  const paste = async (t: string) => { await page.getByLabel('Texto da aula').fill(t); await page.getByRole('button', { name: 'Verificar' }).click() }
  await paste('{"format":"level31-content","version":1,"lessons":[{"title":"Sem data"}]}'); await expect(page.getByRole('alert')).toContainText('data válida'); await page.getByRole('button', { name: 'Voltar ao texto' }).click()
  const json = '```json\n' + JSON.stringify({ format: 'level31-content', version: 1, lessons: [{ id: 'l31-2027-12-10', date: '2027-12-10', title: 'Aula importada <b>x</b>', category: 'historia', concept: 'C', explanation: 'Texto', questions: [{ type: 'choice', prompt: 'P?', options: ['a', 'b'], answer: 0 }] }] }) + '\n```'
  await paste(json); await page.getByRole('button', { name: 'Importar', exact: true }).last().click()
  await expect(page.getByRole('heading', { name: 'Aula importada <b>x</b>' })).toBeVisible()
  await page.getByRole('button', { name: /Responder a/ }).click(); await answer(page); await expect(page.getByRole('heading', { name: '+10 XP' })).toBeVisible()
  await page.goto('./#/content'); await page.reload(); await paste(json); await expect(page.getByRole('button', { name: 'Nada novo para importar' })).toBeDisabled()
})
test('funciona sem rede: abre, estuda e grava', async ({ page, context }) => {
  await open(page, '2027-01-01T12:00:00Z')
  await page.evaluate(() => navigator.serviceWorker.ready); await expect.poll(() => page.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).length)).toBeGreaterThan(10)
  await context.setOffline(true); await page.reload(); await doLesson(page); await expect(page.getByRole('heading', { name: '+10 XP' })).toBeVisible()
  await page.reload(); await page.goto('./#/today'); await expect(page.locator('.hero-xp')).toHaveText('10 de 250 XP')
  await expect.poll(() => page.evaluate(() => document.fonts.check('700 20px Alegreya'))).toBe(true)
})
test('recebe texto partilhado por outra app', async ({ page }) => {
  await open(page, '2027-02-10T12:00:00Z'); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload()
  await page.evaluate(() => { const f = document.createElement('form'); f.method = 'POST'; f.action = './share'; f.enctype = 'multipart/form-data'; f.innerHTML = '<textarea name="text"># Aula partilhada\n\nTexto que veio do ChatGPT.</textarea>'; document.body.append(f); f.submit() })
  await expect(page.getByText('Aula partilhada', { exact: true })).toBeVisible()
})
test('backup, apagar e restaurar', async ({ page }) => {
  await open(page, '2027-01-01T12:00:00Z'); await doLesson(page); await page.locator('.celebrate .btn').click(); await page.goto('./#/settings')
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }) })
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar backup' }).click()]); const file = await d.path(); expect(JSON.parse(readFileSync(file, 'utf8')).progress.ledger).toHaveLength(1)
  await page.getByRole('button', { name: 'Apagar os meus dados' }).click(); await page.getByRole('button', { name: 'Apagar tudo' }).click(); await expect(page.getByLabel('Como te chamas?')).toBeVisible()
  await page.getByRole('button', { name: 'Continuar' }).click(); await page.getByRole('button', { name: 'Entrar no Level 31' }).click(); await expect(page.locator('.hero-xp')).toHaveText('0 de 250 XP')
  await page.goto('./#/settings'); await page.locator('input[type=file]').setInputFiles(file); await page.getByRole('button', { name: 'Restaurar', exact: true }).click(); await page.goto('./#/today'); await expect(page.locator('.hero-xp')).toHaveText('10 de 250 XP')
})
test('prática semanal exige tempo e descrição', async ({ page }) => {
  await open(page, '2027-01-02T12:00:00Z'); await page.goto('./#/mission/T3:W01'); await page.getByRole('button', { name: '90 min', exact: true }).click(); await page.getByRole('button', { name: 'Registar 90 min' }).click()
  await expect(page.getByRole('button', { name: /Concluir prática/ })).toHaveCount(0)
  await page.getByLabel('O que fizeste e o que aprendeste').fill('Usei pipes para contar linhas e percebi como o grep filtra.'); await page.getByRole('button', { name: 'Registar 90 min' }).click(); await page.getByRole('button', { name: /Concluir prática/ }).click()
  await expect(page.locator('.celebrate')).toContainText('Hands On')
})
test('navegação, largura e zonas de toque em todos os ecrãs, nos dois temas', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => localStorage.setItem('l31-demo', '1')); await page.goto('./'); await expect(page.getByText('Demonstração com dados fictícios')).toBeVisible()
  for (const n of ['Skills', 'Quests', 'Journal', 'Profile', 'Today']) { await page.getByRole('navigation').getByText(n).click(); await expect(page.locator('nav [aria-current]')).toHaveText(n) }
  for (const theme of ['dark', 'light']) for (const r of ['today', 'skills', 'tree/gk', 'tree/se', 'tree/com/com.verbal', 'quests', 'quests/mes', 'quests/grandes', 'mission/T2:W20', 'assessment/2027-04', 'challenge/5', 'major/founder', 'reflect/2027-04', 'roadmap', 'journal', 'note/new', 'profile', 'stats', 'calendar', 'achievements', 'xp', 'content', 'content/prompt', 'settings', 'review', 'lesson/l31-2027-01-04']) {
    await page.goto(`./#/${r}`); await page.evaluate(t => { document.documentElement.dataset.theme = t }, theme); await expect(page.locator('main')).toBeVisible()
    const x = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('button, a.btn, a.row, nav a, input:not(.sr):not([type=checkbox]), select')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 43.5 || b.width < 36) }).map(e => `${e.className || e.tagName}:${e.textContent?.slice(0, 20)}`) }))
    expect(x, `${theme} ${r}`).toEqual({ over: 0, small: [] })
  }
  expect(errors).toEqual([])
})

test('texto por guardar sobrevive a fechar a app, e a nota do fim da aula fica no Journal', async ({ page }) => {
  await open(page, '2027-01-05T12:00:00Z'); const T = 'Texto que demorou dez minutos a escrever.'
  for (const r of ['note/new', 'mission/T2:W01', 'challenge/1', 'reflect/2027-01', 'major/negotiator']) {
    await visit(page, r); await page.locator('textarea').first().fill(T); await page.reload(); await expect(page.locator('textarea').first(), r).toHaveValue(T)
  }
  await page.goto('./#/today'); await doLesson(page); await page.locator('.celebrate .btn').click()
  await page.locator('.finished textarea').fill('A minha nota'); await page.getByRole('button', { name: 'Guardar e voltar ao Today' }).click()
  await expect(page.locator('.hero-xp')).toBeVisible(); while (await page.locator('.celebrate').count()) await page.locator('.celebrate .btn').click()
  await page.getByRole('navigation').getByText('Journal').click(); await expect(page.locator('.entry', { hasText: 'A minha nota' })).toHaveCount(1)
})
test('um duplo toque regista uma sessão, e uma sessão pode ser apagada', async ({ page }) => {
  await open(page, '2027-01-05T12:00:00Z'); await page.goto('./#/mission/T2:W01')
  await page.getByRole('button', { name: 'Registar 30 min' }).dblclick(); await expect(page.getByText('30 min registados.')).toBeVisible()
  await page.getByRole('button', { name: /Apagar a sessão/ }).click(); await page.getByRole('button', { name: 'Apagar sessão', exact: true }).click(); await expect(page.getByText('0 min registados.', { exact: false })).toBeVisible(); await expect(page.getByRole('button', { name: /Apagar a sessão/ })).toHaveCount(0)
})
test('a aula retoma na pergunta e na linha onde ficou', async ({ page }) => {
  await open(page, '2027-01-17T12:00:00Z'); await page.goto('./#/lesson/l31-2027-01-17'); // O rascunho nasce com os efeitos do ecrã; antes disso, a app ainda repõe a posição e desfazia este gesto.
  await page.waitForFunction(() => localStorage.getItem('l31-draft-l31-2027-01-17')); await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(200); await page.reload()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(500)
  await page.getByRole('button', { name: /Responder a/ }).click()
  if (await page.locator('.options').count()) { await page.locator('.options button').first().click(); await page.locator('.feedback button').last().click() } else { await page.getByRole('button', { name: 'Comparar com a resposta' }).click(); await page.getByRole('button', { name: 'Sabia', exact: true }).click() }
  await expect(page.locator('.top h1')).toHaveText(/Pergunta 2/); await page.getByRole('button', { name: 'Voltar ao texto' }).click(); await page.getByRole('button', { name: 'Continuar as perguntas' }).click(); await expect(page.locator('.top h1')).toHaveText(/Pergunta 2/)
})
test('uma edição abandonada pode ser descartada e a seguinte parte do que está gravado', async ({ page }) => {
  await open(page, '2027-01-05T12:00:00Z'); await page.goto('./#/note/new'); await page.getByLabel('Texto').fill('Versão um'); await page.getByRole('button', { name: 'Guardar nota' }).click()
  await page.locator('.celebrate .btn').click(); await page.locator('.entry').click(); const text = page.getByLabel('Texto'), edit = page.getByRole('button', { name: 'Editar' })
  await edit.click(); await text.fill('Abandonada'); await page.reload(); await expect(text).toHaveValue('Abandonada')
  await page.getByRole('button', { name: 'Descartar alterações' }).click(); await expect(page.locator('.prose')).toHaveText('Versão um')
  await edit.click(); await text.fill('Versão dois'); await page.getByRole('button', { name: 'Guardar nota' }).click(); await expect(page.locator('.prose')).toHaveText('Versão dois')
  await edit.click(); await expect(text).toHaveValue('Versão dois'); await expect(page.getByRole('button', { name: 'Descartar alterações' })).toHaveCount(0)
  await page.goto('./#/content'); await page.getByLabel('Texto da aula').fill('Colado'); await page.reload(); await expect(page.getByLabel('Texto da aula')).toHaveValue('Colado'); await page.getByRole('button', { name: 'Limpar' }).click(); await expect(page.getByLabel('Texto da aula')).toHaveValue('')
})
test('o tempo escolhido limita as revisões, e sair a meio guarda o tempo', async ({ page }) => {
  await open(page, '2027-01-01T12:00:00Z')
  for (let d = 1; d <= 7; d++) {
    await page.clock.setSystemTime(new Date(`2027-01-0${d}T12:00:00Z`)); await page.goto(`./#/lesson/l31-2027-01-0${d}`); await page.reload(); await page.getByRole('button', { name: /Responder a/ }).click(); await answer(page, false)
    await page.waitForTimeout(150); while (await page.locator('.celebrate').count()) await page.locator('.celebrate .btn').click() }
  await page.clock.setSystemTime(new Date('2027-01-09T12:00:00Z')); await page.goto('./#/today'); await page.reload()
  const row = page.locator('.plan .row', { hasText: 'revis' }); const all = parseInt(await row.locator('b').innerText()); expect(all).toBeGreaterThan(6)
  await page.getByRole('button', { name: '5 min', exact: true }).click(); await expect(row).toContainText('6 revisões'); await row.click(); await expect(page.locator('.top h1')).toHaveText('Revisão 1 de 6')
  const q = page.locator('.options').or(page.getByRole('button', { name: 'Comparar com a resposta' })); await q.first().waitFor(); await page.clock.runFor(4000)
  if (await page.locator('.options').count()) { await page.locator('.options button').first().click(); await page.locator('.feedback button').last().click() } else { await q.first().click(); await page.getByRole('button', { name: 'Sabia', exact: true }).click() }
  await expect(page.locator('.top h1')).toHaveText('Revisão 2 de 6')
  const sessions = await page.evaluate(() => new Promise<{ count: number; minutes: number }[]>(ok => { const r = indexedDB.open('level31'); r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get('progress'); g.onsuccess = () => { r.result.close(); ok(g.result.reviewSessions) } } }))
  expect(sessions.at(-1)!.count).toBe(1); expect(sessions.at(-1)!.minutes).toBeGreaterThan(0)
})
