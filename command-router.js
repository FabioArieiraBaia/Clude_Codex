import puppeteer from 'puppeteer';
import fs from 'fs';

// Manter referência global do navegador
let browserRef = null;
let pageRef = null;

// Arquivo de comunicação
const CMD_FILE = './browser-command.txt';
const RESPONSE_FILE = './browser-response.txt';

async function init() {
  // Conectar ao navegador existente ou criar novo
  try {
    // Tentar conectar ao navegador existente
    const browserWSEndpoint = fs.readFileSync('./browser-endpoint.txt', 'utf-8').trim();
    browserRef = await puppeteer.connect({ browserWSEndpoint });
    pageRef = (await browserRef.pages())[0];
    console.log('✅ Conectado ao navegador existente');
  } catch {
    // Criar novo navegador
    browserRef = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized', '--disable-blink-features=AutomationControlled']
    });

    // Salvar endpoint para futuras conexões
    fs.writeFileSync('./browser-endpoint.txt', browserRef.wsEndpoint());

    pageRef = await browserRef.newPage();
    await pageRef.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });
    console.log('✅ Novo navegador criado');
  }

  return { browser: browserRef, page: pageRef };
}

// Processar comando em linguagem natural
async function processCommand(command) {
  if (!pageRef) await init();

  const cmd = command.toLowerCase().trim();
  console.log(`\n🎯 Executando: "${command}"`);

  try {
    // Navegar
    if (cmd.startsWith('vá para ') || cmd.startsWith('va para ') || cmd.startsWith('abra ')) {
      let url = command.replace(/^(vá para |va para |abra )/i, '');
      if (!url.startsWith('http')) url = 'https://' + url;
      await pageRef.goto(url, { waitUntil: 'networkidle2' });
      return { success: true, message: `Navegou para: ${url}` };
    }

    // Clicar
    if (cmd.startsWith('clique ') || cmd.startsWith('clique em ') || cmd.startsWith('clica ')) {
      const selector = command.replace(/^(clique em |clique |clica em |clica )/i, '');

      // Tentar vários seletores
      const selectors = [
        selector,
        `button:contains("${selector}")`,
        `a:contains("${selector}")`,
        `[aria-label="${selector}"]`,
        `input[value="${selector}"]`,
        `#${selector.replace(/\s+/g, '-')}`,
        `.${selector.replace(/\s+/g, '-')}`
      ];

      for (const sel of selectors) {
        try {
          if (sel.includes(':contains(')) {
            // Para seletores jQuery-style, usar evaluate
            const found = await pageRef.evaluate((text) => {
              const buttons = Array.from(document.querySelectorAll('button, a, input[type="button"], input[type="submit"]'));
              const btn = buttons.find(b => b.textContent.toLowerCase().includes(text.toLowerCase()) || b.value?.toLowerCase().includes(text.toLowerCase()));
              if (btn) { btn.click(); return true; }
              return false;
            }, selector);
            if (found) return { success: true, message: `Clicou em: ${selector}` };
          } else {
            await pageRef.click(sel);
            return { success: true, message: `Clicou em: ${selector}` };
          }
        } catch {}
      }

      return { success: false, message: `Elemento não encontrado: ${selector}` };
    }

    // Digitar
    if (cmd.startsWith('digite ') || cmd.startsWith('escreva ')) {
      const parts = command.replace(/^(digite |escreva )/i, '').split(' no campo ');
      const text = parts[0];
      const field = parts[1] || 'input';

      const selectors = [
        field,
        `input[name="${field}"]`,
        `input[placeholder*="${field}"]`,
        `#${field}`,
        `input[type="text"]`,
        `input[type="email"]`,
        `input[type="search"]`,
        'input:visible'
      ];

      for (const sel of selectors) {
        try {
          await pageRef.type(sel, text, { delay: 30 });
          return { success: true, message: `Digitou: "${text}" em ${field}` };
        } catch {}
      }

      return { success: false, message: `Campo não encontrado: ${field}` };
    }

    // Screenshot
    if (cmd.includes('screenshot') || cmd.includes('captura') || cmd.includes('print')) {
      const filename = `screenshot-${Date.now()}.png`;
      await pageRef.screenshot({ path: filename, fullPage: true });
      return { success: true, message: `Screenshot salvo: ${filename}` };
    }

    // Rolar
    if (cmd.includes('role') || cmd.includes('scroll')) {
      const amount = parseInt(cmd.match(/\d+/)?.[0] || 500);
      await pageRef.evaluate((n) => window.scrollBy(0, n), amount);
      return { success: true, message: `Rolou ${amount}px` };
    }

    // URL atual
    if (cmd.includes('url') || cmd.includes('onde estou')) {
      const url = pageRef.url();
      return { success: true, message: `URL atual: ${url}` };
    }

    // Voltar
    if (cmd.includes('voltar') || cmd.includes('back')) {
      await pageRef.goBack({ waitUntil: 'networkidle2' });
      return { success: true, message: 'Voltou para página anterior' };
    }

    // Recarregar
    if (cmd.includes('recarregar') || cmd.includes('reload') || cmd.includes('atualizar')) {
      await pageRef.reload({ waitUntil: 'networkidle2' });
      return { success: true, message: 'Página recarregada' };
    }

    // Extrair texto
    if (cmd.startsWith('extraia ') || cmd.startsWith('pegue o texto ')) {
      const selector = command.replace(/^(extraia |pegue o texto de |pegue o texto )/i, '');
      const text = await pageRef.$eval(selector, el => el.textContent);
      return { success: true, message: `Texto extraído: ${text}` };
    }

    // Aguardar
    if (cmd.startsWith('aguarde ') || cmd.startsWith('espere ')) {
      const seconds = parseInt(cmd.match(/\d+/)?.[0] || 2);
      await new Promise(r => setTimeout(r, seconds * 1000));
      return { success: true, message: `Aguardou ${seconds} segundos` };
    }

    // Facebook específico
    if (cmd.includes('facebook') && cmd.includes('post')) {
      const message = command.match(/post.*?(escr|dig|escrev|diga|com)[:\s]+(.+)/i)?.[2] || cmd.split(' ').slice(3).join(' ');

      await pageRef.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });
      await pageRef.waitForSelector('[data-pagelet="Feed"] [role="textbox"]', { timeout: 10000 });
      await pageRef.click('[data-pagelet="Feed"] [role="textbox"]');
      await new Promise(r => setTimeout(r, 1000));
      await pageRef.keyboard.type(message, { delay: 50 });
      await new Promise(r => setTimeout(r, 500));

      const btn = await pageRef.$('[aria-label="Postar"]');
      if (btn) {
        await btn.click();
        return { success: true, message: `Post publicado: "${message}"` };
      }
      return { success: false, message: 'Não foi possível postar' };
    }

    // Comando não reconhecido
    return { success: false, message: 'Comando não reconhecido. Tente: "vá para [URL]", "clique em [elemento]", "digite [texto] no campo [campo]", "screenshot", "role [pixels]"' };

  } catch (error) {
    return { success: false, message: `Erro: ${error.message}` };
  }
}

// Exportar função principal
export { init, processCommand };

// Se executado diretamente, processar argumentos
if (process.argv[2]) {
  const { processCommand } = await import('./command-router.js');
  const result = await processCommand(process.argv.slice(2).join(' '));
  console.log(result.message);
  process.exit(result.success ? 0 : 1);
}