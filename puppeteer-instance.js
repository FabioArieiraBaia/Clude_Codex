import puppeteer from 'puppeteer';

/**
 * NAVEGADOR INTEGRADO COM CLAUDE
 * Sistema que permite controle direto via chat
 */

let browser = null;
let page = null;

export async function init() {
  if (browser) {
    return { status: 'already_initialized' };
  }

  browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: [
      '--start-maximized',
      '--disable-blink-features=AutomationControlled'
    ]
  });

  page = await browser.newPage();

  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  return { status: 'initialized', message: 'Navegador pronto!' };
}

export async function goto(url) {
  if (!page) await init();
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  return { status: 'success', url: page.url() };
}

export async function click(selector) {
  if (!page) await init();
  await page.click(selector);
  return { status: 'clicked', selector };
}

export async function type(selector, text) {
  if (!page) await init();
  await page.type(selector, text, { delay: 30 });
  return { status: 'typed', text };
}

export async function wait(selector) {
  if (!page) await init();
  await page.waitForSelector(selector, { timeout: 30000 });
  return { status: 'found', selector };
}

export async function scroll(amount = 500) {
  if (!page) await init();
  await page.evaluate((n) => window.scrollBy(0, n), amount);
  return { status: 'scrolled', amount };
}

export async function screenshot() {
  if (!page) await init();
  const filename = `screenshot-${Date.now()}.png`;
  await page.screenshot({ path: filename, fullPage: true });
  return { status: 'captured', filename };
}

export async function extract(selector) {
  if (!page) await init();
  const text = await page.$eval(selector, el => el.textContent);
  return { status: 'extracted', text };
}

export async function evaluate(code) {
  if (!page) await init();
  const result = await page.evaluate(code);
  return { status: 'executed', result };
}

export async function getUrl() {
  if (!page) await init();
  return { status: 'success', url: page.url() };
}

export async function facebookPost(message) {
  if (!page) await init();

  await page.goto('https://www.facebook.com', { waitUntil: 'networkidle2' });

  const postBox = await page.$('[data-pagelet="Feed"] [role="textbox"]');
  if (!postBox) {
    return { status: 'error', message: 'Faça login no Facebook primeiro' };
  }

  await postBox.click();
  await new Promise(r => setTimeout(r, 1000));
  await page.keyboard.type(message, { delay: 50 });
  await new Promise(r => setTimeout(r, 500));

  const btn = await page.$('[aria-label="Postar"]');
  if (btn) {
    await btn.click();
    return { status: 'success', message: 'Post publicado!' };
  }

  return { status: 'error', message: 'Botão de postar não encontrado' };
}

export async function close() {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
    return { status: 'closed' };
  }
  return { status: 'already_closed' };
}

export async function login(site, credentials) {
  if (!page) await init();

  const logins = {
    facebook: {
      url: 'https://www.facebook.com',
      userSelector: '#email',
      passSelector: '#pass',
      submitBtn: '[type="submit"]'
    },
    google: {
      url: 'https://accounts.google.com',
      userSelector: 'input[type="email"]',
      passSelector: 'input[type="password"]',
      submitBtn: '#identifierNext'
    }
  };

  const config = logins[site];
  if (!config) {
    return { status: 'error', message: 'Site não suportado' };
  }

  await page.goto(config.url, { waitUntil: 'networkidle2' });
  await page.type(config.userSelector, credentials.email, { delay: 30 });
  await page.type(config.passSelector, credentials.password, { delay: 30 });
  await page.click(config.submitBtn);

  return { status: 'success', message: `Login em ${site} iniciado` };
}

// API para comando genérico
export async function command(cmd, ...args) {
  const commands = {
    init, goto, click, type, wait, scroll,
    screenshot, extract, evaluate, getUrl,
    facebookPost, close, login
  };

  if (commands[cmd]) {
    return await commands[cmd](...args);
  }

  return { status: 'error', message: 'Comando não encontrado' };
}