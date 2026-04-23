// Background Service Worker - Versão 2.6 - Corrigido erro de URL undefined
console.log('🚀 Claude Control v2.6');

let connected = false;

chrome.alarms.create('pollCommands', { periodInMinutes: 0.01 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'pollCommands') {
    await pollCommand();
  }
});

pollCommand();

async function pollCommand() {
  try {
    const response = await fetch('http://localhost:3333/get-command', {
      method: 'GET',
      cache: 'no-cache'
    });

    if (response.ok) {
      const data = await response.json();

      if (data.command) {
        console.log('🎯 Comando recebido:', data.command);
        await executeCommand(data.command);
      }

      if (!connected) {
        connected = true;
        console.log('✅ Conectado ao servidor');
        await sendResponse({ success: true, message: 'Extensão conectada v2.6' });
      }
    }
  } catch (error) {
    if (connected) {
      connected = false;
      console.error('❌ Desconectado');
    }
  }
}

function executeInPage(cmd) {
  try {
    const command = cmd.toLowerCase().trim();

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

      let el = document.querySelector('[aria-label="' + elemento + '"]');
      if (el) {
        el.click();
        return { success: true, message: `Clicou em: ${elemento}` };
      }

      const buttons = Array.from(document.querySelectorAll('button, [role="button"]'));
      const found = buttons.find(b =>
        b.textContent.toLowerCase().includes(elemento.toLowerCase()) ||
        b.getAttribute('aria-label')?.toLowerCase().includes(elemento.toLowerCase())
      );
      if (found) {
        found.click();
        return { success: true, message: `Clicou em: ${elemento}` };
      }

      return { success: false, message: `Elemento não encontrado: ${elemento}` };
    }

    // Digitar
    if (command.startsWith('digite') || command.startsWith('escreva')) {
      const texto = cmd.replace(/^(digite |escreva )/i, '').trim();

      let el = document.querySelector('[data-testid="tweetTextarea_0"]') ||
               document.querySelector('[role="textbox"][contenteditable="true"]') ||
               document.querySelector('[role="textbox"]');

      if (el) {
        el.focus();
        el.textContent = texto;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        document.execCommand('insertText', false, texto);
        return { success: true, message: `Digitou: "${texto}"` };
      }

      el = document.querySelector('textarea') || document.querySelector('input[type="text"]');
      if (el) {
        el.focus();
        el.value = texto;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return { success: true, message: `Digitou: "${texto}"` };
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

    return { success: false, message: 'Comando não reconhecido: ' + cmd };

  } catch (error) {
    return { success: false, message: `Erro: ${error.message}` };
  }
}

async function executeCommand(cmd) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
      await sendResponse({ success: false, message: 'Nenhuma aba ativa' });
      return;
    }

    // Corrigido: verificar se tab.url existe
    if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://'))) {
      await sendResponse({ success: false, message: 'Cannot access chrome:// URL' });
      return;
    }

    const result = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: executeInPage,
      args: [cmd]
    });

    const response = result[0]?.result || { success: false, message: 'Sem resultado' };
    await sendResponse(response);

  } catch (error) {
    await sendResponse({ success: false, message: `Erro: ${error.message}` });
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
    console.error('❌ Erro ao enviar resposta:', error);
  }
}

console.log('✅ Extensão v2.6 pronta');