async function test() {
  console.log('🧪 TESTANDO EXTENSÃO V2.0\n');
  console.log('═══════════════════════════════════════\n');

  // Teste 1: Verificar URL
  console.log('📋 Teste 1: Verificando URL ativa...\n');

  await fetch('http://localhost:3333/send-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: 'url' })
  });

  await new Promise(r => setTimeout(r, 2000));

  const res = await fetch('http://localhost:3333/get-response');
  const data = await res.json();

  if (data.success) {
    console.log('✅ SUCESSO!', data.message);
    console.log('\n═══════════════════════════════════════\n');
    console.log('🎉 EXTENSÃO FUNCIONANDO PERFEITAMENTE!\n');
    console.log('═══════════════════════════════════════\n');

    // Navegar para Twitter
    console.log('🐦 Agora vou abrir o Twitter...\n');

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
      console.log('🎉 TWITTER ABERTO NO SEU NAVEGADOR!\n');
      console.log('═══════════════════════════════════════\n');
      console.log('✅ Próximos passos:\n');
      console.log('   1. Faça login no Twitter (se necessário)');
      console.log('   2. Me diga quando quiser criar o post');
      console.log('   3. Post: "claude code opensource funcionou..."\n');
      console.log('═══════════════════════════════════════\n');
    }

  } else if (data.error) {
    console.log('❌ Erro:', data.error);
    console.log('\n⚠️  A extensão não conseguiu acessar a aba.\n');
    console.log('   Verifique se:');
    console.log('   1. A aba está aberta e ativa');
    console.log('   2. Não é uma página chrome:// ou edge://');
    console.log('   3. É uma página normal (google.com, etc)\n');
  } else {
    console.log('❌ Sem resposta da extensão');
    console.log('\n   O Service Worker pode não ter iniciado.\n');
  }
}

test();