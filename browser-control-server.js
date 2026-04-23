// Servidor de Controle Total do Navegador
import http from 'http';
import puppeteer from 'puppeteer';

const PORT = 3333;

let browser = null;
let page = null;
let currentCommand = null;
let lastResponse = null;

// Inicializar navegador
async function initBrowser() {
  if (browser) return { success: true, message: 'Navegador já está aberto' };

  console.log('🚀 Iniciando navegador...');

  browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: [
      '--start-maximized',
      '--disable-blink-features=AutomationControlled',
      '--disable-web-security',
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  });

  // Esconder automação
  page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.chrome = { runtime: {} };
    Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
    Object.defineProperty(navigator, 'languages', { get: () => ['pt-BR', 'pt', 'en'] });
  });

  console.log('✅ Navegador aberto');
  return { success: true, message: 'Navegador iniciado' };
}

// Executar comando no Puppeteer
async function executePuppeteerCommand(cmd) {
  if (!browser || !page) {
    await initBrowser();
  }

  const command = cmd.toLowerCase().trim();

  try {
    // Navegar
    if (command.startsWith('vá para') || command.startsWith('va para') || command.startsWith('abra')) {
      const url = cmd.replace(/^(vá para |va para |abra )/i, '').trim();
      const fullUrl = url.startsWith('http') ? url : 'https://' + url;
      await page.goto(fullUrl, { waitUntil: 'networkidle2', timeout: 60000 });
      return { success: true, message: `Navegou para: ${fullUrl}` };
    }

    // Clicar
    if (command.startsWith('clique') || command.startsWith('clica')) {
      const elemento = cmd.replace(/^(clique em |clique |clica em |clica )/i, '').trim();

      // Tentar seletores comuns
      const selectors = [
        `[aria-label="${elemento}"]`,
        `[data-testid="${elemento}"]`,
        `button:has-text("${elemento}")`,
        `a:has-text("${elemento}")`,
        `button`,
        `a`
      ];

      for (const sel of selectors) {
        try {
          if (sel.includes(':has-text')) {
            // Buscar por texto
            const elements = await page.$$(sel.split(':')[0]);
            for (const el of elements) {
              const text = await el.evaluate(e => e.textContent);
              if (text.toLowerCase().includes(elemento.toLowerCase())) {
                await el.click();
                return { success: true, message: `Clicou em: ${elemento}` };
              }
            }
          } else {
            await page.click(sel);
            return { success: true, message: `Clicou em: ${elemento}` };
          }
        } catch (e) {}
      }

      return { success: false, message: `Elemento não encontrado: ${elemento}` };
    }

    // Digitar
    if (command.startsWith('digite') || command.startsWith('escreva')) {
      const texto = cmd.replace(/^(digite |escreva )/i, '').trim();

      // Tentar campos do Twitter/X primeiro
      const selectors = [
        '[data-testid="tweetTextarea_0"]',
        '[role="textbox"]',
        'textarea',
        'input[type="text"]',
        'input:not([type="hidden"])'
      ];

      for (const sel of selectors) {
        try {
          const el = await page.$(sel);
          if (el) {
            await el.click();
            await page.keyboard.type(texto, { delay: 30 });
            return { success: true, message: `Digitou: "${texto}"` };
          }
        } catch (e) {}
      }

      return { success: false, message: 'Campo não encontrado' };
    }

    // URL atual
    if (command === 'url' || command.includes('onde estou')) {
      const url = page.url();
      return { success: true, message: `URL: ${url}` };
    }

    // Screenshot
    if (command.includes('screenshot') || command.includes('captura')) {
      const filename = `screenshot-${Date.now()}.png`;
      await page.screenshot({ path: filename, fullPage: true });
      return { success: true, message: `Screenshot salvo: ${filename}` };
    }

    // Rolar
    if (command.includes('role') || command.includes('scroll')) {
      const qtd = parseInt(command.match(/\d+/)?.[0] || 500);
      await page.evaluate((n) => window.scrollBy(0, n), qtd);
      return { success: true, message: `Rolou ${qtd}px` };
    }

    // Aguardar
    if (command.startsWith('aguarde') || command.startsWith('espere')) {
      const seconds = parseInt(command.match(/\d+/)?.[0] || 2);
      await new Promise(r => setTimeout(r, seconds * 1000));
      return { success: true, message: `Aguardou ${seconds} segundos` };
    }

    // Voltar
    if (command.includes('voltar') || command === 'back') {
      await page.goBack({ waitUntil: 'networkidle2' });
      return { success: true, message: 'Voltou' };
    }

    // Fechar navegador
    if (command === 'fechar' || command === 'close') {
      if (browser) {
        await browser.close();
        browser = null;
        page = null;
        return { success: true, message: 'Navegador fechado' };
      }
      return { success: true, message: 'Navegador já estava fechado' };
    }

    // Executar JavaScript
    if (command.startsWith('eval ') || command.startsWith('execute ')) {
      const code = cmd.replace(/^(eval |execute )/i, '');
      const result = await page.evaluate(code);
      return { success: true, message: `Resultado: ${JSON.stringify(result)}` };
    }

    // Postar no Twitter
    if (command.includes('postar') || command.includes('tweet')) {
      const texto = cmd.replace(/^(postar |tweet )/i, '').trim();

      // Ir para Twitter se não estiver
      if (!page.url().includes('x.com') && !page.url().includes('twitter.com')) {
        await page.goto('https://x.com', { waitUntil: 'networkidle2' });
      }

      // Aguardar campo de postagem
      await page.waitForSelector('[data-testid="tweetTextarea_0"]', { timeout: 10000 });

      // Clicar e digitar
      await page.click('[data-testid="tweetTextarea_0"]');
      await page.keyboard.type(texto, { delay: 30 });

      // Aguardar botão
      await page.waitForSelector('[data-testid="tweetButton"]', { timeout: 5000 });

      // Clicar para postar
      await page.click('[data-testid="tweetButton"]');

      return { success: true, message: `Postado: "${texto}"` };
    }

    return { success: false, message: 'Comando não reconhecido: ' + cmd };

  } catch (error) {
    return { success: false, message: `Erro: ${error.message}` };
  }
}

// Servidor HTTP
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Status
  if (req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'online',
      browser: browser ? 'connected' : 'disconnected',
      url: page ? page.url() : null,
      timestamp: Date.now()
    }));
    return;
  }

  // Enviar comando
  if (req.method === 'POST' && req.url === '/send-command') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const data = JSON.parse(body);
        currentCommand = data.command;
        console.log('\n🎯 Comando:', currentCommand);

        // Executar via Puppeteer (controle total)
        const result = await executePuppeteerCommand(currentCommand);
        lastResponse = result;
        currentCommand = null;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Comando executado' }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  // Receber resposta
  if (req.method === 'GET' && req.url === '/get-response') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(lastResponse || { message: 'Nenhuma resposta ainda' }));
    lastResponse = null;
    return;
  }

  // Comando atual
  if (req.method === 'GET' && req.url === '/get-command') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ command: currentCommand }));
    return;
  }

  // Resposta da extensão
  if (req.method === 'POST' && req.url === '/response') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        lastResponse = data;
        currentCommand = null;
        console.log('✅ Resposta:', data);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'JSON inválido' }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║   CONTROLE TOTAL DO NAVEGADOR v1.0     ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('🌐 Puppeteer pronto para controle total\n');
  console.log('═══════════════════════════════════════');
  console.log('  COMANDOS DISPONÍVEIS:');
  console.log('═══════════════════════════════════════');
  console.log('  abra [url]        - Navegar');
  console.log('  clique [elemento] - Clicar');
  console.log('  digite [texto]    - Digitar');
  console.log('  postar [texto]    - Postar no Twitter');
  console.log('  screenshot        - Capturar tela');
  console.log('  url               - Ver URL atual');
  console.log('  fechar            - Fechar navegador');
  console.log('═══════════════════════════════════════\n');
});

// Iniciar navegador automaticamente
initBrowser();