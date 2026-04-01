import http from 'http';
import fs from 'fs';

const PORT = 3333;

let currentCommand = null;
let lastResponse = null;

// Criar servidor HTTP
const server = http.createServer((req, res) => {
  // Headers CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Status
  if (req.url === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'online', timestamp: Date.now() }));
    return;
  }

  // Receber comando do Claude
  if (req.method === 'POST' && req.url === '/send-command') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        currentCommand = data.command;
        console.log('\n🎯 [CLAUDE] Comando enviado para extensão:', currentCommand);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Comando enviado' }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'JSON inválido' }));
      }
    });
    return;
  }

  // Extensão pede comando
  if (req.method === 'GET' && req.url === '/get-command') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (currentCommand) {
      res.end(JSON.stringify({ command: currentCommand }));
      // Limpar comando após enviar
      // currentCommand = null; // Manter para retry
    } else {
      res.end(JSON.stringify({ command: null }));
    }
    return;
  }

  // Receber resposta da extensão
  if (req.method === 'POST' && req.url === '/response') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        lastResponse = data;
        console.log('✅ [EXTENSÃO] Resposta:', data.message || data.error);

        // Limpar comando após resposta
        currentCommand = null;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'JSON inválido' }));
      }
    });
    return;
  }

  // Claude pede última resposta
  if (req.method === 'GET' && req.url === '/get-response') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(lastResponse || { message: 'Nenhuma resposta ainda' }));
    // Limpar resposta após enviar
    lastResponse = null;
    return;
  }

  // 404
  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║  SERVIDOR DE CONTROLE DO NAVEGADOR    ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('🔌 Pronto para conectar com a extensão\n');
  console.log('═══════════════════════════════════════');
  console.log('  AGUARDANDO COMANDOS DO CLAUDE...');
  console.log('═══════════════════════════════════════\n');
});

// API para Claude enviar comandos
export async function sendCommand(command) {
  try {
    const response = await fetch(`http://localhost:${PORT}/send-command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command })
    });

    const data = await response.json();

    // Aguardar resposta da extensão
    console.log('⏳ Aguardando extensão processar...');

    // Polling por resposta (máximo 10 segundos)
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 500));

      const resResponse = await fetch(`http://localhost:${PORT}/get-response`);
      const resData = await resResponse.json();

      if (resData.message || resData.error) {
        return resData;
      }
    }

    return { error: 'Timeout aguardando resposta da extensão' };

  } catch (error) {
    return { error: `Erro ao enviar comando: ${error.message}` };
  }
}

// Manter servidor rodando
process.stdin.resume();