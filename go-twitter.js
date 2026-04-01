import puppeteer from 'puppeteer';

console.log('🚀 Abrindo navegador...\n');

const browser = await puppeteer.launch({
  headless: false,
  defaultViewport: null,
  args: [
    '--start-maximized',
    '--disable-blink-features=AutomationControllected'
  ]
});

const page = await browser.newPage();

await page.evaluateOnNewDocument(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
});

console.log('🐦 Navegando para Twitter/X...');
await page.goto('https://twitter.com', { waitUntil: 'networkidle2' });

console.log('✅ Twitter/X aberto!');
console.log('📍 URL:', page.url());
console.log('\n═══════════════════════════════════════');
console.log('  NAVEGADOR ATIVO - TWITTER/X');
console.log('═══════════════════════════════════════');
console.log('  Me dê comandos aqui no chat!');
console.log('  Exemplos:');
console.log('    • "clique em Entrar"');
console.log('    • "digite usuário no campo usuário"');
console.log('    • "screenshot"');
console.log('═══════════════════════════════════════\n');

// Manter ativo indefinidamente
process.stdin.resume();