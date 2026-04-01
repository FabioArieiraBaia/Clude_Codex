import { goto, click, type, wait, scroll, screenshot, extract, close } from './control.js';

// ABRIR FACEBOOK
console.log('📘 Abrindo Facebook...');
await goto('https://www.facebook.com');

console.log('\n✅ Facebook aberto!');
console.log('📍 URL:', await (await import('./control.js')).then(m => m.start()).then(p => p.url()));