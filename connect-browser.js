import puppeteer from 'puppeteer';
import { exec } from 'child_process';
import fs from 'fs';

const ENDPOINT_FILE = './browser-endpoint.txt';

async function connectOrCreate() {
  try {
    // Tentar ler endpoint salvo
    if (fs.existsSync(ENDPOINT_FILE)) {
      const endpoint = fs.readFileSync(ENDPOINT_FILE, 'utf-8').trim();
      console.log('🔌 Conectando ao navegador existente...');

      try {
        const browser = await puppeteer.connect({
          browserWSEndpoint: endpoint
        });

        console.log('✅ Conectado! Abrindo nova aba...\n');
        const page = await browser.newPage();

        return { browser, page, isNew: false };
      } catch (error) {
        console.log('⚠️  Conexão falhou, criando novo navegador...\n');
      }
    }
  } catch (error) {
    console.log('⚠️  Nenhum navegador encontrado, iniciando novo...\n');
  }

  // Criar novo navegador com remote debugging
  console.log('🚀 Iniciando novo navegador com remote debugging...');
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: [
      '--start-maximized',
      '--disable-blink-features=AutomationControlled',
      '--remote-debugging-port=9222'
    ]
  });

  // Salvar endpoint
  const endpoint = browser.wsEndpoint();
  fs.writeFileSync(ENDPOINT_FILE, endpoint);
  console.log('💾 Endpoint salvo em:', ENDPOINT_FILE);

  const page = await browser.newPage();

  return { browser, page, isNew: true };
}

// Conectar ou criar
const { browser, page, isNew } = await connectOrCreate();

console.log('═══════════════════════════════════════');
console.log('  NAVEGADOR CONECTADO');
console.log('═══════════════════════════════════════');

if (isNew) {
  console.log('⚠️  NOVO NAVEGADOR CRIADO');
  console.log('📝 Faça login nas suas contas manualmente');
  console.log('💾 O endpoint foi salvo para reconexão futura');
} else {
  console.log('✅ CONECTADO AO NAVEGADOR EXISTENTE');
  console.log('🔓 Suas contas já logadas estão preservadas');
}

console.log('═══════════════════════════════════════\n');

// Abrir Twitter/X
console.log('🐦 Abrindo Twitter/X em nova aba...');
await page.goto('https://x.com', { waitUntil: 'networkidle2' });

console.log('✅ Twitter/X aberto!');
console.log('📍 URL:', page.url());
console.log('\n═══════════════════════════════════════');
console.log('  NAVEGADOR PRONTO - AGUARDANDO COMANDOS');
console.log('═══════════════════════════════════════');
console.log('  Me dê comandos aqui no chat!');
console.log('═══════════════════════════════════════\n');

// Manter ativo
process.stdin.resume();