async function createPost() {
  console.log('🐦 CRIANDO POST NO TWITTER/X\n');
  console.log('═══════════════════════════════════════\n');

  // Passo 1: Verificar onde estamos
  console.log('📍 Verificando URL atual...\n');

  await fetch('http://localhost:3333/send-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: 'url' })
  });

  await new Promise(r => setTimeout(r, 1500));

  const res1 = await fetch('http://localhost:3333/get-response');
  const data1 = await res1.json();

  console.log('✅', data1.message || data1.error);

  if (data1.message && data1.message.includes('x.com')) {
    console.log('\n✅ Estamos no Twitter/X!\n');
    console.log('═══════════════════════════════════════\n');

    // Passo 2: Clicar no campo de postagem
    console.log('🖱️ Passo 1: Clicando no campo de postagem...\n');

    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'clique em Postar' })
    });

    await new Promise(r => setTimeout(r, 2000));

    const res2 = await fetch('http://localhost:3333/get-response');
    const data2 = await res2.json();

    console.log('✅', data2.message || data2.error);

    // Passo 3: Digitar o post
    console.log('\n⌨️ Passo 2: Digitando post...\n');

    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'digite claude code opensource funcionou...' })
    });

    await new Promise(r => setTimeout(r, 2000));

    const res3 = await fetch('http://localhost:3333/get-response');
    const data3 = await res3.json();

    console.log('✅', data3.message || data3.error);

    console.log('\n═══════════════════════════════════════\n');

    if (data3.success) {
      console.log('🎉 POST PREPARADO COM SUCESSO!\n');
      console.log('📝 Texto digitado: "claude code opensource funcionou..."\n');
      console.log('═══════════════════════════════════════\n');
      console.log('⚠️  PRÓXIMO PASSO (MANUAL):\n');
      console.log('   1. Veja o texto no campo de postagem');
      console.log('   2. Clique no botão "Postar" manualmente');
      console.log('   3. O Twitter requer clique manual para postar\n');
      console.log('═══════════════════════════════════════\n');
    } else {
      console.log('💡 ALTERNATIVA:\n');
      console.log('   Se não funcionou automaticamente,');
      console.log('   clique manualmente no botão "Postar"');
      console.log('   e digite o texto.\n');
      console.log('═══════════════════════════════════════\n');
    }

  } else {
    console.log('\n❌ Não estamos no Twitter. URL atual:', data1.message);
  }
}

createPost();