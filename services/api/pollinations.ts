/**
 * Pollinations AI Adapter
 * 
 * This module intercepts Anthropic SDK calls and redirects them to the
 * Pollinations API (OpenAI-compatible) using the GLM model.
 * 
 * It works by wrapping the Anthropic client's `beta.messages.create()` method
 * to translate between Anthropic's message format and OpenAI's chat format.
 */

const POLLINATIONS_BASE_URL = process.env.POLLINATIONS_BASE_URL || 'https://gen.pollinations.ai/v1'
const POLLINATIONS_API_KEY = process.env.POLLINATIONS_API_KEY || ''
const POLLINATIONS_MODEL = process.env.POLLINATIONS_MODEL || 'glm'

export function isPollinationsEnabled(): boolean {
  return process.env.USE_POLLINATIONS === 'true' && !!POLLINATIONS_API_KEY
}

// Convert Anthropic system prompt blocks to a single string
function flattenSystemPrompt(system: any): string {
  if (!system) return ''
  if (typeof system === 'string') return system
  if (Array.isArray(system)) {
    return system
      .map((block: any) => {
        if (typeof block === 'string') return block
        if (block.type === 'text') return block.text
        return ''
      })
      .filter(Boolean)
      .join('\n\n')
  }
  return ''
}

// Convert Anthropic messages to OpenAI format
function convertMessages(messages: any[]): any[] {
  const result: any[] = []

  for (const msg of messages) {
    if (msg.role === 'user') {
      if (typeof msg.content === 'string') {
        result.push({ role: 'user', content: msg.content })
      } else if (Array.isArray(msg.content)) {
        // Handle content blocks (text, tool_result, images, etc.)
        const parts: string[] = []
        const toolResults: any[] = []

        for (const block of msg.content) {
          if (block.type === 'text') {
            parts.push(block.text)
          } else if (block.type === 'tool_result') {
            toolResults.push(block)
          } else if (block.type === 'image') {
            parts.push('[Image attached]')
          }
        }

        // Tool results become separate "tool" role messages
        for (const tr of toolResults) {
          const content = typeof tr.content === 'string'
            ? tr.content
            : Array.isArray(tr.content)
              ? tr.content.map((b: any) => b.type === 'text' ? b.text : '').join('\n')
              : JSON.stringify(tr.content)
          result.push({
            role: 'tool',
            tool_call_id: tr.tool_use_id,
            content: content || (tr.is_error ? 'Error' : 'Success'),
          })
        }

        if (parts.length > 0) {
          result.push({ role: 'user', content: parts.join('\n') })
        }
      }
    } else if (msg.role === 'assistant') {
      if (typeof msg.content === 'string') {
        result.push({ role: 'assistant', content: msg.content })
      } else if (Array.isArray(msg.content)) {
        let textParts: string[] = []
        let toolCalls: any[] = []

        for (const block of msg.content) {
          if (block.type === 'text') {
            textParts.push(block.text)
          } else if (block.type === 'tool_use') {
            toolCalls.push({
              id: block.id,
              type: 'function',
              function: {
                name: block.name,
                arguments: JSON.stringify(block.input),
              },
            })
          }
          // Skip thinking/redacted_thinking blocks
        }

        const assistantMsg: any = {
          role: 'assistant',
          content: textParts.join('\n') || null,
        }
        if (toolCalls.length > 0) {
          assistantMsg.tool_calls = toolCalls
        }
        result.push(assistantMsg)
      }
    }
  }

  return result
}

// Convert Anthropic tool schemas to OpenAI function format
function convertTools(tools: any[]): any[] | undefined {
  if (!tools || tools.length === 0) return undefined

  return tools
    .filter((t: any) => t.type !== 'advisor_20260301') // Skip server tools
    .map((tool: any) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description || '',
        parameters: tool.input_schema || { type: 'object', properties: {} },
      },
    }))
}

// Generate a unique ID for tool calls
function generateToolCallId(): string {
  return 'call_' + Math.random().toString(36).substring(2, 15)
}

/**
 * Make a streaming request to Pollinations API and yield
 * Anthropic-compatible BetaRawMessageStreamEvents.
 */
export async function* pollinationsStream(
  params: any,
): AsyncGenerator<any, void, unknown> {
  const systemText = flattenSystemPrompt(params.system)
  const convertedMessages = convertMessages(params.messages)
  const convertedTools = convertTools(params.tools)

  const openAIMessages = [
    ...(systemText ? [{ role: 'system', content: systemText }] : []),
    ...convertedMessages,
  ]

  // Determine which model to use
  let modelToUse = POLLINATIONS_MODEL
  const requestedModel = params.model?.toLowerCase()
  
  const POLLINATIONS_MODELS = [
    'qwen-vision', 'gemini-fast', 'mistral', 'qwen-coder', 
    'gemini-search', 'perplexity-fast', 'openai-fast', 'openai', 'glm'
  ]

  if (requestedModel && POLLINATIONS_MODELS.includes(requestedModel)) {
    modelToUse = requestedModel
  } else if (requestedModel) {
    // Fallback mapping for Anthropic models if used via /model
    if (requestedModel.includes('opus')) modelToUse = 'openai'
    else if (requestedModel.includes('sonnet')) modelToUse = 'gemini-fast'
    else if (requestedModel.includes('haiku')) modelToUse = 'mistral'
  }

  const body: any = {
    model: modelToUse,
    messages: openAIMessages,
    stream: true,
    max_tokens: Math.min(params.max_tokens || 4096, 8192),
  }

  if (convertedTools && convertedTools.length > 0) {
    body.tools = convertedTools
    body.tool_choice = 'auto'
  }

  const response = await fetch(`${POLLINATIONS_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${POLLINATIONS_API_KEY}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Pollinations API error (${response.status}): ${errorText}`)
  }

  // Emit message_start event
  yield {
    type: 'message_start',
    message: {
      id: 'msg_' + Math.random().toString(36).substring(2),
      type: 'message',
      role: 'assistant',
      content: [],
      model: POLLINATIONS_MODEL,
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: 0, output_tokens: 0 },
    },
  }

  const reader = response.body?.getReader()
  if (!reader) return

  const decoder = new TextDecoder()
  let buffer = ''
  let contentBlockStarted = false
  let blockIndex = 0
  let currentToolCall: any = null

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data: ')) continue
        const data = trimmed.slice(6)
        if (data === '[DONE]') break

        let json: any
        try {
          json = JSON.parse(data)
          if (process.env.DEBUG_POLLINATIONS === 'true') {
            console.error('[POLLINATIONS DATA]', JSON.stringify(json))
          }
        } catch {
          continue
        }

        const choice = json.choices?.[0]
        if (!choice) continue
        const delta = choice.delta

        // Handle text content
        if (delta?.content) {
          if (!contentBlockStarted) {
            yield {
              type: 'content_block_start',
              index: blockIndex,
              content_block: { type: 'text', text: '' },
            }
            contentBlockStarted = true
          }
          yield {
            type: 'content_block_delta',
            index: blockIndex,
            delta: { type: 'text_delta', text: delta.content },
          }
        }

        // Handle tool calls
        if (delta?.tool_calls) {
          for (const tc of delta.tool_calls) {
            if (tc.function?.name) {
              // Close text block if open
              if (contentBlockStarted) {
                yield { type: 'content_block_stop', index: blockIndex }
                contentBlockStarted = false
                blockIndex++
              }

              currentToolCall = { 
                id: tc.id || generateToolCallId(), 
                name: tc.function.name,
                arguments: ''
              }
              
              yield {
                type: 'content_block_start',
                index: blockIndex,
                content_block: {
                  type: 'tool_use',
                  id: currentToolCall.id,
                  name: currentToolCall.name,
                  input: {},
                },
              }
            }
            
            if (tc.function?.arguments && currentToolCall) {
              currentToolCall.arguments += tc.function.arguments
              yield {
                type: 'content_block_delta',
                index: blockIndex,
                delta: { type: 'input_json_delta', partial_json: tc.function.arguments },
              }
            }
          }
        }

        // Handle finish_reason
        if (choice.finish_reason) {
          if (contentBlockStarted) {
            yield { type: 'content_block_stop', index: blockIndex }
            contentBlockStarted = false
            blockIndex++
          }
          if (currentToolCall) {
            yield { type: 'content_block_stop', index: blockIndex }
            currentToolCall = null
            blockIndex++
          }

          const stopReason = choice.finish_reason === 'tool_calls'
            ? 'tool_use'
            : choice.finish_reason === 'length'
              ? 'max_tokens'
              : 'end_turn'

          yield {
            type: 'message_delta',
            delta: { stop_reason: stopReason, stop_sequence: null },
            usage: { output_tokens: json.usage?.completion_tokens || 0 },
          }
        }
      }
    }
  } finally {
    reader.releaseLock()
  }

  // Final message_stop
  yield { type: 'message_stop' }
}
