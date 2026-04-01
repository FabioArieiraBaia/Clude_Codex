import puppeteer from 'puppeteer';

// Gerar dados fictícios
const timestamp = Date.now();
const userData = {
  name: 'Usuário Teste Automation',
  email: `teste.automation.${timestamp}@tempmail.com`,
  phone: '(11) 99999-9999',
  company: 'Empresa Teste LTDA',
  password: 'Teste@123456'
};

async function createAccount() {
  console.log('🚀 Iniciando automação...');
  console.log('📧 Email:', userData.email);

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ['--start-maximized']
  });

  const page = await browser.newPage();

  // Interceptar requests HTTP
  await page.on('response', response => {
    if (response.url().includes('/register') || response.url().includes('/api')) {
      console.log('📡 API Response:', response.status(), response.url());
    }
  });

  try {
    console.log('📍 Navegando para fabioarieira.com...');
    await page.goto('https://fabioarieira.com/public/cliente/register', {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    // Screenshot inicial
    await page.screenshot({ path: `./step-0-loaded-${timestamp}.png` });
    console.log('📸 Screenshot: página carregada');

    // Verificar se formulário existe
    console.log('⏳ Verificando formulário...');
    const formExists = await page.$('form');
    if (!formExists) throw new Error('Formulário não encontrado');

    // Preencher campos com seletores CORRETOS
    console.log('📝 Preenchendo formulário...');

    // Nome Completo (corrigido: name, não nome)
    await page.type('#name', userData.name, { delay: 50 });
    console.log('✓ Nome preenchido');

    // Email
    await page.type('#email', userData.email, { delay: 50 });
    console.log('✓ Email preenchido');

    // Telefone
    await page.type('#phone', userData.phone, { delay: 50 });
    console.log('✓ Telefone preenchido');

    // Empresa (corrigido: company, não empresa)
    await page.type('#company', userData.company, { delay: 50 });
    console.log('✓ Empresa preenchida');

    // Senha
    await page.type('#password', userData.password, { delay: 50 });
    console.log('✓ Senha preenchida');

    // Confirmar Senha
    await page.type('#password_confirmation', userData.password, { delay: 50 });
    console.log('✓ Confirmação preenchida');

    await page.screenshot({ path: `./step-1-form-filled-${timestamp}.png` });
    console.log('📸 Screenshot: formulário preenchido');

    // Aceitar termos
    console.log('☑️ Marcando termos...');
    const checkbox = await page.$('#terms');
    if (checkbox) {
      await checkbox.click();
      console.log('✓ Termos aceitos');
    } else {
      throw new Error('Checkbox de termos não encontrado');
    }

    await page.screenshot({ path: `./step-2-terms-checked-${timestamp}.png` });
    console.log('📸 Screenshot: termos marcados');

    // Aguardar validações
    await new Promise(r => setTimeout(r, 2000));

    // Clicar no botão
    console.log('🖱️ Clicando em "Criar Minha Conta"...');
    const submitButton = await page.$('button[type="submit"]');
    if (submitButton) {
      await submitButton.click();
    } else {
      throw new Error('Botão submit não encontrado');
    }

    // Aguardar resposta
    console.log('⏳ Aguardando resposta...');
    await new Promise(r => setTimeout(r, 5000));

    // Verificar resultado
    const currentUrl = page.url();
    console.log('📍 URL atual:', currentUrl);

    // Capturar mensagens
    const successMsg = await page.$('.alert-success, .alert');
    if (successMsg) {
      const text = await page.evaluate(el => el.textContent, successMsg);
      console.log('💬 Mensagem:', text);
    }

    await page.screenshot({ path: `./step-3-result-${timestamp}.png`, fullPage: true });
    console.log('📸 Screenshot: resultado final');

    console.log('\n✅ Processo concluído!');
    console.log('📄 Dados:');
    console.log(JSON.stringify(userData, null, 2));

  } catch (error) {
    console.error('❌ Erro:', error.message);
    await page.screenshot({ path: `./error-${timestamp}.png` });
    console.log('📸 Screenshot de erro salvo');
  }
}

createAccount();