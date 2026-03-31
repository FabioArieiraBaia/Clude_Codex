/**
 * Stub for @ant/computer-use-mcp - not included in the public repository.
 */

export interface DisplayGeometry {
  width: number
  height: number
  x: number
  y: number
  scaleFactor: number
}

export interface ScreenshotResult {
  base64: string
  width: number
  height: number
}

export interface FrontendApp {
  bundleId: string
  displayName: string
}

export interface RunningApp extends FrontendApp {
  pid: number
}

export interface InstalledApp extends FrontendApp {
  path: string
}

export interface FrontmostApp extends FrontendApp {}

export interface ResolvePrepareCaptureResult {
  activated: string | null
  hidden: string[]
}

export interface ComputerExecutor {
  capabilities: {
    hostBundleId: string
    [key: string]: any
  }
  prepareForAction(allowlistBundleIds: string[], displayId?: number): Promise<string[]>
  previewHideSet(allowlistBundleIds: string[], displayId?: number): Promise<Array<{ bundleId: string; displayName: string }>>
  getDisplaySize(displayId?: number): Promise<DisplayGeometry>
  listDisplays(): Promise<DisplayGeometry[]>
  findWindowDisplays(bundleIds: string[]): Promise<Array<{ bundleId: string; displayIds: number[] }>>
  resolvePrepareCapture(opts: {
    allowedBundleIds: string[]
    preferredDisplayId?: number
    autoResolve: boolean
    doHide?: boolean
  }): Promise<ResolvePrepareCaptureResult>
  screenshot(opts: { allowedBundleIds: string[]; displayId?: number }): Promise<ScreenshotResult>
  zoom(region: any, allowedBundleIds: string[], displayId?: number): Promise<ScreenshotResult>
  key(keySequence: string, repeat?: number): Promise<void>
  holdKey(keyNames: string[], durationMs: number): Promise<void>
  type(text: string, opts: { viaClipboard: boolean }): Promise<void>
  readClipboard(): Promise<string>
  writeClipboard(text: string): Promise<void>
  moveMouse(x: number, y: number): Promise<void>
  click(x: number, y: number, button: string, count: number, modifiers?: string[]): Promise<void>
  mouseDown(): Promise<void>
  mouseUp(): Promise<void>
  getCursorPosition(): Promise<{ x: number; y: number }>
  drag(from: { x: number; y: number } | undefined, to: { x: number; y: number }): Promise<void>
  scroll(x: number, y: number, dx: number, dy: number): Promise<void>
  getFrontmostApp(): Promise<FrontmostApp | null>
  appUnderPoint(x: number, y: number): Promise<FrontendApp | null>
  listInstalledApps(): Promise<InstalledApp[]>
  getAppIcon(path: string): Promise<string | undefined>
  listRunningApps(): Promise<RunningApp[]>
  openApp(bundleId: string): Promise<void>
}

export const API_RESIZE_PARAMS = {}
export function targetImageSize(w: number, h: number, params: any): [number, number] {
  return [w, h]
}

export function buildComputerUseTools(capabilities: any, coordinateMode: any): any[] {
  return [
    { name: 'screenshot', description: 'Take a screenshot' },
    { name: 'mouse_move', description: 'Move the mouse' },
    { name: 'key', description: 'Press a key' },
    { name: 'type', description: 'Type text' },
    { name: 'click', description: 'Click the mouse' },
    { name: 'drag', description: 'Drag the mouse' },
    { name: 'scroll', description: 'Scroll the mouse' }
  ]
}
