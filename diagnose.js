async function diagnostic() {
  console.log('🔍 DIAGNÓSTICO COMPLETO\n');
  console.log('═══════════════════════════════════════\n');

  // Teste 1: URL atual
  console.log('📋 TESTE 1: Verificando URL ativa...\n');

  await fetch('http://localhost:3333/send-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: 'url' })
  });

  await new Promise(r => setTimeout(r, 2000));

  const res1 = await fetch('http://localhost:3333/get-response');
  const data1 = await res1.json();

  if (data1.error) {
    console.log('❌ ERRO:', data1.error);
    console.log('\n⚠️  PROBLEMA IDENTIFICADO:\n');
    console.log('   A aba ativa está em uma página que a extensão não consegue acessar.');
    console.log('   Isso acontece com páginas chrome://, edge://, ou se não há aba aberta.\n');
    console.log('═══════════════════════════════════════\n');
    console.log('✅ SOLUÇÃO - SIGA EXATAMENTE:\n');
    console.log('   1. Pressione Ctrl + T para abrir NOVA ABA');
    console.log('   2. A aba vai abrir com Google ou página em branco');
    console.log('   3. NÃO vá para chrome://extensions ou qualquer chrome://');
    console.log('   4. Deixe essa nova aba ATIVA (visível)');
    console.log('   5. Me diga "pronto"');
    console.log('\n═══════════════════════════════════════\n');
    return;
  }

  if (data1.message) {
    console.log('✅', data1.message);

    if (data1.message.includes('chrome://') || data1.message.includes('edge://')) {
      console.log('\n⚠️  PROBLEMA: Você está em página do sistema!\n');
      console.log('   Abra uma aba normal (Ctrl + T)\n');
      return;
    }

    console.log('\n✅ ABA OK! Podemos navegar!\n');
    console.log('═══════════════════════════════════════\n');

    // Tentar navegar
    console.log('🐦 Navegando para Twitter...\n');

    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'vá para twitter.com' })
    });

    await new Promise(r => setTimeout(r, 3000));

    const res2 = await fetch('http://localhost:3333/get-response');
    const data2 = await res2.json();

    console.log('✅', data2.message || data2.error);
    console.log('\n═══════════════════════════════════════\n');

    if (data2.success) {
      console.log('🎉 TWITTER ABERTO COM SUCESSO!\n');
    }
  }
}

diagnostic();