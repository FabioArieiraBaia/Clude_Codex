// Popup Script - Interface da extensão

document.addEventListener('DOMContentLoaded', () => {
  const statusDiv = document.getElementById('status');
  const statusText = document.getElementById('status-text');
  const serverUrl = document.getElementById('server-url');

  // Verificar status do servidor
  async function checkStatus() {
    try {
      const response = await fetch('http://localhost:3333/status');

      if (response.ok) {
        statusDiv.className = 'status connected';
        statusText.textContent = '✅ Conectado ao Claude';
      } else {
        throw new Error();
      }
    } catch (error) {
      statusDiv.className = 'status disconnected';
      statusText.textContent = '❌ Servidor offline';
    }
  }

  // Verificar status inicial
  checkStatus();

  // Verificar a cada 5 segundos
  setInterval(checkStatus, 5000);
});