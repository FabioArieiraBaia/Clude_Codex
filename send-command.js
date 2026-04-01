// Função para enviar comando e aguardar resposta
async function sendCommand(command) {
  console.log(`📤 Enviando: "${command}"`);

  await fetch('http://localhost:3333/send-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command })
  });

  // Aguardar resposta
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 500));

    const res = await fetch('http://localhost:3333/get-response');
    const data = await res.json();

    if (data.message || data.error) {
      return data;
    }
  }

  return { error: 'Timeout' };
}

async function main() {
  console.log('🐦 NAVEGANDO PARA TWITTER/X\n');
  console.log('═══════════════════════════════════════\n');

  // Passo 1: Ir para Twitter
  const result1 = await sendCommand('vá para twitter.com');
  console.log('✅', result1.message || result1.error);

  if (result1.success) {
    console.log('\n⏳ Aguardando página carregar (3 segundos)...\n');
    await new Promise(r => setTimeout(r, 3000));

    console.log('═══════════════════════════════════════\n');
    console.log('✅ TWITTER ABERTO NO SEU NAVEGADOR!\n');
    console.log('═══════════════════════════════════════\n');
    console.log('📍 Agora você pode:\n');
    console.log('   1. Fazer login (se não estiver logado)');
    console.log('   2. Me pedir para criar o post');
    console.log('   3. Me dar outros comandos\n');
    console.log('💡 Digite: "crie o post" quando estiver pronto\n');
    console.log('═══════════════════════════════════════\n');
  } else {
    console.log('\n❌ Erro ao navegar. Verifique se a aba está ativa.\n');
  }
}

main();