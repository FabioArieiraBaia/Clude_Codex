/**
 * Stub for @ant/computer-use-swift - not included in the public repository.
 */

export interface ComputerUseAPI {
  display: {
    getSize(displayId?: number): { width: number; height: number; x: number; y: number; scaleFactor: number }
    listAll(): any[]
  }
  apps: {
    prepareDisplay(allowlist: string[], host: string, displayId?: number): Promise<any>
    previewHideSet(allowlist: string[], displayId?: number): Promise<any[]>
    findWindowDisplays(bundleIds: string[]): Promise<any[]>
    listInstalled(): Promise<any[]>
    iconDataUrl(path: string): string | null
    listRunning(): Promise<any[]>
    open(bundleId: string): Promise<void>
    unhide(bundleIds: string[]): Promise<void>
    appUnderPoint(x: number, y: number): Promise<any>
  }
  screenshot: {
    captureExcluding(allowed: string[], quality: number, w: number, h: number, displayId?: number): Promise<any>
    captureRegion(allowed: string[], x: number, y: number, w: number, h: number, outW: number, outH: number, quality: number, displayId?: number): Promise<any>
  }
  resolvePrepareCapture: (...args: any[]) => Promise<any>
}

// Export dummy methods
export const display = {
  getSize: (displayId?: number) => ({ width: 1920, height: 1080, x: 0, y: 0, scaleFactor: 1 }),
  listAll: () => []
}
export const apps = {
  prepareDisplay: async () => ({ activated: null, hidden: [] }),
  previewHideSet: async () => [],
  findWindowDisplays: async () => [],
  listInstalled: async () => [],
  iconDataUrl: () => null,
  listRunning: async () => [],
  open: async () => {},
  unhide: async () => {},
  appUnderPoint: async () => null
}
export const screenshot = {
  captureExcluding: async () => ({ base64: '', width: 1920, height: 1080 }),
  captureRegion: async () => ({ base64: '', width: 1920, height: 1080 })
}
export const resolvePrepareCapture = async () => ({ activated: null, hidden: [] })
