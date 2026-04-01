// Criar post no Twitter/X
async function createTwitterPost() {
  try {
    console.log('🐦 Abrindo Twitter/X...\n');

    // Passo 1: Navegar para Twitter
    let response = await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'vá para twitter.com' })
    });
    await response.json();

    // Aguardar carregar
    await new Promise(r => setTimeout(r, 3000));

    // Passo 2: Aguardar um pouco e tentar criar post
    console.log('📝 Preparando post...\n');

    // Aguardar mais 2 segundos para página carregar
    await new Promise(r => setTimeout(r, 2000));

    console.log('⌨️ Enviando comando para digitar post...\n');

    // Comando para digitar e postar
    response = await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'digite claude code opensource funcionou...' })
    });
    await response.json();

    // Aguardar resposta
    console.log('⏳ Verificando resultado...\n');

    for (let i = 0; i < 5; i++) {
      await new Promise(r => setTimeout(r, 1000));

      const resResponse = await fetch('http://localhost:3333/get-response');
      const data = await resResponse.json();

      if (data.message) {
        console.log('✅ Resultado:', data.message);

        if (data.message.includes('Digitou')) {
          console.log('\n🎉 Post preparado!');
          console.log('📝 Texto digitado no Twitter');
          console.log('\n💡 Voc6e precisa clicar manualmente no botão "Postar"');
          console.log('   (Twitter requer interação manual para postar)\n');
        }
        return;
      }
    }

    console.log('\n✅ Twitter aberto!');
    console.log('💡 Você pode digitar manualmente ou me dar mais comandos\n');

  } catch (error) {
    console.log('❌ Erro:', error.message);
  }
}

createTwitterPost();