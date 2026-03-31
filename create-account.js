import puppeteer from 'puppeteer';

// Gerar dados fictícios
const timestamp = Date.now();
const userData = {
  nome: 'Usuário Teste Automation',
  email: `teste.automation.${timestamp}@tempmail.com`,
  telefone: '(11) 99999-9999',
  empresa: 'Empresa Teste LTDA',
  senha: 'Teste@123456'
};

async function createAccount() {
  console.log('🚀 Iniciando automação...');
  console.log('📧 Email temporário:', userData.email);

  const browser = await puppeteer.launch({
    headless: false, // Mostrar navegador para visualizar
    defaultViewport: null,
    args: ['--start-maximized']
  });

  const page = await browser.newPage();

  try {
    // Navegar para página de registro
    console.log('📍 Navegando para fabioarieira.com...');
    await page.goto('https://fabioarieira.com/public/cliente/register', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    console.log('⏳ Aguardando formulário carregar...');
    await page.waitForSelector('input[name="nome"]', { timeout: 10000 });

    // Preencher campos
    console.log('📝 Preenchendo formulário...');

    // Nome Completo
    await page.type('input[name="nome"]', userData.nome, { delay: 50 });

    // Email
    await page.type('input[name="email"]', userData.email, { delay: 50 });

    // Telefone
    await page.type('input#phone', userData.telefone, { delay: 50 });

    // Empresa
    await page.type('input[name="empresa"]', userData.empresa, { delay: 50 });

    // Senha
    await page.type('input#password', userData.senha, { delay: 50 });

    // Confirmar Senha
    await page.type('input#password_confirmation', userData.senha, { delay: 50 });

    console.log('✅ Campos preenchidos');

    // Aceitar termos (checkbox)
    console.log('☑️ Marcando checkbox de termos...');
    const checkbox = await page.$('input[type="checkbox"]');
    if (checkbox) {
      await checkbox.click();
    }

    // Aguardar um momento para validar
    await page.waitForTimeout(2000);

    // Clicar no botão de criar conta
    console.log('🖱️ Clicando em "Criar Minha Conta"...');
    const submitButton = await page.$('button[type="submit"], .btn-success');
    if (submitButton) {
      await submitButton.click();
    }

    // Aguardar resultado
    console.log('⏳ Aguardando resposta...');
    await page.waitForTimeout(5000);

    // Verificar URL atual para ver se houve redirecionamento
    const currentUrl = page.url();
    console.log('📍 URL atual:', currentUrl);

    // Tirar screenshot
    const screenshotPath = `./account-created-${timestamp}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log('📸 Screenshot salvo em:', screenshotPath);

    console.log('\n✅ Processo concluído!');
    console.log('📄 Dados da conta criada:');
    console.log(JSON.stringify(userData, null, 2));

    // Manter navegador aberto para visualização
    console.log('\n👀 Navegador permanecerá aberto. Pressione Ctrl+C para fechar.');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    await page.screenshot({ path: `./error-${timestamp}.png` });
  }
}

createAccount();