import { h } from './dom.js';

export const CSS_VITRINE_PRACA=`
.jogo-setores.jogo-produtos-praca{grid-template-columns:repeat(auto-fit,minmax(min(165px,100%),1fr));gap:9px}
.jogo-produtos-praca .praca-produto{grid-template-rows:auto minmax(2.2em,auto) 1fr auto;gap:7px;min-width:0;padding:9px}
.jogo-produtos-praca .praca-miniatura{display:block;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:6px}
.jogo-produtos-praca .praca-miniatura svg,.jogo-produtos-praca .praca-miniatura img{display:block;width:100%;height:100%;object-fit:cover}
.jogo-produtos-praca .praca-produto strong{line-height:1.18;align-self:end}
.jogo-produtos-praca .praca-produto-dados{display:flex;flex-wrap:wrap;gap:3px 7px;align-items:baseline;font-variant-numeric:tabular-nums}
.jogo-produtos-praca .praca-produto-dados span{white-space:nowrap}
.jogo-produtos-praca .praca-produto-dados b{font-weight:750;color:var(--jogo-texto)}
.jogo-produtos-praca .praca-produto-preco{display:block;line-height:1.3;color:var(--jogo-aux);margin-top:2px}
.praca-categorias{margin:5px 0 10px}.praca-produto-comandos{display:grid;gap:4px;min-width:0}.jogo-produtos-praca .praca-produto-comandos>.bt{width:100%;white-space:normal}
.jogo-produtos-praca .praca-produto .jogo-acoes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:0}
.jogo-produtos-praca .praca-produto .bt{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:34px;min-width:0;white-space:nowrap;padding-inline:3px}
.jogo-icone-praca{display:inline-flex;vertical-align:-.22em;width:1.15em;height:1.15em;flex:0 0 auto}
.jogo-icone-praca svg{display:block;width:100%;height:100%}
@media(max-width:410px){.jogo-setores.jogo-produtos-praca{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}.jogo-produtos-praca .praca-produto{gap:5px}}
`;
const f=(d,cor,attrs='')=>`<path d="${d}" fill="${cor}" ${attrs}/>`;
const t=(d,cor,w=1.1,attrs='')=>`<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
const e=(cx,cy,rx,ry,cor,attrs='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${cor}" ${attrs}/>`;
const q=(x,y,w,h,cor,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}" ${attrs}/>`;
const g=(transform,...itens)=>`<g transform="${transform}">${itens.join('')}</g>`;

function pao(){
  return [
    f('M36 67 79 62 112 72 70 81Z','#a57958'),
    f('M38 67 79 61 111 69 70 77Z','#f0d1a0'),
    f('M34 59C40 41 60 29 82 32Q99 30 111 41L112 49Q100 63 69 72Q44 75 34 64Z','#92502f'),
    f('M34 57C44 39 62 31 82 31 99 30 108 35 111 42 108 49 100 54 90 57 72 63 54 70 42 66 37 65 34 62 34 57Z','#ce8b46'),
    f('M41 54Q55 38 78 35 91 33 102 38 84 38 70 46 55 53 50 60Z','#e8ad62'),
    t('M59 46q-8 6-10 12m23-17q-8 6-10 12m23-16q-8 6-10 12m23-13q-7 4-10 10','#7f462c',3.1),
    t('M59 45q-8 6-10 12m23-17q-8 6-10 12m23-16q-8 6-10 12m23-13q-7 4-10 10','#f3ca84',1.3),
    ...[[55,63],[47,64],[83,55],[103,46],[63,62],[91,49],[76,55],[82,40],[38,57]].map(([x,y],i)=>e(x,y,.7,.42,i%2?'#865136':'#f9d192')),
  ];
}
function iogurte(sabor){
  const cor=sabor==='morango'?['#9f4560','#e998aa']:sabor==='amora'?['#78466d','#c59abe']:['#90576d','#d9aeb4'];
  return [
    f('M52 39H92L86 65Q84 71 72 71 59 70 57 66Z','#ebd7c3'),
    f('M82 40H92L86 66Q84 69 81 70L77 71Z','#c5a2a0'),
    f('M55 49Q72 55 89 49L86 61Q70 66 57 60Z',cor[0]),
    t('M59 51Q72 55 86 52','#c88d9e',.85),
    e(72,38,22,7,'#965c72'),
    e(72,36,20,5.9,cor[1]),
    f('M83 34l10 2 7-1 1 3-11 3-5-2Z','#bd899e'),
    e(72,36,13,3.25,'#f4e4d0'),
    t('M65 36q6-3 12 0','#ae6d84',.9),
    g('rotate(-24 96 63)',q(93,52,2.3,17,'#8d7775','rx="1.1"'),e(94,70,4,6,'#bca9a2'),e(94,69,2.2,3.6,'#e4d2c3')),
    sabor==='amora'?frutos('amora',108,69,.90):sabor==='morango'?morangos(102,67):'',
  ];
}
function queijo(){
  return [
    f('M42 59Q47 42 73 42 93 42 101 51L101 62Q95 77 70 77 45 74 42 66Z','#bc7b35'),
    f('M43 56Q48 46 72 43 91 43 100 51L78 61 99 65Q87 72 72 72 50 69 43 62Z','#f2d590'),
    f('M78 61 100 51 100 60 96 67Z','#d1944e'),
    t('M47 58Q51 49 73 47M51 70Q64 75 79 72','#dca650',.9),
    ...[[60,53,2.7],[69,58,1.4],[80,53,2],[87,49,1.25],[55,61,1.3],[63,66,2.1],[81,66,1.5]].map(([x,y,r],i)=>e(x,y,r,r*.54,i%2?'#d39857':'#c79552')),
    f('M102 64 114 70 101 78 89 74Z','#f3d795'),
    f('M101 78 114 70v4l-13 8-12-4v-4Z','#c18140'),
  ];
}
function leite(kefir){
  const a=kefir?'#a97742':'#427875', b=kefir?'#d6a46b':'#87beba', vidro=kefir?'#eadac0':'#e8eddf',
    desenho=kefir?'M59 31Q56 36 55 42L55 66Q55 72 70 73 87 73 87 66V42Q85 36 81 31L79 24H61Z':'M61 38Q56 41 56 46L57 68Q58 73 71 74 84 74 85 69L86 46Q85 41 81 38L79 31H63Z';
  return [
    f(desenho,vidro,'stroke="#bcae96" stroke-width=".7"'),
    f(kefir?'M77 26q7 8 9 14l1 27q-2 4-7 5l-5 1 2-31Z':'M77 33q7 9 8 14l-1 22q-2 4-7 5l1-26Z',kefir?'#c6b397':'#bacdc0'),
    t(kefir?'M61 41v13M61 58v6':'M62 46v11m0 3v6','#fff8e5',1.45),
    q(kefir?60:62,kefir?22:29,kefir?20:18,7,a,'rx="1.2"'),
    e(71,kefir?22:29,kefir?10:9,2.3,b),
    f(kefir?'M55 48Q72 52 87 48v13q-15 4-32 0Z':'M56 53Q72 57 85 53v12q-14 6-28 0Z',a),
    ...(kefir?[[68,54,1.6],[74,55,1.8],[70.5,58,1.3],[76,57,1.1]].map(([x,y,r])=>e(x,y,r,r,b)):[f('M71 56q-1 4-3 5 0 4 3 4t3-4Z','#ddede5')]),
  ];
}
function conserva(chucrute){
  const a=chucrute?'#a8744b':'#817342',b=chucrute?'#cd985c':'#bfa65c',c=chucrute?'#b39764':'#5e7748';
  const miolo=chucrute?Array.from({length:18},(_,i)=>t(`M${51+(i*13)%33} ${43+(i*11)%19}q${4+i%4} -${2+i%3} ${5+i%6} ${i%2?3:-2}`,i%2?'#cab275':'#e2d49a',1.8)):
    [[58,51,36],[66,48,-25],[77,53,25],[82,47,-34],[88,58,12],[60,57,-17]].map(([x,y,r],i)=>g(`rotate(${r} ${x} ${y})`,e(x,y,4,10,i%2?'#9eb271':'#4c653d'),t(`M${x} ${y-6}v12`,i%2?'#6b8a4d':'#9aa76b',.8)));
  return [
    f('M49 39Q53 36 55 36H89Q93 36 94 40L95 66Q95 74 72 75 49 75 49 68Z','#b6be98','fill-opacity=".83" stroke="#7b8264" stroke-width=".8"'),
    f('M52 45Q73 42 91 45V67Q91 72 73 73 54 73 52 67Z',c),...miolo,
    f('M88 43Q94 43 94 48L95 67Q94 71 88 72Z','#adc2a0','opacity=".43"'),
    q(53,32,39,9,a,'rx="2"'),e(72.5,32,19.5,4,b),
    ...[56,61,66,71,76,81,86,90].map(x=>t(`M${x} 34v5`,'#f0d49e',.64,'opacity=".57"')),
    q(62,56,21,12,chucrute?'#eed49e':'#e3dcb5','rx="2" stroke="#7d754b" stroke-width=".64"'),
    t(chucrute?'M67 62q4-4 7 1m0-1q4-4 6 0':'M67 63q5-7 12-3-4 7-12 3',a,.9),
    t('M53 45v13m0 4v3','#f2f4d7',1.6,'opacity=".7"'),
  ];
}
const licores={
  licor_jabuticaba:['#653858','#a86c93','#e9c4d6','#493440','jabuticaba'],
  licor_amora:['#884353','#bc6179','#f0baca','#69364b','amora'],
  licor_acerola:['#ba653d','#df8b51','#f5c6a3','#8a4437','acerola'],
  licor_jambu:['#6f8949','#a6b666','#e1e5a6','#4d693d','jambu'],
};
function frutos(tipo,x,y,escala=1){
  const ramas=t('M-8 8Q-2 2 7-5M1 3q0-7 3-10','#5c7644',1.45);
  const folha=f('M0 3Q-9-9-12-5-11 2 0 3M3 0Q6-9 12-8 14-3 3 0','#748a4f');
  let frutos;
  if(tipo==='jambu')frutos=[e(-2,3,5.4,5.7,'#d3ad42'),e(6,-4,4.3,5,'#e7c558'),...[[6,-5],[9,-3],[3,-3],[-2,1],[1,4],[-5,5],[-1,6]].map(([a,b])=>e(a,b,.65,.83,'#f5dc79'))];
  else if(tipo==='acerola')frutos=[e(-5,3,6.9,5.6,'#c55239'),e(5,6,6.5,5.2,'#aa3c34'),e(0,1,5.1,5.3,'#d96b46'),e(-2.5,-.7,1.65,1,'#ee9b72'),t('M2-3q2 4 0 8','#a64531',.7)];
  else if(tipo==='jabuticaba')frutos=[...[[1,-1,6.3],[-5,5,5],[7,5,4.7]].flatMap(([a,b,r])=>[e(a,b,r,r,'#56344d'),e(a-1.4,b-1.4,r*.33,r*.22,'#b281a1')])];
  else frutos=[...[[-2,-4],[3,-3],[-4,0],[0,0],[5,0],[-3,4],[2,4],[-.4,7]].map(([a,b],i)=>e(a,b,2.9,2.65,i%2?'#783652':'#985871'))];
  return g(`translate(${x} ${y}) scale(${escala})`,ramas,folha,...frutos);
}
function licor(id){
  const [cor,realce,papel,sombra,fruta]=licores[id];
  return [
    f('M63 25H80V32Q80 36 87 42 91 46 91 54V68Q89 74 72 75 56 75 53 70V54Q53 47 57 43 64 36 64 31Z',cor,'stroke="'+sombra+'" stroke-width=".85"'),
    f('M77 26H80V32Q80 36 87 42 91 46 91 54V68Q89 74 71 75 82 70 82 67V49Q78 40 77 32Z',sombra,'opacity=".62"'),
    f('M66 29H70V36Q69 42 61 48L61 67 58 67V51Q59 46 64 41L66 35Z',realce,'opacity=".72"'),
    q(63,17,18,12,'#b38556','rx="2"'),e(72,17.5,9,2.3,'#d6ac76'),q(63,26,18,4,'#b39470'),
    f('M58 51Q72 53 86 51V66Q72 70 58 66Z',papel,'stroke="'+realce+'" stroke-width=".7"'),
    frutos(fruta,72,57,.43),
    t('M64 64q8 1 16 0',sombra,.72),
    frutos(fruta,106,67,.88),
  ];
}
function baguete(){
  return [
    f('M23 65 110 30 127 36 47 75Z','#d2b795'),
    f('M24 59Q23 55 32 51L102 27Q116 22 123 29L124 33Q123 40 110 44L45 68Q28 74 24 64Z','#9c552f'),
    f('M26 57Q30 52 39 49L101 27Q115 22 122 28Q124 32 118 36L46 63Q33 68 27 64Z','#dc984f'),
    t('M37 53 105 28','#f8c476',1.9),
    ...[0,1,2,3,4].flatMap(i=>[t(`M${43+i*14} ${48-i*4.5}q4 0 7 5`,'#8a5035',2.9),t(`M${43+i*14} ${47-i*4.5}q4 0 7 5`,'#f4cb82',1.25)]),
  ];
}
function integral(){
  const forma='M38 70V47Q34 40 41 34 52 26 66 34Q72 38 68 47V70Q52 76 38 70Z';
  return [
    g('translate(23 -7) rotate(12 53 54)',f(forma,'#865235'),f('M43 65V46Q39 40 44 37 54 32 65 38Q66 40 64 46V66Q54 69 43 65Z','#c39b65')),
    g('translate(7 1) rotate(-9 55 54)',f(forma,'#875133'),f('M42 67V46Q38 42 44 37 54 31 64 37 67 40 64 47V67Q53 72 42 67Z','#c39960'),
      ...[[47,45],[53,39],[59,49],[46,56],[54,54],[51,63],[58,44],[61,61],[45,64]].map(([x,y],i)=>e(x,y,1.4,.69,i%2?'#7e5c43':'#f1ce9f'))),
    ...[[96,70],[101,74],[111,71],[97,76]].map(([x,y],i)=>e(x,y,2.4,.85,i%2?'#8a623f':'#c29565')),
  ];
}
function queijoVar(curado){
  return curado?[...queijo(),t('M44 62q3 9 23 13m-16-5 12 3m8 1 13-2','#985c36',1.6),
    ...[[49,64],[55,69],[65,71],[77,69],[86,64]].map(([x,y])=>e(x,y,1,.61,'#a77342'))]:[
    q(41,64,61,10,'#a5805e','rx="5"'),e(71,64,34,10,'#c59d74'),
    f('M47 43h48v19q-4 8-24 8-20 0-24-8Z','#e6dbc1','stroke="#c2ac8a" stroke-width="1"'),
    e(71,43,24,8.5,'#fff2d4'),e(70,43,19,5.2,'#fff9e7'),
    ...[0,1,2,3,4,5,6,7,8].map(i=>t(`M${50+i*5.3} ${49+Math.sin(i*.39)*4}v9`,'#cab99a',.72)),
    f('M99 58q4-9 11-10-3 8-11 10m-1 3q8-5 16-3-4 8-16 3','#7c9251'),
  ];
}
function morangos(x,y){
  return g(`translate(${x} ${y})`,
    f('M-8-1q2-5 6-4 2 0 4 2 6-2 8 3 1 6-8 11-9-3-10-7Z','#c85462'),
    f('M-7-2l2-6 3 3 5-4-1 5 6 1-6 2-5-2Z','#6e8d4b'),
    ...[[-3,2],[2,2],[5,4],[-2,6],[2,7]].map(([a,b])=>e(a,b,.7,.86,'#fbc798')));
}
function sanduiche(picles){
  const a=picles?'#748146':'#eac364',b=picles?'#9cab57':'#f5d47c';
  return [
    f('M25 68 86 70 118 54 109 71 61 80Z','#cfba95'),f('M34 58 82 66 110 53 106 62 79 74 36 66Z','#9c6139'),
    f('M33 55 80 62 110 51 109 57 80 68 34 61Z','#e6b869'),
    f('M33 54Q41 48 54 56L66 57Q77 53 84 55L108 48 112 52 101 57 89 57 80 66 60 60 37 59Z',a),
    t('M37 55 58 55M65 58 86 57 103 52',b,2),
    ...(picles?[[47,56],[65,59],[81,60],[95,54]].map(([x,y])=>e(x,y,4,1.7,'#b0ba76','stroke="#5f783d" stroke-width=".7"')):[f('M51 55 57 63 68 58 76 61 89 54 101 56 105 51 84 53 68 52Z','#f5ca6c')]),
    f(picles?'M33 48 62 31 108 44 109 49 79 58 33 52Z':'M33 49Q36 43 50 40L94 34Q109 34 110 44L108 49 80 57 34 53Z',picles?'#ac794e':'#e1a458'),
    t(picles?'M39 48 63 35 104 45M55 42l41 7':'M43 46 57 41m4 8 11-9m3 7 11-8m3 6 9-7',picles?'#d0a677':'#fae2a4',2.1),
  ];
}
function refrigerante(guarana){
  const corpo=guarana?'#bc6440':'#86a650',claro=guarana?'#e8a35c':'#cae088',escuro=guarana?'#913b32':'#4b763f';
  return [
    ...(guarana?[
      f('M56 29q2-4 4-5v-6h15v6q3 5 9 10l3 6v30q0 5-19 5-19 0-19-5V43q0-6 7-14Z',corpo),
      q(59,17,17,6,escuro,'rx="1.4"'),e(67.5,17,8.5,2.1,claro),
      f('M50 46Q71 48 86 44v19q-20 8-36 0Z',escuro),t('M53 51q14 5 29 0',claro,1.35),
      t('M55 38v7m0 18v5',claro,2),
      frutos('acerola',103,66,1),e(104,65,2.4,2.3,'#392e2c'),e(105,64,1.1,.85,'#f8ead5')
    ]:[
      f('M52 29H87v37q-3 7-17 7-15 0-18-7Z',corpo),
      e(69.5,29,17.5,4.8,'#bfc7af'),e(69.5,29,12.4,3.35,'#e2e8d7'),e(69,28.6,4,1.1,'#8a9a85'),
      f('M52 43q19 7 35 0v14q-19 9-35 0Z',escuro),t('M56 35v11m0 10v9',claro,1.5),
      e(70,50,6.7,4.9,claro),t('M65 47l9 6m-3-7-3 8',escuro,.8),
      e(104,64,11,6.5,'#628d3e'),e(105,64,8,4.75,'#c2d973'),
      t('M98 62l13 4m-5-6-2 8m-5-4 12-2','#e7edb3',.8),
    ]),
  ];
}
const cards={
  pao:['#f2e0bc','#e0c89f',pao],iogurte:['#f5ded8','#ddbbb9',iogurte],
  leite_fermentado:['#dbebe3','#b9d5c7',()=>leite(false)],kefir:['#f0e2cd','#dac3a0',()=>leite(true)],
  queijo:['#f3e5bd','#e2cd95',queijo],picles:['#e4e9c9','#c1d0a2',()=>conserva(false)],
  chucrute:['#f0e5ca','#dbca9d',()=>conserva(true)],licor_jabuticaba:['#ebdce8','#d7bbd2',()=>licor('licor_jabuticaba')],
  licor_amora:['#f3dfe2','#e2bac7',()=>licor('licor_amora')],licor_acerola:['#f5e2d4','#e9c4ae',()=>licor('licor_acerola')],
  licor_jambu:['#ecedcb','#d1d9a1',()=>licor('licor_jambu')],
  baguete:['#f2dfc1','#e7c895',baguete],pao_integral:['#eddfcc','#d5bd9c',integral],
  queijo_fresco:['#edead7','#d7cfb0',()=>queijoVar(false)],queijo_curado:['#f4e4c0','#e3c58c',()=>queijoVar(true)],
  iogurte_morango:['#f3dee3','#dfb4c0',()=>iogurte('morango')],iogurte_amora:['#ebdef0','#d1b5db',()=>iogurte('amora')],
  sanduiche_queijo:['#f1e2c6','#efcf99',()=>sanduiche(false)],sanduiche_picles:['#eae9ce','#cdd2a3',()=>sanduiche(true)],
  refri_limao:['#e4edcc','#c5d6a2',()=>refrigerante(false)],refri_guarana:['#f3dfcc','#e4be9f',()=>refrigerante(true)],
};
const svg=(grafico,viewBox='0 0 144 81')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true" focusable="false">${grafico}</svg>`;
const cache=new Map();
export function miniaturaProdutoPraca(id){
  if(!Object.hasOwn(cards,id))return null;
  if(!cache.has(id)){
    const [claro,escuro,arte]=cards[id];
    const elementos=[
      q(0,0,144,81,claro),e(71,45,44,34,escuro),t('M0 66Q72 60 144 66','#a38d70',.65,'opacity=".26"'),
      e(73,73,39,5.8,'#746658','opacity=".17"'),
      ...arte(),
    ];
    cache.set(id,svg(elementos.join('')));
  }
  // A arte da Praça é própria; o observador 3D dos atalhos não deve substituir este SVG.
  return h('span',{class:'praca-miniatura','data-arte-produto-praca':id,'aria-hidden':'true',html:cache.get(id)});
}
const icones={
  repor:'M3 8h14v9H3zM3 12h14M10 2v7m-3-3 3 3 3-3',
  fornecedor:'M2 5h11v10H2zM13 8h3l2 3v4h-5m-9 0v1a2 2 0 0 0 4 0v-1m5 0v1a2 2 0 0 0 4 0v-1',
  vender:'M4 8h12l2 9H2zM7 8V6a3 3 0 0 1 6 0v2m-6 5 2 2 4-4',
  visitar:'M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zm0 0 7 3.5 7-3.5M10 10v7',
  voltar:'M9 4 3 10l6 6m-6-6h14',
  ampliar:'M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5m8-6v6m-3-3h6',
  decorar:'m10 2 1.8 5.6L17 9l-5.2 1.7L10 16l-1.8-5.3L3 9l5.2-1.4zM16 14v4m-2-2h4',
};
export function iconeAcaoPraca(tipo){
  const d=Object.hasOwn(icones,tipo)?icones[tipo]:null;
  return d?h('span',{class:'jogo-icone-praca','aria-hidden':'true',html:svg(t(d,'currentColor',1.55),'0 0 20 20')}):null;
}
