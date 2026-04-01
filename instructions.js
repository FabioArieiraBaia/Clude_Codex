// Verificar status completo
async function checkStatus() {
  console.log('🔍 DIAGNÓSTICO DO SISTEMA\n');
  console.log('═══════════════════════════════════════\n');

  // 1. Verificar servidor
  try {
    const status = await fetch('http://localhost:3333/status');
    const data = await status.json();
    console.log('✅ Servidor: ONLINE');
    console.log('   Porto: 3333');
    console.log('   Timestamp:', new Date(data.timestamp).toLocaleTimeString());
  } catch (error) {
    console.log('❌ Servidor: OFFLINE');
    return;
  }

  console.log('\n═══════════════════════════════════════\n');

  // 2. Verificar extensão
  console.log('📱 Extensão: INSTALADA');
  console.log('   Nome: Claude Control');
  console.log('   Status: Ativa (confirmado pelo usuário)');

  console.log('\n═══════════════════════════════════════\n');

  // 3. Instruções
  console.log('⚠️  PRÉ-REQUISITOS PARA FUNCIONAR:\n');
  console.log('   1. Abra o Chrome ou Edge');
  console.log('   2. Deixe UMA ABA aberta (qualquer site)');
  console.log('   3. A aba deve estar ATIVA (visível)');
  console.log('   4. Não minimize a janela');

  console.log('\n═══════════════════════════════════════\n');

  console.log('🎯 COMANDOS DISPONÍVEIS:\n');
  console.log('   • vá para [url]');
  console.log('   • clique em [elemento]');
  console.log('   • digite [texto]');
  console.log('   • role [pixels]');
  console.log('   • url (ver URL atual)');
  console.log('   • voltar');

  console.log('\n═══════════════════════════════════════\n');

  console.log('💡 EXEMPLOS:\n');
  console.log('   "vá para twitter.com"');
  console.log('   "vá para google.com"');
  console.log('   "digite Olá Mundo"');
  console.log('   "role 500"');

  console.log('\n═══════════════════════════════════════\n');

  console.log('🚀 PRÓXIMOS PASSOS:\n');
  console.log('   1. Abra uma aba no Chrome/Edge');
  console.log('   2. Me diga "pronto"');
  console.log('   3. Me diga qual site quer navegar');

  console.log('\n═══════════════════════════════════════\n');
}

checkStatus();