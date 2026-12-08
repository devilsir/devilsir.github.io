(() => {
  'use strict';

  const form = document.querySelector('#central-contact-form');
  if (!form) return;
  const fields = document.querySelector('#central-contact-fields');
  const status = document.querySelector('#contato-status');
  const button = document.querySelector('#contato-enviar');
  const name = document.querySelector('#contato-nome');
  const email = document.querySelector('#contato-email');
  const message = document.querySelector('#contato-mensagem');
  const link = document.querySelector('#contato-link');
  const image = document.querySelector('#contato-imagem');
  const video = document.querySelector('#contato-video');
  const endpoint = 'https://formoid.net/api/push';
  const recipient = 'PHd/kM/+m/VCWjeH2zW6LRt5acKNs/41eC6715V1F2REGMdQkslGzwvul1m7ux50pQnFK4qcRyWqgA1wCeOOzSwOfacWg7KSIndkud/49b6m1No2id3TUxWkvLAOo+AF';
  const fileTypes = new Map([
    [image, {extensions: /\.(jpe?g|png|webp|gif)$/i, types: /^(image\/(jpeg|png|webp|gif)|application\/octet-stream)?$/i, label: 'A imagem'}],
    [video, {extensions: /\.(mp4|webm|mov)$/i, types: /^(video\/(mp4|webm|quicktime)|application\/octet-stream)?$/i, label: 'O vídeo'}]
  ]);
  let sending = false;

  function show(text, kind = '') {
    status.dataset.kind = kind;
    status.textContent = text;
  }

  function checkFile(input) {
    const file = input.files[0];
    if (!file) return '';
    const rules = fileTypes.get(input);
    if (file.size > 1000000) return rules.label + ' ultrapassa 1 MB. Use o campo de link para enviar o arquivo maior.';
    if (!file.size || !rules.extensions.test(file.name) || !rules.types.test(file.type)) return rules.label + ' está vazia ou em um formato não aceito. Confira os formatos indicados.';
    return '';
  }

  function readAttachment(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Não consegui ler o anexo. Selecione o arquivo de novo.'));
      reader.onabort = reader.onerror;
      reader.readAsDataURL(file);
    });
  }

  async function send(data) {
    // Mesmo endpoint e estrutura JSON usados pelo formulário do SiMoEns.
    // Sem cabeçalho JSON personalizado, como no cliente original do Formoid.
    const response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      body: JSON.stringify({email: recipient, form: {title: 'Central de Projetos | Contato', data}}),
      signal: AbortSignal.timeout(20000)
    });
    if (response.status !== 200) throw new Error('Falha no envio');
    const result = await response.json();
    if (!result || result.error || !Object.hasOwn(result, 'response')) throw new Error('Resposta inválida');
  }

  for (const input of fileTypes.keys()) {
    input.addEventListener('change', () => {
      const error = checkFile(input);
      if (error) input.value = '';
      show(error, error ? 'error' : '');
    });
  }

  for (const input of [name, message, link]) {
    input.addEventListener('input', () => input.setCustomValidity(''));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    name.setCustomValidity(name.value.trim() ? '' : 'Digite seu nome.');
    message.setCustomValidity(message.value.trim() ? '' : 'Digite sua mensagem.');
    link.setCustomValidity(link.value && !/^https?:\/\//i.test(link.value.trim()) ? 'Use um link que comece com https:// ou http://.' : '');
    if (!form.reportValidity()) return;

    for (const input of fileTypes.keys()) {
      const error = checkFile(input);
      if (error) {
        show(error, 'error');
        return;
      }
    }

    if (!navigator.onLine) {
      show('Você está sem conexão. A mensagem continua no formulário; tente novamente quando voltar a ficar online.', 'error');
      return;
    }

    const content = message.value.trim();
    const body = link.value.trim() ? content + '\n\nLink do anexo: ' + link.value.trim() : content;
    const data = [['name', name.value.trim()], ['email', email.value.trim()], ['textarea', body]];
    const attachments = [...fileTypes.keys()].filter(input => input.files.length).map(input => [input.name, input.files[0]]);
    sending = true;
    fields.disabled = true;
    button.textContent = 'Enviando…';
    show('Enviando a mensagem…');

    try {
      const files = await Promise.all(attachments.map(async ([label, file]) => [label, await readAttachment(file)]));
      await send(data.concat(files));
      form.reset();
      show('Mensagem enviada. Obrigado pelo contato!', 'success');
    } catch {
      show('Não foi possível confirmar o envio. Seus dados continuam no formulário. Tente novamente.', 'error');
    } finally {
      sending = false;
      fields.disabled = false;
      button.textContent = 'Mande uma mensagem';
    }
  });

  fields.disabled = false;
})();

