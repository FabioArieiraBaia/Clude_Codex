document.addEventListener('DOMContentLoaded', () => {
  // Fade-in on scroll
  const fadeElements = document.querySelectorAll('.fade-in');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1 }
  );

  fadeElements.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });

  // Copy button
  const copyBtn = document.getElementById('copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        const text = document.body.innerText.replace(/\n\s*\n/g, '\n\n').trim();
        await navigator.clipboard.writeText(text);
        copyBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 6H12V4h8a2 2 0 0 1 2 2z"/>
            <path d="M4 18h16a2 2 0 0 0 2-2V6H4v12a2 2 0 0 0 2 2z"/>
            <path d="M10 14l2 2 4-4"/>
          </svg>
          Copiado!
        `;
        setTimeout(() => {
          copyBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10z"/>
              <path d="M12 12v4"/>
            </svg>
            Copiar Relatório
          `;
        }, 2000);
      } catch (err) {
        alert('❌ Falha ao copiar: ' + err.message);
      }
    });
  }

  // Add hover glow to critical elements
  document.querySelectorAll('.critical').forEach(el => {
    el.addEventListener('mouseenter', () => {
      el.style.boxShadow = '0 0 15px rgba(248, 113, 113, 0.5)';
    });
    el.addEventListener('mouseleave', () => {
      el.style.boxShadow = '';
    });
  });
});