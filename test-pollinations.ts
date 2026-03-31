/**
 * Teste de conexão com a Pollinations API
 * Executa: node --experimental-strip-types test-pollinations.ts
 */

const API_KEY = 'sk_mHvx90ZO8BXQyX3TswDnuS1dluvKwulg'
const BASE_URL = 'https://gen.pollinations.ai/v1'
const MODEL = 'glm'

async function testConnection() {
  console.log('🔌 Testando conexão com Pollinations AI...')
  console.log(`   Model: ${MODEL}`)
  console.log(`   URL: ${BASE_URL}`)
  console.log('')

  try {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'Você é um assistente. Responda em português.' },
          { role: 'user', content: 'Diga "Olá, estou funcionando!" e nada mais.' },
        ],
        stream: false,
        max_tokens: 100,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error(`❌ Erro HTTP ${response.status}: ${error}`)
      return
    }

    const data = await response.json() as any
    const content = data.choices?.[0]?.message?.content

    console.log('✅ Conexão bem-sucedida!')
    console.log(`   Resposta: ${content}`)
    console.log(`   Model usado: ${data.model}`)
    console.log(`   Tokens: input=${data.usage?.prompt_tokens}, output=${data.usage?.completion_tokens}`)
  } catch (err: any) {
    console.error(`❌ Erro de conexão: ${err.message}`)
  }
}

testConnection()
