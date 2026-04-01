# 🌐 Extensão de Controle do Navegador pelo Claude

## ✅ Status: SERVIDOR RODANDO

O servidor de controle já está ativo em `localhost:3333`

---

## 📦 Instalação da Extensão

### Passo a Passo:

1. **Abra o Chrome ou Edge**

2. **Acesse a página de extensões:**
   - Chrome: digite `chrome://extensions/` na barra de endereços
   - Edge: digite `edge://extensions/` na barra de endereços

3. **Ative o Modo Desenvolvedor:**
   - Procure o botão "Modo do desenvolvedor" no canto superior direito
   - Clique para ativar (ficará azul/destacado)

4. **Carregue a extensão:**
   - Clique no botão "Carregar descompactado" (ou "Load unpacked")
   - Navegue até: `C:\xampp\htdocs\claudecode\extension`
   - Selecione a pasta e clique em "Selecionar Pasta"

5. **Pronto!**
   - Você verá um ícone verde "C" na barra de extensões
   - A extensão vai conectar automaticamente ao servidor

---

## 🎯 Como Usar

Depois de instalar, você pode dar comandos diretamente no chat comigo:

**Exemplos de comandos:**

```
- "vá para twitter.com"
- "abra facebook.com"
- "clique em Entrar"
- "digite seu@email.com no campo email"
- "clique em Postar"
- "screenshot"
- "role a página 500 pixels"
- "voltar"
- "url"
```

---

## 🔧 Testando

Para testar se está funcionando:

1. Instale a extensão
2. Abra qualquer site
3. Me diga: **"teste a extensão"**
4. Eu vou enviar um comando de teste

---

## ⚠️ Solução de Problemas

**Extensão não conecta?**
- Verifique se o servidor está rodando (janela do terminal aberta)
- Clique no ícone da extensão para ver o status
- Recarregue a extensão na página `chrome://extensions/`

**Comando não funciona?**
- Verifique se a aba está ativa
- Alguns sites bloqueiam automação (ex: bancos)
- Tente comandos mais específicos

---

## 📋 Arquivos do Sistema

- `extension/` - Arquivos da extensão Chrome/Edge
- `extension-server.js` - Servidor de comunicação
- `manifest.json` - Configuração da extensão
- `background.js` - Lógica de controle
- `content.js` - Script injetado nas páginas

---

## 🚀 Pronto para Usar!

**Agora instale a extensão e me avise quando terminar!**