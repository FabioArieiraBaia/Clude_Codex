import puppeteer from 'puppeteer';
import { createInterface } from 'readline';

/**
 * SERVIDOR DE NAVEGAÇÃO EM TEMPO REAL
 * Aguarda comandos de stdin e executa instantaneamente
 */

class InteractiveBrowser {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async start() {
    console.log('🚀 Iniciando navegador...\n');

    this.browser = await puppeteer.launch({
      headless: false,
      defaultViewport: null,
      args: [
        '--start-maximized',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    this.page = await this.browser.newPage();

    // Esconder automação
    await this.page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });

    console.log('✅ NAVEGADOR PRONTO!');
    console.log('📖 Aguardando comandos...\n');
    console.log('═══════════════════════════════════════');
    console.log('  COMANDOS DISPONÍVEIS:');
    console.log('═══════════════════════════════════════');
    console.log('  goto <url>              - Ir para URL');
    console.log('  click <seletor>         - Clicar');
    console.log('  type <seletor> <texto>  - Digitar');
    console.log('  wait <seletor>          - Aguardar');
    console.log('  scroll <quantidade>     - Rolar');
    console.log('  screenshot              - Capturar tela');
    console.log('  extract <seletor>       - Extrair texto');
    console.log('  facebook post <msg>     - Postar no Facebook');
    console.log('  whatsapp send <msg>     - Enviar WhatsApp');
    console.log('  geturl                  - Ver URL atual');
    console.log('  close                   - Fechar');
    console.log('═══════════════════════════════════════\n');

    this.listenCommands();
  }

  listenCommands() {
    process.stdin.setEncoding('utf8');
    let buffer = '';

    process.stdin.on('data', async (chunk) => {
      buffer += chunk;
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.trim()) {
          await this.execute(line.trim());
        }
      }
    });
  }

  async execute(cmd) {
    try {
      const [action, ...args] = cmd.split(' ');

      switch (action.toLowerCase()) {

        case 'goto':
          const url = args.join(' ');
          console.log(`📍 Navegando para: ${url}`);
          await this.page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
          console.log('✅ Carregado!\n');
          break;

        case 'click':
          console.log(`🖱️ Clicando em: ${args[0]}`);
          await this.page.click(args[0]);
          console.log('✅ Clicado!\n');
          break;

        case 'type':
          const sel = args[0];
          const txt = args.slice(1).join(' ');
          console.log(`⌨️ Digitando: "${txt}"`);
          await this.page.type(sel, txt, { delay: 30 });
          console.log('✅ Digitado!\n');
          break;

        case 'wait':
          console.log(`⏳ Aguardando: ${args[0]}`);
          await this.page.waitForSelector(args[0], { timeout: 30000 });
          console.log('✅ Encontrado!\n');
          break;

        case 'scroll':
          const amount = parseInt(args[0]) || 500;
          await this.page.evaluate((n) => window.scrollBy(0, n), amount);
          console.log(`📜 Rolado ${amount}px\n`);
          break;

        case 'screenshot':
          const file = `screenshot-${Date.now()}.png`;
          await this.page.screenshot({ path: file, fullPage: true });
          console.log(`📸 Salvo: ${file}\n`);
          break;

        case 'extract':
          const text = await this.page.$eval(args[0], el => el.textContent);
          console.log(`📄 Extraído: ${text}\n`);
          break;

        case 'facebook':
          if (args[0] === 'post') {
            await this.facebookPost(args.slice(1).join(' '));
          }
          break;

        case 'whatsapp':
          if (args[0] === 'send') {
            await this.whatsappSend(args.slice(1).join(' '));
          }
          break;

        case 'geturl':
          const current = this.page.url();
          console.log(`📍 URL atual: ${current}\n`);
          break;

        case 'close':
          console.log('👋 Fechando...');
          await this.browser.close();
          process.exit(0);

        default:
          console.log('❌ Comando não reconhecido\n');
      }

    } catch (error) {
      console.log(`❌ ERRO: ${error.message}\n`);
    }
  }

  async facebookPost(message) {
    console.log('📘 Postando no Facebook...');
    await this.page.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });

    const postBox = await this.page.$('[data-pagelet="Feed"] [role="textbox"]');
    if (postBox) {
      await postBox.click();
      await new Promise(r => setTimeout(r, 1000));
      await this.page.keyboard.type(message, { delay: 50 });
      await new Promise(r => setTimeout(r, 500));

      const btn = await this.page.$('[aria-label="Postar"]');
      if (btn) {
        await btn.click();
        console.log('✅ Postado com sucesso!\n');
      }
    } else {
      console.log('❌ Campo de postagem não encontrado. Faça login primeiro.\n');
    }
  }

  async whatsappSend(message) {
    console.log('💬 WhatsApp em desenvolvimento...\n');
  }
}

// Iniciar
const bot = new InteractiveBrowser();
bot.start();