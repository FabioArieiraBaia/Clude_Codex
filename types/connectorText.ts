/**
 * Stub for connectorText types - not included in the public repository.
 * These are internal Anthropic types for the Claude connector system.
 */

export type ConnectorTextBlock = {
  type: 'connector_text'
  text: string
}

export type ConnectorTextDelta = {
  type: 'connector_text_delta'
  text: string
}

export function isConnectorTextBlock(block: any): block is ConnectorTextBlock {
  return block?.type === 'connector_text'
}
