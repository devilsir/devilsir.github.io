// Revelações ao entrar na tela: títulos letra a letra (tinta "sangrando" no papel),
// parágrafos subindo, pinceladas e árvores se desenhando. Tudo via classe .is-in.

export function splitLetters() {
  document.querySelectorAll('.ink-title').forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    let i = 0;
    text.split(/(\s+)/).forEach((word) => {
      if (!word) return;
      if (/^\s+$/.test(word)) { el.append(' '); return; }
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const s = document.createElement('span');
        s.className = 'l';
        s.textContent = ch;
        s.style.setProperty('--i', i++);
        w.append(s);
      }
      el.append(w);
    });
  });
}

export function initReveal() {
  // cenas: as montanhas são "pintadas" quando a cena entra (classe própria, para não disparar os textos)
  const scenesIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('painted'); scenesIO.unobserve(e.target); }
  }, { threshold: 0.12 });
  document.querySelectorAll('.scene').forEach((s) => scenesIO.observe(s));

  const targets = document.querySelectorAll('.panel, .hero-title, .ink-title, .draw, .tree, .paint, .reveal-up');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((t) => io.observe(t));
}
