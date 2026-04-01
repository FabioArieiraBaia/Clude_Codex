import puppeteer from 'puppeteer';
import readline from 'readline';

/**
 * NAVEGADOR EM TEMPO REAL
 * Sistema interativo para navegação controlada por comandos
 */

class RealtimeBrowser {
  constructor() {
    this.browser = null;
    this.page = null;
    this.isLoggedIn = {};
  }

  async init() {
    console.log('🚀 Iniciando navegador...');
    this.browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: [
        '--start-maximized',
        '--disable-blink-features=AutomationControlled', // Esconder automação
        '--disable-web-security',
        '--disable-features=IsolateOrigins,site-per-process'
      ]
    });

    this.page = await this.browser.newPage();

    // Esconder que é Puppeteer
    await this.page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
      window.chrome = { runtime: {} };
      Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
      Object.defineProperty(navigator, 'languages', { get: () => ['pt-BR', 'pt', 'en'] });
    });

    // Interceptar requests
    await this.page.on('response', response => {
      const url = response.url();
      if (url.includes('api') || url.includes('login') || url.includes('post')) {
        console.log(`📡 [${response.status()}] ${url}`);
      }
    });

    console.log('✅ Navegador pronto!\n');
    this.startREPL();
  }

  startREPL() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    console.log('╔════════════════════════════════════════╗');
    console.log('║   NAVEGADOR EM TEMPO REAL - COMANDOS   ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('\n📚 Comandos disponíveis:');
    console.log('  goto <url>         - Navegar para URL');
    console.log('  click <seletor>    - Clicar em elemento');
    console.log('  type <seletor> <texto> - Digitar texto');
    console.log('  screenshot <nome>  - Tirar screenshot');
    console.log('  wait <seletor>     - Aguardar elemento');
    console.log('  evaluate <codigo>  - Executar JavaScript');
    console.log('  scroll <x> <y>     - Rolar página');
    console.log('  facebook login     - Login no Facebook');
    console.log('  facebook post <msg> - Criar post');
    console.log('  extract <seletor>  - Extrair texto');
    console.log('  current            - Ver URL atual');
    console.log('  reload             - Recarregar página');
    console.log('  back               - Voltar página');
    console.log('  exit               - Sair\n');

    const prompt = () => {
      rl.question('\n🌐 Comando> ', async (cmd) => {
        if (!cmd.trim()) {
          prompt();
          return;
        }

        try {
          await this.executeCommand(cmd.trim());
        } catch (error) {
          console.error('❌ Erro:', error.message);
        }

        prompt();
      });
    };

    prompt();
  }

  async executeCommand(cmd) {
    const parts = cmd.split(' ');
    const action = parts[0].toLowerCase();

    switch (action) {
      case 'goto':
        const url = parts.slice(1).join(' ');
        console.log(`📍 Navegando para: ${url}`);
        await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        console.log('✅ Página carregada');
        break;

      case 'click':
        const clickSelector = parts.slice(1).join(' ');
        console.log(`🖱️ Clicando em: ${clickSelector}`);
        await this.page.click(clickSelector);
        console.log('✅ Clicado');
        break;

      case 'type':
        const typeSelector = parts[1];
        const text = parts.slice(2).join(' ');
        console.log(`⌨️ Digitando "${text}" em ${typeSelector}`);
        await this.page.type(typeSelector, text, { delay: 50 });
        console.log('✅ Texto digitado');
        break;

      case 'screenshot':
        const name = parts[1] || `screenshot-${Date.now()}`;
        const path = `./${name}.png`;
        await this.page.screenshot({ path, fullPage: true });
        console.log(`📸 Screenshot salvo: ${path}`);
        break;

      case 'wait':
        const waitSelector = parts.slice(1).join(' ');
        console.log(`⏳ Aguardando: ${waitSelector}`);
        await this.page.waitForSelector(waitSelector, { timeout: 30000 });
        console.log('✅ Elemento encontrado');
        break;

      case 'evaluate':
        const code = parts.slice(1).join(' ');
        console.log(`⚙️ Executando: ${code}`);
        const result = await this.page.evaluate(code);
        console.log('📤 Resultado:', result);
        break;

      case 'scroll':
        const x = parseInt(parts[1]) || 0;
        const y = parseInt(parts[2]) || 0;
        await this.page.evaluate((x, y) => window.scrollBy(x, y), x, y);
        console.log(`📜 Rolado: ${x}, ${y}`);
        break;

      case 'facebook':
        await this.handleFacebook(parts.slice(1));
        break;

      case 'extract':
        const extractSelector = parts.slice(1).join(' ');
        const text_extracted = await this.page.$eval(extractSelector, el => el.textContent);
        console.log(`📄 Texto extraído: ${text_extracted}`);
        break;

      case 'current':
        const currentUrl = this.page.url();
        console.log(`📍 URL atual: ${currentUrl}`);
        break;

      case 'reload':
        await this.page.reload({ waitUntil: 'networkidle2' });
        console.log('🔄 Página recarregada');
        break;

      case 'back':
        await this.page.goBack({ waitUntil: 'networkidle2' });
        console.log('⬅️ Página anterior');
        break;

      case 'exit':
      case 'quit':
        console.log('👋 Fechando navegador...');
        await this.browser.close();
        process.exit(0);

      default:
        console.log('❓ Comando não reconhecido. Digite "help" para ver comandos.');
    }
  }

  async handleFacebook(args) {
    const subCommand = args[0];

    switch (subCommand) {
      case 'login':
        console.log('📘 Iniciando login no Facebook...');
        await this.page.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });

        // Verificar se já está logado
        const alreadyLoggedIn = await this.page.$('[data-pagelet="ProfilePicture"]');
        if (alreadyLoggedIn) {
          console.log('✅ Já está logado no Facebook!');
          this.isLoggedIn.facebook = true;
          return;
        }

        console.log('\n⚠️ Login manual necessário!');
        console.log('1. Faça login manualmente no navegador aberto');
        console.log('2. Digite "facebook confirm" após fazer login\n');
        break;

      case 'confirm':
        this.isLoggedIn.facebook = true;
        console.log('✅ Login confirmado!');
        break;

      case 'post':
        if (!this.isLoggedIn.facebook) {
          console.log('❌ Você precisa fazer login primeiro. Use: facebook login');
          return;
        }

        const message = args.slice(1).join(' ');
        console.log(`📝 Criando post: "${message}"`);

        // Navegar para página inicial
        await this.page.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });

        // Clicar no campo de postagem
        await this.page.waitForSelector('[data-pagelet="Feed"] [role="textbox"]', { timeout: 10000 });
        await this.page.click('[data-pagelet="Feed"] [role="textbox"]');

        // Aguardar campo expandir
        await new Promise(r => setTimeout(r, 1000));

        // Digitar mensagem
        await this.page.type('[data-pagelet="Feed"] [role="textbox"]', message, { delay: 50 });

        // Aguardar botão de postar aparecer
        await new Promise(r => setTimeout(r, 500));

        // Clicar em Postar
        const postButton = await this.page.$('[aria-label="Postar"]');
        if (postButton) {
          await postButton.click();
          console.log('✅ Post publicado!');
        } else {
          console.log('❌ Botão de postar não encontrado');
        }
        break;

      case 'message':
        console.log('💬 Funcionalidade de mensagens em desenvolvimento...');
        break;

      default:
        console.log('❓ Subcomando do Facebook não reconhecido.');
        console.log('   Uso: facebook <login|post|message>');
    }
  }
}

// Iniciar
const browser = new RealtimeBrowser();
browser.init();