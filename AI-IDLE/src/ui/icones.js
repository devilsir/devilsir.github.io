import {BRAND_SYMBOLS,cleanBrand,brandBackdrop} from '../data/branding.js';
// Ícones de traço único em grade de 24 px, para toda a interface falar a mesma língua visual.
const T = {
  carrinho: 'M3 3h2l3 13h11l3-9H6 M9 21h.01 M18 21h.01',
  empresa: 'M4 20V6l8-3v17M12 9l8 2v9M3 20h18M8 9v.01M8 13v.01M8 17v.01M16 14v.01M16 17v.01',
  trabalho: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  ia: 'M12 4v3M12 17v3M4 12h3M17 12h3M7 7h10v10H7zM10.5 10.5h3v3h-3z',
  infra: 'M4 4h16v6H4zM4 14h16v6H4zM8 7v.01M8 17v.01M12 7h4M12 17h4',
  mundo: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  sol: 'M12 7a5 5 0 100 10a5 5 0 000-10M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5',
  lua: 'M19 15A8 8 0 019 5a8 8 0 1010 10z',
  nuvem: 'M6 17a4 4 0 010-8a6 6 0 0111-1a4.5 4.5 0 01.5 9z',
  chuva: 'M6 14a4 4 0 010-8a6 6 0 0111-1a4.5 4.5 0 01.5 9zM8 17l-2 4M13 17l-2 4M18 17l-2 4',
  raio: 'M6 13a4 4 0 010-8a6 6 0 0111-1a4.5 4.5 0 01.5 9M13 11l-5 7h5l-2 4',
  neve: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 5l3 3 3-3M9 19l3-3 3 3',
  busca: 'M10.5 4a6.5 6.5 0 100 13a6.5 6.5 0 000-13M16 16l5 5',
  sino: 'M18 8a6 6 0 00-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9M10 20a2 2 0 004 0',
  saber: 'M12 6c-2-1.5-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13c-3-.5-6 0-8 1.500zM12 6v13',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  pausa: 'M9 6v12M15 6v12', toca: 'M8 5.500l10 6.500-10 6.500z', fechar: 'M6 6l12 12M18 6L6 18', seta: 'M9 6l6 6-6 6', volta: 'M15 6l-6 6 6 6',
  som: 'M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11', mudo: 'M4 10v4h3l5 4V6L7 10zM16 10l4 4M20 10l-4 4',
  local: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5', camadas: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5', alvo: 'M12 5v14M5 12h14',
};
export function icone(k, n = 20) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); for (const [a, v] of Object.entries({ viewBox: '0 0 24 24', width: n, height: n, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(a, v); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', T[k]); s.appendChild(p); return s; }
export function logo(c,k='prisma') {
 const b=cleanBrand({color:c,logo:k}),v=BRAND_SYMBOLS[b.logo],ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');
 for(const [a,val] of Object.entries({viewBox:'0 0 32 32',class:'logo','aria-hidden':'true','data-brand-symbol':b.logo,'data-brand-color':b.color}))s.setAttribute(a,val);
 if(brandBackdrop(b.color)==='#e8eef5'){const bg=document.createElementNS(ns,'rect');for(const [a,val] of Object.entries({x:0,y:0,width:32,height:32,rx:5,fill:'#e8eef5'}))bg.setAttribute(a,val);s.appendChild(bg);}
 const p=document.createElementNS(ns,'path');p.setAttribute('d',v.d);
 if(v.stroke){p.setAttribute('fill','none');p.setAttribute('stroke',b.color);p.setAttribute('stroke-width',v.width);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');}
 else{p.setAttribute('fill',b.color);p.setAttribute('fill-rule','evenodd');}
 s.appendChild(p);return s;
}
