# Claude Code - Pollinations AI Edition 🚀

Este projeto é um fork do Anthropic Claude Code, modificado para integrar os modelos de linguagem da **Pollinations AI**, permitindo o uso de diversas IAs (como Qwen, Gemini, Mistral e GPT-5) de forma gratuita e dinâmica.

**Autor:** Fabio Arieira
**GitHub:** [FabioArieiraBaia](https://github.com/FabioArieiraBaia)

---

## ✨ Funcionalidades Adicionais

- **Integração Pollinations AI**: Adaptador customizado para rotear chamadas de API para o endpoint da Pollinations.
- **Seletor de Modelos Visual**: Menu intuitivo via comando `/model` com nomes reais dos modelos.
- **Inicialização Customizada**: Script `start.bat` para configurar o ambiente e escolher o modelo inicial.
- **Compatibilidade Bun**: Ajustes de compatibilidade para execução rápida via Bun runtime no Windows.

## 🤖 Modelos Disponíveis

### 🆓 Modelos Gratuitos
| Nome na UI | Alias | Descrição |
| :--- | :--- | :--- |
| **Qwen3 VL Plus** | `qwen-vision` | Visão avançada e lógica complexa. |
| **Gemini 2.5 Flash Lite** | `gemini-fast` | Rápido e eficiente para tarefas gerais. |
| **Mistral Small 3.2 24B** | `mistral` | Equilibrado e versátil. |
| **Qwen3 Coder 30B** | `qwen-coder` | Otimizado para programação e scripts. |
| **Google Gemini Lite (Search)** | `gemini-search` | Busca em tempo real e fatos. |
| **Perplexity Sonar** | `perplexity-fast` | Mecanismo focado em busca. |
| **OpenAI GPT-5 Nano** | `openai-fast` | GPT ultra-rápido. |
| **OpenAI GPT-5 Mini** | `openai` | Qualidade GPT-5 em formato compacto. |
| **Z.ai GLM-5** | `glm` | Modelo versátil de alta performance. |
| **Qwen3Guard 8B** | `qwen-safety` | Focado em segurança e moderação. |
| **Amazon Nova Micro** | `nova-fast` | Modelo Amazon leve e rápido. |
| **MiniMax M2.5** | `minimax` | Modelo geral avançado. |
| **DeepSeek V3.2** | `deepseek` | Alta performance DeepSeek. |
| **Perplexity Reasoning** | `perplexity-reasoning` | Busca profunda com raciocínio. |
| **OpenAI Audio** | `openai-audio` | Sensível a áudio. |
| **MIDIjourney** | `midijourney` | Geração de música e som. |
| **Claude Haiku 4.5** | `claude-fast` | O Claude mais rápido de todos. |
| **Moonshot Kimi K2.5** | `kimi` | Raciocínio avançado (Kimi). |
| **Qwen3.5 Plus** | `qwen-large` | Modelo Qwen de larga escala. |

### 💰 Modelos Pagos [PAID]
*(Exigem saldo de créditos na Pollinations)*

| Nome na UI | Alias | Categoria |
| :--- | :--- | :--- |
| **xAI Grok 4.1 Fast** | `grok` | Alta velocidade xAI. |
| **xAI Grok 4.1 Reasoning** | `grok-reasoning` | Grok com raciocínio lógico. |
| **Amazon Nova 2 Lite** | `nova` | Raciocínio Amazon. |
| **xAI Grok 4 Fast** | `grok-legacy` | Versão anterior do Grok. |
| **Google Gemini 3 Flash** | `gemini` | Nova geração do Gemini Flash. |
| **OpenAI GPT-5.2** | `openai-large` | O GPT-5 mais poderoso. |
| **Qwen3 Coder Next** | `qwen-coder-large` | Codificação de próxima geração. |
| **Google Gemini 2.5 Pro** | `gemini-legacy` | Modelo Pro estável do Google. |
| **Claude Sonnet 4.6** | `claude` | O melhor Claude para código. |
| **Google Gemini 3.1 Pro** | `gemini-large` | Top de linha Google Pro. |
| **MIDIjourney Large** | `midijourney-large` | Geração de áudio profissional. |
| **Claude Opus 4.6** | `claude-large` | O Claude mais capaz. |
| **Claude Opus 4.5** | `claude-legacy` | Qualidade clássica do Opus. |
| **Google Gemini 3 Pro** | `gemini-3-pro-legacy` | Google 3 Pro estável. |

## 🚀 Como Iniciar

Para rodar a versão Pollinations, basta executar o script de inicialização:

```bash
.\start.bat [nome-do-modelo]
```

Exemplo:
```bash
.\start.bat qwen-coder
```

---

## 🛠️ Detalhes da Implementação

As principais modificações foram feitas nos seguintes arquivos:
- `services/api/pollinations.ts`: Lógica do adaptador de API.
- `utils/model/aliases.ts`: Registro de novos aliases de modelos.
- `utils/model/modelOptions.ts`: Customização da interface visual de seleção.
- `utils/gracefulShutdown.ts`: Patch de compatibilidade para `signal-exit`.

---

*Baseado no Claude Code original da Anthropic.*
