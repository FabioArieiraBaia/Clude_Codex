// Popup Script v2.2 - Interface da extensão corrigida

document.addEventListener('DOMContentLoaded', () => {
  const statusDiv = document.getElementById('status');
  const statusText = document.getElementById('status-text');

  // Verificar status do servidor
  async function checkStatus() {
    try {
      const response = await fetch('http://localhost:3333/status', {
        cache: 'no-cache'
      });

      if (response.ok) {
        const data = await response.json();
        statusDiv.className = 'status connected';
        statusText.textContent = '✅ Conectado (v2.2)';
        console.log('✅ Status OK:', data);
      } else {
        throw new Error('Servidor não respondeu');
      }
    } catch (error) {
      statusDiv.className = 'status disconnected';
      statusText.textContent = '❌ Servidor offline';
      console.error('❌ Erro de conexão:', error);
    }
  }

  // Verificar status inicial
  checkStatus();

  // Verificar a cada 3 segundos
  setInterval(checkStatus, 3000);
});