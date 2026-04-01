async function simpleTest() {
  console.log('🔧 TENTANDO ABORDAGEM SIMPLES\n');
  console.log('═══════════════════════════════════════\n');

  // Tentar navegar diretamente
  console.log('🐦 Enviando comando direto para Twitter...\n');

  const response = await fetch('http://localhost:3333/send-command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ command: 'vá para x.com/home' })
  });

  const result = await response.json();
  console.log('📤 Comando enviado:', result);

  console.log('\n⏳ Aguardando 3 segundos...\n');
  await new Promise(r => setTimeout(r, 3000));

  console.log('💡 A extensão pode estar tendo problemas para responder.\n');
  console.log('═══════════════════════════════════════\n');
  console.log('🔍 VERIFICAÇÕES NECESSÁRIAS:\n');
  console.log('1. Abra chrome://extensions/');
  console.log('2. Veja se há erro na extensão');
  console.log('3. Clique no ícone da extensão (C verde)');
  console.log('4. Veja se mostra "Conectado ao Claude"');
  console.log('5. Se mostrar conectado, a extensão está ok\n');
  console.log('═══════════════════════════════════════\n');
  console.log('💬 Você já está no Twitter (x.com/home).');
  console.log('   Quer que eu tente digitar o post direto?\n');
  console.log('   Me diga: "sim" para tentar digitar o post\n');
  console.log('═══════════════════════════════════════\n');
}

simpleTest();