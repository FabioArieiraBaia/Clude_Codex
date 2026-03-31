/**
 * Stub for @ant/claude-for-chrome-mcp - not included in the public repository.
 */

export interface ClaudeForChromeContext {
  serverName: string
  logger: Logger
  socketPath: string | undefined
  getSocketPaths: () => string[]
  clientTypeId: string
  onAuthenticationError: () => void
  onToolCallDisconnected: () => string
  onExtensionPaired: (deviceId: string, name: string) => void
  getPersistedDeviceId: () => string | undefined
  bridgeConfig?: {
    url: string
    getUserId: () => Promise<string | undefined>
    getOAuthToken: () => Promise<string>
    devUserId?: string
  }
  initialPermissionMode?: PermissionMode
  trackEvent: (eventName: string, metadata?: Record<string, any>) => void
}

export type PermissionMode = 'ask' | 'skip_all_permission_checks' | 'follow_a_plan'

export interface Logger {
  silly(message: string, ...args: any[]): void
  debug(message: string, ...args: any[]): void
  info(message: string, ...args: any[]): void
  warn(message: string, ...args: any[]): void
  error(message: string, ...args: any[]): void
}

export const BROWSER_TOOLS: Array<{ name: string; description: string }> = [
  { name: 'browser_task', description: 'Run a task in the browser' }
]

export function createClaudeForChromeMcpServer(context: ClaudeForChromeContext): any {
  return {
    connect: async (transport: any) => {
      context.logger.info('Stubbed browser MCP server connected')
    }
  }
}
