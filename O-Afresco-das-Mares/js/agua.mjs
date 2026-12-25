import {icone} from './icones.mjs'
import {numero} from './modelo.mjs'

// A régua corre como o gráfico: úmido à esquerda, seco à direita. O trecho
// claro começa no limite de saturação e muda de tamanho conforme o sal.
export const posicao=v=>(20-v)/20
export function regua(volume,limite=10,marcos=[20,10,5,0],rotulo='Água por amostra'){
  return `<div class="regua" style="--agua:${posicao(volume)};--limite:${posicao(Math.min(20,limite))}">
  <div class="topoRegua"><label for="volume">${rotulo}</label><strong id="valor">${numero(volume,1)} mL</strong><span id="faseRegua"></span></div>
  <div class="canal"><i class="molhado"></i><i class="salino"></i><i class="fronteira"></i>
  <input type="range" id="volume" min="0" max="20" step="0.1" value="${volume}" dir="rtl"></div>
  <div class="marcos" aria-label="Ir direto ao volume">${marcos.map(v=>`<button type="button" data-a="ml${v}" style="--em:${posicao(v)}">${v===20?icone('drop'):v===0?icone('sun'):''}${String(v).replace('.',',')} mL</button>`).join('')}</div></div>`
}
export function moverRegua(raiz,volume,limite=10){
  const r=raiz.querySelector('.regua'),i=r.querySelector('input')
  r.style.setProperty('--agua',posicao(volume))
  if(i.value!==String(volume))i.value=String(volume)
  const texto=numero(volume,1)+' mL'
  r.querySelector('#valor').textContent=texto
  i.setAttribute('aria-valuetext',texto)
  r.querySelector('#faseRegua').textContent=volume===0?'só cristal':volume>limite?'todo o sal dissolvido':volume===limite?'no limite':'solução e cristais'
  for(const b of r.querySelectorAll('.marcos button'))b.setAttribute('aria-pressed',Number(b.dataset.a.slice(2))===volume)
}