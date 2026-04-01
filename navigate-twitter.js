// Enviar comando para navegar ao Twitter/X
async function goToTwitter() {
  try {
    console.log('🐦 Enviando comando: abrir Twitter/X...\n');

    const response = await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'abra twitter.com' })
    });

    const result = await response.json();
    console.log('✅ Comando enviado:', result);

    console.log('\n⏳ Aguardando extensão processar...\n');

    // Aguardar resposta
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 1000));

      const resResponse = await fetch('http://localhost:3333/get-response');
      const data = await resResponse.json();

      if (data.message) {
        console.log('✅ SUCESSO!', data.message);
        console.log('\n🐦 Twitter/X aberto no seu navegador!\n');
        return;
      }

      if (data.error) {
        console.log('❌ Erro:', data.error);
        console.log('\n💡 Dica: Abra uma aba no Chrome/Edge primeiro\n');
        return;
      }

      console.log(`   Aguardando... (${i + 1}/10)`);
    }

    console.log('\n⚠️  A extensão não respondeu.');
    console.log('   Verifique se:');
    console.log('   1. Uma aba do Chrome/Edge está aberta');
    console.log('   2. A extensão está ativada (on)');
    console.log('   3. Clique no ícone da extensão para ver status\n');

  } catch (error) {
    console.log('❌ Erro:', error.message);
  }
}

goToTwitter();