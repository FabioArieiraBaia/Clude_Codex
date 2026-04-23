// Script rápido para criar post no Twitter via extensão
async function createQuickPost() {
  console.log('🐦 Criando post rápido...');

  try {
    // Passo 1: Navegar para Twitter (se ainda não estiver lá)
    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'vá para twitter.com' })
    });

    // Aguardar 3 segundos para carregar
    await new Promise(r => setTimeout(r, 3000));

    // Passo 2: Clicar no campo de postagem
    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'clique em Postar' })
    });

    // Aguardar 2 segundos
    await new Promise(r => setTimeout(r, 2000));

    // Passo 3: Digitar a mensagem
    await fetch('http://localhost:3333/send-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: 'digite ola a todos! Boa noite!' })
    });

    console.log('✅ Comandos enviados!');
    console.log('💡 Lembre-se: o Twitter requer clique manual no botão "Postar"');
    console.log('   Após o texto aparecer no campo, clique manualmente em "Postar"');

  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

createQuickPost();