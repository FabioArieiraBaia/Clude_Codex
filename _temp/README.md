# Clude_Codex — Agente de Codificação com IA em CLI

Agente de codificação com IA em linha de comando (estilo Claude Code), adaptado para rodar com **Pollinations AI** e com **modelos locais** (Ollama / LM Studio).

Desenvolvido por **Fábio Arieira** — https://github.com/FabioArieiraBaia

## O que é

Um fork do Claude Code que desvia as requisições de IA para:

- **Pollinations AI** — modelos de texto via API gratuita, sem chave da Anthropic
- **Modelos locais** — Ollama ou LM Studio, através de APIs compatíveis com OpenAI

Inclui roteador de comandos, ferramentas de arquivo e terminal, servidor de controle do navegador e extensão.

## Como rodar

Pré-requisito: [Bun](https://bun.sh).

```bash
bun install
bun run start        # bun run main.tsx
bun run dev          # bun run --hot main.tsx (hot reload)
```

### Modelos locais

Crie um arquivo `.env`:

```env
USE_LOCAL_MODEL=true
LOCAL_MODEL_URL=http://localhost:11434/v1
LOCAL_MODEL_NAME=llama3
```

- Ollama (padrão): `http://localhost:11434/v1`
- LM Studio: `http://localhost:1234/v1` (ative o CORS no Local Server)

No Windows, também é possível iniciar em modo local com:

```bash
.\start.bat --local            # Ollama, modelo padrão (llama3)
.\start.bat --local qwen2.5-coder
```

## Documentação

- [README-LOCAL.md](README-LOCAL.md) — guia completo de modelos locais (Ollama / LM Studio)
- [README-POLLINATIONS.md](README-POLLINATIONS.md) — integração com Pollinations AI
- [README-EXTENSAO.md](README-EXTENSAO.md) — extensão do navegador

## Stack

TypeScript + Bun · Anthropic SDK · Model Context Protocol (MCP) · React (componentes de UI do CLI)

## 🎥 Aprenda no YouTube / Dicas de IA para ganhar dinheiro — incluindo trabalho humano treinando IA — no meu canal [Ganhar Dinheiro com IA](https://www.youtube.com/@GanharDinheirocomIA-t3n). Um vídeo por dia, mostrando a tela.

## Contato

- https://fabioarieira.com · fabio@fabioarieira.com
