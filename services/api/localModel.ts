/**
 * Local Model Adapter (Ollama / LM Studio)
 * 
 * This module allows Claude Code to connect to local LLM servers
 * that provide an OpenAI-compatible API (like Ollama or LM Studio).
 */

export const LOCAL_MODEL_URL = process.env.LOCAL_MODEL_URL || 'http://localhost:11434/v1'
const LOCAL_MODEL_NAME = process.env.LOCAL_MODEL_NAME || 'llama3'

const LOCAL_MODEL_ALIASES = ['ollama', 'lm-studio', 'local', 'local-model']
const POLLINATIONS_MODELS = [
  'qwen-vision', 'gemini-fast', 'mistral', 'qwen-coder', 'gemini-search',
  'perplexity-fast', 'openai-fast', 'openai', 'glm', 'qwen-safety',
  'nova-fast', 'grok', 'grok-reasoning', 'nova', 'minimax', 'deepseek',
  'perplexity-reasoning', 'grok-legacy', 'openai-audio', 'midijourney',
  'claude-fast', 'gemini', 'kimi', 'qwen-large', 'openai-large',
  'qwen-coder-large', 'gemini-legacy', 'claude', 'o1', 'gpt-4o'
]

export function isLocalModelEnabled(model?: string): boolean {
  // If a specific local model alias is used, always enable local path
  if (model && (LOCAL_MODEL_ALIASES.includes(model) || model.includes('(Local)'))) return true
  
  // Prevent intercepting Pollinations models
  if (model && POLLINATIONS_MODELS.includes(model)) return false

  // If its a common cloud model, don't use local even if flag is on (unless we want absolute forced local)
  const isCloudModel = model && (
    model.startsWith('claude-') || 
    model.includes('gpt-') || 
    model.includes('gemini-') || 
    model.includes('sonnet') ||
    model.includes('haiku') ||
    model.includes('opus')
  )
  
  if (process.env.USE_LOCAL_MODEL === 'true' && !isCloudModel) return true
  return false
}

export function isLocalModelAlias(model: string): boolean {
  return LOCAL_MODEL_ALIASES.includes(model)
}

/**
 * Fetch available models from the local server (Ollama / LM Studio).
 * Returns an array of { id, name } objects.
 */
export async function fetchLocalModels(): Promise<{ id: string; name: string }[]> {
  try {
    const response = await fetch(`${LOCAL_MODEL_URL}/models`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return []
    const data = await response.json() as any
    if (!data?.data || !Array.isArray(data.data)) return []
    return data.data
      .filter((m: any) => m.id && !m.id.includes('embed'))
      .map((m: any) => ({
        id: m.id,
        name: m.id.split('/').pop() || m.id,
      }))
  } catch {
    return []
  }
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

function convertTools(tools: any[]): any[] | undefined {
  if (!tools || tools.length === 0) return undefined

  return tools
    .filter((t: any) => t.type !== 'advisor_20260301')
    .map((tool: any) => ({
      type: 'function',
      function: {
        name: tool.name,
        description: tool.description || '',
        parameters: tool.input_schema || { type: 'object', properties: {} },
      },
    }))
}

function generateToolCallId(): string {
  return 'call_local_' + Math.random().toString(36).substring(2, 11)
}

/**
 * Stream implementation for Local Models (Ollama/LM Studio)
 */
export async function* localModelStream(
  params: any,
): AsyncGenerator<any, void, unknown> {
  if (process.env.DEBUG_POLLINATIONS === 'true') {
    console.error(`[LOCAL-MODEL] Stream started → model=${params.model}, url=${LOCAL_MODEL_URL}`)
  }
  const systemText = flattenSystemPrompt(params.system)
  const convertedMessages = convertMessages(params.messages)
  const convertedTools = convertTools(params.tools)

  const openAIMessages = [
    ...(systemText ? [{ role: 'system', content: systemText }] : []),
    ...convertedMessages,
  ]

  // Model selection: prioritize passed param, then env, then default
  let modelToUse = params.model || LOCAL_MODEL_NAME
  
  // Clean up common aliases
  if (modelToUse === 'ollama' || modelToUse === 'lm-studio' || modelToUse === 'local') {
    modelToUse = LOCAL_MODEL_NAME
  }

  const body: any = {
    model: modelToUse,
    messages: openAIMessages,
    stream: true,
    temperature: params.temperature ?? 0.7,
  }

  if (convertedTools && convertedTools.length > 0) {
    body.tools = convertedTools
    body.tool_choice = 'auto'
  }

  try {
    const response = await fetch(`${LOCAL_MODEL_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Local Server error (${response.status}): ${errorText}\nMake sure your local server (Ollama/LM Studio) is running at ${LOCAL_MODEL_URL}`)
    }

    yield {
      type: 'message_start',
      message: {
        id: 'msg_local_' + Math.random().toString(36).substring(2),
        type: 'message',
        role: 'assistant',
        content: [],
        model: modelToUse,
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
          if (!trimmed || !trimmed.startsWith('data: ')) continue
          const data = trimmed.slice(6)
          if (data === '[DONE]') break

          let json: any
          try {
            json = JSON.parse(data)
          } catch {
            continue
          }

          const choice = json.choices?.[0]
          if (!choice) continue
          const delta = choice.delta

          // Content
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

          // Tool calls
          if (delta?.tool_calls) {
            for (const tc of delta.tool_calls) {
              if (tc.function?.name) {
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

          // Stop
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

            const stopReason = choice.finish_reason === 'tool_calls' ? 'tool_use' : 'end_turn'

            yield {
              type: 'message_delta',
              delta: { stop_reason: stopReason, stop_sequence: null },
              usage: { output_tokens: 0 },
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    yield { type: 'message_stop' }
  } catch (e: any) {
    throw new Error(`Failed to connect to local model: ${e.message}`)
  }
}
