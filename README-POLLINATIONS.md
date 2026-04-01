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

| Modelo na UI | Alias | Descrição |
| :--- | :--- | :--- |
| **Qwen3 VL Plus** | `qwen-vision` | Visão avançada e lógica complexa. |
| **Gemini 2.5 Flash Lite** | `gemini-fast` | Rápido e eficiente para tarefas gerais. |
| **Mistral Small 3.2 24B** | `mistral` | Equilibrado e versátil. |
| **Qwen3 Coder 30B** | `qwen-coder` | Otimizado para programação e scripts. |
| **Perplexity Sonar** | `perplexity-fast` | Focado em busca e fatos em tempo real. |
| **OpenAI GPT-5 Mini** | `openai` | Qualidade GPT-5 em formato compacto. |
| **GLM 4** | `glm` | Modelo versátil (padrão). |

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
