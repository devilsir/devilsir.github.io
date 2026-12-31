// Native browser module. Dependencies use the pinned versions in the original lockfile.
const container = document.getElementById('root');
async function start() {
  try {
    const [{ default: React }, { createRoot }, { default: App }] = await Promise.all([
      import('react'), import('react-dom/client'), import('./App.js?v=20261231-lente'),
    ]);
    createRoot(container).render(React.createElement(App));
  } catch (error) {
    console.error('Falha ao carregar a Marcha dos Cátions 3D:', error);
    const screen = document.createElement('div');
    screen.className = 'marcha-boot';
    const status = document.createElement('p');
    status.setAttribute('role', 'alert');
    status.textContent = 'Não foi possível carregar o laboratório. Confira a conexão e tente novamente.';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Tentar novamente';
    retry.addEventListener('click', () => location.reload());
    screen.append(status, retry);
    container.replaceChildren(screen);
  }
}
start();
