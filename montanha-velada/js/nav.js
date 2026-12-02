// Navegação lateral de capítulos (numerais em pincel) montada a partir das seções com data-nav.

export function initNav(nav) {
  const secs = [...document.querySelectorAll('[data-nav]')];
  nav.innerHTML = '<ol>' + secs.map((s) =>
    `<li><a href="#${s.id}" data-target="${s.id}"><span class="dot">${s.dataset.nav}</span><span class="label">${s.dataset.label}</span></a></li>`
  ).join('') + '</ol>';
  const links = [...nav.querySelectorAll('a')];
  let current = null;
  return {
    setActive(el) {
      if (!el || el === current) return;
      current = el;
      links.forEach((a) => a.classList.toggle('active', a.dataset.target === el.id));
      document.body.classList.toggle('on-dark', el.classList.contains('dark'));
      document.body.classList.toggle('past-hero', el.id !== 'hero');
    },
  };
}
