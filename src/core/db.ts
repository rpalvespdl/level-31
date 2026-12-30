/**
 * Persistência em IndexedDB.
 * Cada alteração lê, transforma e grava dentro da mesma transação, por isso dois
 * separadores abertos não apagam o trabalho um do outro e uma falha a meio não deixa meio registo.
 */
import type { Content, Progress } from './types.ts'
import type { Day } from './time.ts'

export interface Data { progress: Progress; content: Content }
export interface Snapshot { id: string; day: Day; at: string; reason: string; data: Data }
export const DAILY = 'diário'
/** Limites separados: muitas importações seguidas não podem empurrar as cópias diárias para fora. */
export const KEEP_DAILY = 7, KEEP_OTHER = 5

const req = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })

export class Store {
  private constructor(private db: IDBDatabase) {}
  static async open(name: string): Promise<Store> {
    const r = indexedDB.open(name, 1)
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('snapshots', { keyPath: 'id' }) }
    const db = await req(r)
    db.onversionchange = () => db.close()
    return new Store(db)
  }
  async load(): Promise<Data | undefined> {
    const s = this.db.transaction('kv').objectStore('kv')
    const [progress, content] = await Promise.all([req(s.get('progress')), req(s.get('content'))])
    return progress && content ? { progress, content } : undefined
  }
  /** `fn` tem de ser síncrona e pura: recebe o que está gravado, não o que está em memória. */
  update(initial: Data, fn: (d: Data) => Data, snapshot?: { day: Day; at: string; reason: string }): Promise<Data> {
    return new Promise((ok, no) => {
      const tx = this.db.transaction(['kv', 'snapshots'], 'readwrite', { durability: 'strict' }), kv = tx.objectStore('kv'), snaps = tx.objectStore('snapshots')
      let out: Data, failure: unknown
      tx.oncomplete = () => ok(out); tx.onabort = () => no(failure ?? tx.error); tx.onerror = () => {}
      const p = kv.get('progress'), c = kv.get('content')
      c.onsuccess = () => {
        try {
          const cur: Data = p.result && c.result ? { progress: p.result, content: c.result } : initial
          if (snapshot && p.result) {
            const id = snapshot.reason === DAILY ? snapshot.day : `${snapshot.at} ${snapshot.reason}`
            snaps.put({ id, ...snapshot, data: cur })
            const keys = snaps.getAllKeys()
            keys.onsuccess = () => {
              const all = (keys.result as string[]).sort(), daily = all.filter(k => k.length === 10), other = all.filter(k => k.length > 10)
              for (const k of [...daily.slice(0, -KEEP_DAILY), ...other.slice(0, -KEEP_OTHER)]) snaps.delete(k)
            }
          }
          const next = fn(cur)
          out = next === cur ? cur : { progress: { ...next.progress, rev: cur.progress.rev + 1 }, content: next.content }
          if (out !== cur || !p.result) { kv.put(out.progress, 'progress'); if (out.content !== cur.content || !c.result) kv.put(out.content, 'content') }
        } catch (e) { failure = e; tx.abort() }
      }
    })
  }
  async snapshots(): Promise<Snapshot[]> {
    return (await req(this.db.transaction('snapshots').objectStore('snapshots').getAll()) as Snapshot[]).sort((a, b) => b.at.localeCompare(a.at))
  }
  close() { this.db.close() }
}
