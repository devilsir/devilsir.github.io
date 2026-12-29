// Inicialização.
(function(){
  const C = window.ChemCore;
  function boot() {
    const root = document.getElementById('app');
    try {
      const save = new C.SaveSystem(), audio = new C.AudioSystem(save), input = new C.InputSystem(save), app = new C.AppUI(root, save, audio, input);
      window.ChemCoreApp = app;
      const start = () => app.title();
      // Espera a fonte para o canvas não desenhar o primeiro quadro com outra letra.
      Promise.race([document.fonts?.load('400 16px "DM Sans"') || Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(start, start);
      document.addEventListener('visibilitychange', () => { if (document.hidden) app.pause(); });
      window.addEventListener('blur', () => { if (app.game && !document.querySelector('.terminal')) app.pause(); });
    } catch (error) {
      console.error(error);
      root.innerHTML = '<section class="screen"><div class="page narrow"><h1>O jogo não abriu</h1><p class="lead">Recarregue a página. Se continuar assim, abra em um navegador atualizado.</p></div></section>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
