// Background Service Worker - Versão 2.0 Limpa
console.log('🚀 Claude Control v2.0 - Carregado');

let connected = false;

// Verificar comandos a cada segundo
setInterval(async () => {
  try {
    const response = await fetch('http://localhost:3333/get-command');

    if (response.ok) {
      const data = await response.json();

      if (data.command) {
        console.log('🎯 Comando:', data.command);
        await executeCommand(data.command);
      }

      if (!connected) {
        connected = true;
        console.log('✅ Conectado ao servidor');
      }
    }
  } catch (error) {
    if (connected) {
      connected = false;
      console.log('❌ Desconectado');
    }
  }
}, 1000);

async function executeCommand(cmd) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
      await sendResponse({ error: 'Nenhuma aba ativa' });
      return;
    }

    // Verificar se não é página do Chrome
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://')) {
      await sendResponse({ error: 'Cannot access a chrome:// URL' });
      return;
    }

    const result = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: executeInPage,
      args: [cmd]
    });

    await sendResponse(result[0].result);

  } catch (error) {
    await sendResponse({ error: error.message });
  }
}

async function sendResponse(data) {
  try {
    await fetch('http://localhost:3333/response', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (error) {
    console.error('Erro ao enviar resposta:', error);
  }
}

function executeInPage(cmd) {
  const command = cmd.toLowerCase().trim();

  try {
    // Navegar
    if (command.startsWith('vá para') || command.startsWith('va para') || command.startsWith('abra')) {
      const url = cmd.replace(/^(vá para |va para |abra )/i, '').trim();
      const fullUrl = url.startsWith('http') ? url : 'https://' + url;
      window.location.href = fullUrl;
      return { success: true, message: `Navegando para: ${fullUrl}` };
    }

    // Clicar
    if (command.startsWith('clique') || command.startsWith('clica')) {
      const elemento = cmd.replace(/^(clique em |clique |clica em |clica )/i, '').trim();

      const elementos = Array.from(document.querySelectorAll('button, a, input[type="button"], input[type="submit"], [role="button"]'));
      const el = elementos.find(e =>
        e.textContent.toLowerCase().includes(elemento.toLowerCase()) ||
        e.value?.toLowerCase().includes(elemento.toLowerCase()) ||
        e.getAttribute('aria-label')?.toLowerCase().includes(elemento.toLowerCase())
      );

      if (el) {
        el.click();
        return { success: true, message: `Clicou em: ${elemento}` };
      }

      return { success: false, message: `Elemento não encontrado: ${elemento}` };
    }

    // Digitar
    if (command.startsWith('digite') || command.startsWith('escreva')) {
      const texto = cmd.replace(/^(digite |escreva )/i, '').trim();

      let el = document.activeElement;
      if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) {
        el = document.querySelector('input:not([type="hidden"]), textarea');
      }

      if (el) {
        el.focus();
        el.value = texto;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return { success: true, message: `Digitou: "${texto}"` };
      }

      return { success: false, message: 'Campo não encontrado' };
    }

    // Rolar
    if (command.includes('role') || command.includes('scroll')) {
      const qtd = parseInt(command.match(/\d+/)?.[0] || 500);
      window.scrollBy(0, qtd);
      return { success: true, message: `Rolou ${qtd}px` };
    }

    // URL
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

console.log('✅ Extensão v2.0 pronta');