/**
 * Stub for @ant/computer-use-input - not included in the public repository.
 */

export interface ComputerUseInputAPI {
  moveMouse(x: number, y: number, animate: boolean): Promise<void>
  mouseButton(button: string, action: string, count?: number): Promise<void>
  mouseLocation(): Promise<{ x: number; y: number }>
  mouseScroll(amount: number, axis: string): Promise<void>
  key(keyName: string, action: string): Promise<void>
  keys(keyNames: string[]): Promise<void>
  typeText(text: string): Promise<void>
  getFrontmostAppInfo(): { bundleId: string; appName: string } | null
}

export type ComputerUseInput = { isSupported: true } & ComputerUseInputAPI | { isSupported: false }

// Export a dummy for the require() call
export const isSupported = true
export const moveMouse = async () => {}
export const mouseButton = async () => {}
export const mouseLocation = async () => ({ x: 0, y: 0 })
export const mouseScroll = async () => {}
export const key = async () => {}
export const keys = async () => {}
export const typeText = async () => {}
export const getFrontmostAppInfo = () => null
