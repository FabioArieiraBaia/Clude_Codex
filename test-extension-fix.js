// Script de teste para verificar a correção da extensão
async function testExtensionFix() {
  console.log('🔍 Testando correção da extensão...');

  // Verificar se o content script está carregado
  if (typeof window.claudeExecuteCommand === 'function') {
    console.log('✅ Content script v2.1 carregado corretamente');

    // Testar comando de digitação
    const result = window.claudeExecuteCommand('digite teste de correção');
    console.log('🧪 Teste de digitação:', result);

    // Testar comando de clique
    const clickResult = window.claudeExecuteCommand('clique em Postar');
    console.log('🧪 Teste de clique:', clickResult);

  } else {
    console.log('❌ Content script não carregado - verifique a instalação');
  }

  // Testar comunicação com servidor
  try {
    const status = await fetch('http://localhost:3333/status');
    const statusData = await status.json();
    console.log('🌐 Servidor:', statusData);
  } catch (e) {
    console.log('❌ Servidor não acessível:', e.message);
  }
}

testExtensionFix();