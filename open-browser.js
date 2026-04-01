import puppeteer from 'puppeteer';

// Conectar ou criar navegador
const browser = await puppeteer.launch({
  headless: false,
  defaultViewport: null,
  args: [
    '--start-maximized',
    '--disable-blink-features=AutomationControlled'
  ]
});

const page = await browser.newPage();

// Esconder automação
await page.evaluateOnNewDocument(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
});

console.log('✅ Navegador pronto!');
console.log('📘 Abrindo Facebook...\n');

// Abrir Facebook
await page.goto('https://www.facebook.com', {
  waitUntil: 'networkidle2'
});

console.log('📍 URL atual:', page.url());
console.log('\n✅ Facebook aberto com sucesso!');
console.log('👀 O navegador está visível na sua tela.\n');
console.log('═══════════════════════════════════════');
console.log('  Navegador ativo - Aguardando comandos');
console.log('═══════════════════════════════════════');
console.log('  Digite comandos aqui no chat');
console.log('  Exemplos:');
console.log('    • "clique no botão login"');
console.log('    • "digite email exemplo@exemplo.com"');
console.log('    • "tire screenshot"');
console.log('    • "role a página"');
console.log('═══════════════════════════════════════\n');

// Manter ativo
process.stdin.resume();