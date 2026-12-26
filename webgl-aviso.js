/*
 * webgl-aviso.js — Central de Projetos
 *
 * Mostra um aviso quando o navegador não consegue ativar o WebGL (gráficos 3D).
 * Sem isso, os projetos em 3D ficam parados na tela de carregamento ou com o
 * menu sem resposta, sem explicar o motivo.
 *
 * Uso: <script src="/webgl-aviso.js" data-projeto="Nome do projeto" defer></script>
 * Quando o WebGL funciona, o script não altera nada na página.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var projeto = (script && script.getAttribute('data-projeto')) || 'Este projeto';

  function temWebGL() {
    try {
      var canvas = document.createElement('canvas');
      var gl = canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      if (!gl) return false;
      var perda = gl.getExtension && gl.getExtension('WEBGL_lose_context');
      if (perda) perda.loseContext();
      return true;
    } catch (erro) {
      return false;
    }
  }

  function mostrarAviso() {
    if (document.getElementById('webgl-aviso')) return;

    var estilo = document.createElement('style');
    estilo.textContent =
      '#webgl-aviso{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;' +
      'padding:24px;background:rgba(5,5,8,.82);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;}' +
      '#webgl-aviso .webgl-aviso-card{max-width:480px;padding:28px 30px;border-radius:16px;background:#141218;' +
      'border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 60px rgba(0,0,0,.55);color:#f3efe6;line-height:1.55;}' +
      '#webgl-aviso h2{margin:0 0 12px;font-size:1.3rem;line-height:1.3;color:#fff;}' +
      '#webgl-aviso p{margin:0 0 12px;font-size:1rem;color:#ddd6c8;}' +
      '#webgl-aviso a{display:inline-block;margin-top:8px;padding:10px 16px;border-radius:10px;background:#e9d8a6;' +
      'color:#151515;font-weight:600;text-decoration:none;}' +
      '#webgl-aviso a:focus-visible{outline:3px solid #fff;outline-offset:3px;}';
    document.head.appendChild(estilo);

    var aviso = document.createElement('div');
    aviso.id = 'webgl-aviso';
    aviso.setAttribute('role', 'alertdialog');
    aviso.setAttribute('aria-modal', 'true');
    aviso.setAttribute('aria-labelledby', 'webgl-aviso-titulo');
    aviso.setAttribute('aria-describedby', 'webgl-aviso-texto');
    aviso.setAttribute('lang', 'pt-BR');

    var card = document.createElement('div');
    card.className = 'webgl-aviso-card';

    var titulo = document.createElement('h2');
    titulo.id = 'webgl-aviso-titulo';
    titulo.textContent = projeto + ' precisa de gráficos 3D';

    var texto = document.createElement('p');
    texto.id = 'webgl-aviso-texto';
    texto.textContent = 'Este navegador não conseguiu ativar o WebGL, que desenha as cenas em 3D. ' +
      'Tente abrir em outro navegador atualizado, como Chrome, Edge ou Firefox, ou ative a ' +
      'aceleração por hardware nas configurações do navegador.';

    var link = document.createElement('a');
    link.href = '/';
    link.textContent = 'Voltar para a Central de Projetos';

    card.appendChild(titulo);
    card.appendChild(texto);
    card.appendChild(link);
    aviso.appendChild(card);
    document.body.appendChild(aviso);
    link.focus();
  }

  if (temWebGL()) return;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mostrarAviso);
  } else {
    mostrarAviso();
  }
})();
