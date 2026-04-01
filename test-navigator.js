import puppeteer from 'puppeteer';

let browser = null;
let page = null;

async function init() {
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

  console.log('✅ Navegador pronto!');
  return { status: 'initialized' };
}

async function goto(url) {
  if (!page) await init();
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  return { status: 'success', url: page.url() };
}

async function click(selector) {
  if (!page) await init();
  await page.click(selector);
  return { status: 'clicked', selector };
}

async function type(selector, text) {
  if (!page) await init();
  await page.type(selector, text, { delay: 30 });
  return { status: 'typed', text };
}

async function wait(selector) {
  if (!page) await init();
  await page.waitForSelector(selector, { timeout: 30000 });
  return { status: 'found', selector };
}

async function scroll(amount = 500) {
  if (!page) await init();
  await page.evaluate((n) => window.scrollBy(0, n), amount);
  return { status: 'scrolled', amount };
}

async function screenshot() {
  if (!page) await init();
  const filename = `screenshot-${Date.now()}.png`;
  await page.screenshot({ path: filename, fullPage: true });
  return { status: 'captured', filename };
}

async function extract(selector) {
  if (!page) await init();
  const text = await page.$eval(selector, el => el.textContent);
  return { status: 'extracted', text };
}

export async function getUrl() {
  if (!page) await init();
  return { status: 'success', url: page.url() };
}

async function close() {
  if (browser) {
    await browser.close();
    browser = null;
    page = null;
    return { status: 'closed' };
  }
  return { status: 'already_closed' };
}

// Auto-inicializar
await init();

export { goto, click, type, wait, scroll, screenshot, extract, close };