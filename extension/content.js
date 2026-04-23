// Content Script v2.2 - Correção completa para Twitter/X moderno
console.log('✅ Claude Control content script v2.2 - CARREGADO');

// Função principal para executar comandos
function executeCommand(cmd) {
  try {
    const command = cmd.toLowerCase().trim();

    // Navegar
    if (command.startsWith('vá para') || command.startsWith('va para') || command.startsWith('abra')) {
      const url = cmd.replace(/^(vá para |va para |abra )/i, '').trim();
      const fullUrl = url.startsWith('http') ? url : 'https://' + url;
      window.location.href = fullUrl;
      return { success: true, message: `Navegando para: ${fullUrl}` };
    }

    // Clicar - com seletores robustos para Twitter/X
    if (command.startsWith('clique') || command.startsWith('clica')) {
      const elemento = cmd.replace(/^(clique em |clique |clica em |clica )/i, '').trim();

      // Seletores prioritários para Twitter/X moderno
      const selectors = [
        '[data-testid="tweetButton"]',
        '[aria-label="Post"]',
        '[role="button"][data-testid*="tweet"]',
        'button[aria-label*="post"]',
        'button[aria-label*="tweet"]',
        '[role="textbox"] + button'
      ];

      for (const sel of selectors) {
        try {
          const el = document.querySelector(sel);
          if (el) {
            el.click();
            return { success: true, message: `Clicou em: ${elemento} (${sel})` };
          }
        } catch (e) {}
      }

      return { success: false, message: `Elemento não encontrado: ${elemento}` };
    }

    // Digitar - com múltiplos seletores para campo de postagem
    if (command.startsWith('digite') || command.startsWith('escreva')) {
      const texto = cmd.replace(/^(digite |escreva )/i, '').trim();

      const fieldSelectors = [
        '[role="textbox"] textarea',
        '[data-testid="tweetTextarea_0"]',
        'textarea[placeholder*="What is happening?"]',
        'textarea[aria-label="Post text"]',
        'textarea[aria-label="Tweet text"]',
        'input[type="text"]',
        'textarea'
      ];

      for (const sel of fieldSelectors) {
        try {
          const el = document.querySelector(sel);
          if (el) {
            el.focus();
            el.value = texto;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            return { success: true, message: `Digitou: "${texto}"` };
          }
        } catch (e) {}
      }

      return { success: false, message: 'Campo não encontrado' };
    }

    // URL atual
    if (command === 'url' || command.includes('onde estou')) {
      return { success: true, message: `URL: ${window.location.href}` };
    }

    // Voltar
    if (command.includes('voltar') || command === 'back') {
      window.history.back();
      return { success: true, message: 'Voltou' };
    }

    return { success: false, message: 'Comando não reconhecido' };

  } catch (error) {
    return { success: false, message: `Erro: ${error.message}` };
  }
}

// Expor função global para uso pelo background script
if (typeof window !== 'undefined') {
  window.claudeExecuteCommand = executeCommand;
}

console.log('✅ Content script v2.2 pronto - correção completa');