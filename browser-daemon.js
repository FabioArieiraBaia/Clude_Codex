import puppeteer from 'puppeteer';
import readline from 'readline';

console.log('╔════════════════════════════════════════╗');
console.log('║  NAVEGADOR EM TEMPO REAL - INTERATIVO  ║');
console.log('╚════════════════════════════════════════╝\n');

// Iniciar navegador
const browser = await puppeteer.launch({
  headless: false,
  defaultViewport: null,
  args: [
    '--start-maximized',
    '--disable-blink-features=AutomationControlled'
  ]
});

const page = await browser.newPage();

await page.evaluateOnNewDocument(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
});

// Abrir Facebook inicial
await page.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });

console.log('✅ Navegador iniciado com Facebook!');
console.log('📍 URL:', page.url());
console.log('\n═══════════════════════════════════════');
console.log('  COMANDOS (em português):');
console.log('═══════════════════════════════════════');
console.log('  vá para [URL]          - Navegar');
console.log('  clique em [elemento]   - Clicar');
console.log('  digite [texto]         - Digitar');
console.log('  screenshot             - Capturar');
console.log('  role [pixels]          - Rolar');
console.log('  url                    - Ver URL');
console.log('  voltar                 - Página anterior');
console.log('  recarregar             - Atualizar');
console.log('  sair                   - Fechar');
console.log('═══════════════════════════════════════\n');

// Criar interface de entrada
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Processar comandos
async function executar(cmd) {
  const c = cmd.toLowerCase().trim();

  try {
    // Navegar
    if (c.startsWith('vá para') || c.startsWith('va para') || c.startsWith('abra')) {
      let url = cmd.replace(/^(vá para |va para |abra )/i, '').trim();
      if (!url.startsWith('http')) url = 'https://' + url;
      console.log(`📍 Navegando para: ${url}...`);
      await page.goto(url, { waitUntil: 'networkidle2' });
      console.log(`✅ Carregado: ${page.url()}\n`);
    }

    // Clicar
    else if (c.startsWith('clique') || c.startsWith('clica')) {
      const elemento = cmd.replace(/^(clique em |clique |clica em |clica )/i, '').trim();
      console.log(`🖱️ Procurando: ${elemento}...`);

      // Buscar por texto
      const clicou = await page.evaluate((texto) => {
        const elementos = Array.from(document.querySelectorAll('button, a, input[type="button"], input[type="submit"], [role="button"], span[role="button"]'));
        const el = elementos.find(e =>
          e.textContent.toLowerCase().includes(texto.toLowerCase()) ||
          e.value?.toLowerCase().includes(texto.toLowerCase()) ||
          e.getAttribute('aria-label')?.toLowerCase().includes(texto.toLowerCase())
        );
        if (el) { el.click(); return true; }
        return false;
      }, elemento);

      if (clicou) {
        console.log(`✅ Clicou em: ${elemento}\n`);
      } else {
        console.log(`❌ Elemento não encontrado: ${elemento}\n`);
      }
    }

    // Digitar
    else if (c.startsWith('digite') || c.startsWith('escreva')) {
      const partes = cmd.replace(/^(digite |escreva )/i, '').split(' no ');
      const texto = partes[0].trim();
      const campo = partes[1]?.trim() || 'input';

      console.log(`⌨️ Digitando: "${texto}"...`);

      // Tentar campo ativo ou encontrar campo
      const digitou = await page.evaluate((txt, selector) => {
        // Tentar elemento ativo
        let el = document.activeElement;
        if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
          el.value = txt;
          el.textContent = txt;
          return true;
        }

        // Tentar encontrar campo
        const inputs = document.querySelectorAll('input:visible, textarea:visible, [contenteditable="true"]');
        if (inputs.length > 0) {
          inputs[0].focus();
          inputs[0].value = txt;
          return true;
        }
        return false;
      }, texto, campo);

      if (digitou) {
        console.log(`✅ Digitado: "${texto}"\n`);
      } else {
        // Tentar com type do Puppeteer
        try {
          await page.type('input:visible', texto, { delay: 30 });
          console.log(`✅ Digitado: "${texto}"\n`);
        } catch {
          console.log(`❌ Campo não encontrado\n`);
        }
      }
    }

    // Screenshot
    else if (c.includes('screenshot') || c.includes('print') || c.includes('captura')) {
      const arquivo = `screenshot-${Date.now()}.png`;
      await page.screenshot({ path: arquivo, fullPage: true });
      console.log(`📸 Screenshot salvo: ${arquivo}\n`);
    }

    // Rolar
    else if (c.includes('role') || c.includes('scroll')) {
      const qtd = parseInt(c.match(/\d+/)?.[0] || 500);
      await page.evaluate((n) => window.scrollBy(0, n), qtd);
      console.log(`📜 Rolado: ${qtd}px\n`);
    }

    // URL
    else if (c === 'url' || c.includes('onde estou')) {
      console.log(`📍 URL atual: ${page.url()}\n`);
    }

    // Voltar
    else if (c.includes('voltar') || c === 'back') {
      await page.goBack({ waitUntil: 'networkidle2' });
      console.log(`⬅️ Página anterior\n`);
    }

    // Recarregar
    else if (c.includes('recarregar') || c.includes('reload') || c.includes('atualizar')) {
      await page.reload({ waitUntil: 'networkidle2' });
      console.log(`🔄 Página recarregada\n`);
    }

    // Sair
    else if (c === 'sair' || c === 'exit' || c === 'fechar' || c === 'close') {
      console.log('\n👋 Fechando navegador...');
      await browser.close();
      rl.close();
      process.exit(0);
    }

    // Ajuda
    else if (c === 'ajuda' || c === 'help') {
      console.log('Comandos: vá para [URL], clique em [elemento], digite [texto], screenshot, role [px], url, voltar, recarregar, sair\n');
    }

    // Desconhecido
    else {
      console.log('❓ Comando não reconhecido. Digite "ajuda" para ver comandos.\n');
    }

  } catch (error) {
    console.log(`❌ Erro: ${error.message}\n`);
  }
}

// Loop de comandos
function perguntar() {
  rl.question('🌐 Comando> ', async (cmd) => {
    if (cmd.trim()) {
      await executar(cmd.trim());
    }
    perguntar();
  });
}

// Iniciar
perguntar();

// Manter rodando
process.stdin.resume();