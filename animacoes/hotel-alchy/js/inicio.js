/* Hotel Alchy — abertura: liga o motor, pinta as texturas e mostra a fachada. */
(function () {
  'use strict';
  const HA = window.HA, tela = document.getElementById('tela'), carga = document.getElementById('carga'), diz = (t, d) => { carga.querySelector('b').textContent = t; carga.querySelector('p').textContent = d; carga.classList.add('erro'); };
  const espera = () => new Promise(r => { let f = 0; const k = () => { if (!f) { f = 1; r(); } }; requestAnimationFrame(() => setTimeout(k, 0)); setTimeout(k, 120); });
  async function abre() {
    try { HA.motor = new HA.Motor(tela); } catch (e) { console.error(e); diz('Este navegador não abre o hotel', 'O jogo precisa de WebGL 2. Atualize o navegador ou ligue a aceleração por hardware.'); return; }
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); if (HA.S.placedItems) HA.perfis.salva(); carga.hidden = false; carga.classList.remove('some'); diz('A placa de vídeo pediu uma pausa', 'O hotel foi salvo. Recarregue a página para continuar.'); });
    await espera(); HA.motor.porTexturas(HA.pintarCamadas()); await espera(); HA.motor.porAtlas(HA.pintarAtlas()); await espera();
    HA.ui.monta(); HA.jogo.prepara(tela); HA.jogo.qualidade(HA.opcoes.qualidade); const p = HA.perfis.ativo(); if (p) HA.perfis.abre(p.id); HA.ui.telaTitulo(); await espera(); HA.jogo.comeca(); carga.classList.add('some'); setTimeout(() => { if (!carga.classList.contains('erro')) carga.hidden = true; }, 900); HA.pronto = true;
  }
  const guarda = () => { if (HA.S.placedItems && HA.jogo.modo !== 'titulo') HA.perfis.salva(); }; addEventListener('pagehide', guarda); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guarda(); });
  abre().catch(e => { console.error(e); diz('Algo deu errado na abertura', 'Recarregue a página. Se continuar, avise quem cuida do site.'); });
})();
