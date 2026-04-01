// Script de teste para verificar se a extensão está funcionando

async function testExtension() {
  console.log('🧪 Testando conexão com a extensão...\n');

  try {
    // Verificar se servidor está online
    const statusResponse = await fetch('http://localhost:3333/status');
    const status = await statusResponse.json();

    console.log('✅ Servidor online:', status);

    // Enviar comando de teste
    console.log('\n📤 Enviando comando de teste: "url"');

    const commandResponse = await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'url' })
    });

    const commandResult = await commandResponse.json();
    console.log('✅ Comando enviado:', commandResult);

    // Aguardar resposta
    console.log('\n⏳ Aguardando resposta da extensão...');

    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 1000));

      const response = await fetch('http://localhost:3333/get-response');
      const data = await response.json();

      if (data.message) {
        console.log('\n✅ RESPOSTA DA EXTENSÃO:', data.message);
        console.log('\n🎉 TESTE SUCESSO! Extensão funcionando!\n');
        return;
      }

      if (data.error) {
        console.log('\n❌ ERRO:', data.error);
        console.log('\n⚠️  Verifique se a extensão está instalada e ativa\n');
        return;
      }

      console.log(`   Tentativa ${i + 1}/10...`);
    }

    console.log('\n⚠️  Timeout! Extensão não respondeu');
    console.log('   Possíveis causas:');
    console.log('   1. Extensão não foi instalada');
    console.log('   2. Extensão não tem permissão para a aba atual');
    console.log('   3. Nenhuma aba está aberta\n');

  } catch (error) {
    console.log('\n❌ ERRO:', error.message);
    console.log('\n⚠️  Servidor não está rodando?');
    console.log('   Execute: node extension-server.js\n');
  }
}

testExtension();