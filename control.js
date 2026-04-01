import puppeteer from 'puppeteer';

// Navegador global
let browser = null;
let page = null;

// Inicializar
async function start() {
  if (!browser) {
    browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized', '--disable-blink-features=AutomationControlled']
    });
    page = await browser.newPage();
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });
    console.log('✅ Navegador iniciado');
  }
  return page;
}

// Executar comando
async function run(cmd) {
  const p = await start();

  if (cmd.startsWith('goto ')) {
    const url = cmd.substring(5);
    await p.goto(url, { waitUntil: 'networkidle2' });
    console.log(`📍 Navegou para: ${url}`);
  }
  else if (cmd.startsWith('click ')) {
    const selector = cmd.substring(6);
    await p.click(selector);
    console.log(`🖱️ Clicou em: ${selector}`);
  }
  else if (cmd.startsWith('type ')) {
    const parts = cmd.substring(5).split(' ');
    const selector = parts[0];
    const text = parts.slice(1).join(' ');
    await p.type(selector, text, { delay: 30 });
    console.log(`⌨️ Digitou: "${text}"`);
  }
  else if (cmd === 'url') {
    console.log(`📍 URL atual: ${p.url()}`);
  }
  else if (cmd === 'screenshot') {
    const file = `screen-${Date.now()}.png`;
    await p.screenshot({ path: file, fullPage: true });
    console.log(`📸 Screenshot: ${file}`);
  }
  else if (cmd === 'close') {
    await browser.close();
    console.log('👋 Fechado');
    process.exit(0);
  }

  return p.url();
}

// Se chamado via linha de comando
if (process.argv[2]) {
  await run(process.argv.slice(2).join(' '));
}

export { start, run };