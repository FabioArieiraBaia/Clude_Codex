# Guia de Modelos Locais (Ollama / LM Studio)

O Claude Code agora suporta a execução de modelos localmente através de APIs compatíveis com OpenAI.

## Configuração via Variáveis de Ambiente (.env)

Adicione as seguintes linhas ao seu arquivo `.env`:

```env
USE_LOCAL_MODEL=true
LOCAL_MODEL_URL=http://localhost:11434/v1
LOCAL_MODEL_NAME=llama3
```

- **LOCAL_MODEL_URL**: 
  - Ollama: `http://localhost:11434/v1` (Padrão)
  - LM Studio: `http://localhost:1234/v1`
- **LOCAL_MODEL_NAME**: O nome do modelo que você baixou (ex: `llama3`, `mistral`, `qwen2.5-coder`).

## Inicialização Rápida

Você pode iniciar o Claude Code em modo local usando o parâmetro `--local` no script de inicialização:

### Usando Ollama (Padrão llama3)
```bash
.\start.bat --local
```

### Usando um Modelo Específico
```bash
.\start.bat --local qwen2.5-coder
```

## Como funciona?

1. O Claude Code detecta a flag `USE_LOCAL_MODEL`.
2. As requisições são desviadas para o adaptador em `services/api/localModel.ts`.
3. O adaptador converte o formato de mensagens do Anthropic para o formato OpenAI e faz o streaming dos resultados de volta para o terminal.

## Requisitos

- **Ollama**: Certifique-se de que o Ollama está rodando.
- **LM Studio**: Vá em "Local Server" e clique em "Start Server". Certifique-se de que o "CORS" está ativado se necessário.

---
**Autor**: Fabio Arieira
