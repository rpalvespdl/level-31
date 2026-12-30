interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
let ev: InstallEvent | null = null
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e as InstallEvent })
export const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
export const canInstall = () => !!ev
export async function install() { await ev?.prompt(); ev = null }
