// Arquivo para importar quando quiser navegar em tempo real
// Use: import navigator from './navigator.js';

import * as puppeteer_api from './puppeteer-instance.js';

// Inicializar automaticamente ao importar
await puppeteer_api.init();

export default puppeteer_api;