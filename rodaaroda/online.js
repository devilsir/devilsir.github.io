// Sala online. Conversa com o servidor do anfitrião pelas mesmas rotas de antes (/api/lobby/…);
// as regras do jogo ficam em app.js e chegam aqui por "hooks".

const SERVER_KEY = 'rodaRodapersonagem.multiplayerServer.v1';

export const normalizeCode = (value) => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

export function normalizeServer(value) {
  let raw = String(value || '').trim();
  if (!raw) return '';
  if (!/^https?:\/\//i.test(raw)) raw = `${/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(raw) ? 'http' : 'https'}://${raw}`;
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol) || !url.hostname) return '';
    return (url.origin + url.pathname).replace(/\/+$/, '');
  } catch { return ''; }
}

// O servidor guarda só o nome; a versão do apresentador viaja colada nele ("Ana~ch0").
export const decodeName = (raw, fallback = 'Jogador') => String(raw || '').replace(/~ch\d{1,2}$/i, '').trim() || fallback;
const encodeName = (name, character = 0) => { const tail = `~ch${Math.min(2, Math.max(0, Number(character) || 0))}`; return decodeName(name).slice(0, 24 - tail.length) + tail; };

export function createOnline(hooks) {
  const net = {
    active: false, code: '', playerId: '', hostId: '', ready: false, started: false, revision: -1, lastEventId: 0,
    applying: false, starting: false, pending: 0, resync: false, hintPending: false, server: '', seen: new Set(), clockSkew: 0, offline: false,
  };
  const params = new URLSearchParams(location.search);
  const saved = (() => { try { return localStorage.getItem(SERVER_KEY); } catch { return ''; } })();
  const localOrigin = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.|10\.)/i.test(location.hostname) ? location.origin : '';
  net.server = normalizeServer(params.get('server')) || normalizeServer(saved) || localOrigin;

  async function api(path, body, { timeout = 10000 } = {}) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), timeout);
    try {
      const response = await fetch(net.server + path, body
        ? { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: abort.signal }
        : { cache: 'no-store', signal: abort.signal });
      const data = await response.json().catch((error) => { if (abort.signal.aborted) throw error; return null; });
      if (!data) throw new Error('Este endereço respondeu, mas não é uma sala do jogo.');
      if (!response.ok || data.ok === false) throw new Error(data.error || `O servidor respondeu com erro ${response.status}.`);
      return data;
    } catch (error) {
      if (abort.signal.aborted) throw new Error('O servidor demorou demais para responder.');
      if (error instanceof TypeError) throw new Error('Não foi possível falar com esse endereço. Confira se o servidor está ligado.');
      throw error;
    } finally { clearTimeout(timer); }
  }

  const noteClock = (data) => { if (Number(data?.serverNow)) net.clockSkew = Number(data.serverNow) - Date.now(); };
  const isMine = () => hooks.currentPlayerId() === net.playerId;
  const canAct = () => !net.active || (net.started && !net.applying && !net.pending && !net.resync && !net.hintPending && isMine());

  function setServer(value) {
    net.server = normalizeServer(value);
    try { net.server ? localStorage.setItem(SERVER_KEY, net.server) : localStorage.removeItem(SERVER_KEY); } catch {}
    return net.server;
  }

  async function connect(kind, { name, code, server }) {
    if (!setServer(server)) throw new Error('Informe o endereço da sala.');
    if (location.protocol === 'https:' && net.server.startsWith('http://')) throw new Error('Neste site o endereço precisa começar com https.');
    if (kind === 'join' && normalizeCode(code).length !== 5) throw new Error('O código da sala tem 5 letras ou números.');
    await api('/api/info');
    const data = await api(`/api/lobby/${kind}`, kind === 'create' ? { name } : { name, code: normalizeCode(code) });
    Object.assign(net, {
      active: true, code: data.lobby.code, playerId: data.playerId, hostId: data.lobby.hostId, revision: Number(data.lobby.revision) || 0,
      lastEventId: Number(data.lobby.latestEventId) || 0, ready: false, started: false, starting: false, pending: 0, resync: false, hintPending: false, offline: false,
    });
    net.seen.clear();
    noteClock(data);
    hooks.onLobby(data.lobby);
    loop(pollLobby, 350);
    loop(pollEvents, 120);
    return data.lobby;
  }

  // Cada consulta só agenda a próxima quando termina; sem resposta, espera cada vez mais.
  function loop(task, pace) {
    const room = net.code;
    let fails = 0;
    const run = async () => {
      if (!net.active || net.code !== room) return;
      try {
        await task();
        fails = 0;
        if (net.offline && task === pollLobby) { net.offline = false; hooks.onConnection(true); }
      } catch (error) {
        fails += 1;
        if (task === pollLobby && fails === 2) { net.offline = true; hooks.onConnection(false, error); }
      }
      setTimeout(run, Math.min(2500, pace * 2 ** Math.min(fails, 4)));
    };
    run();
  }

  async function updatePlayer(ready = net.ready) {
    const player = hooks.localPlayer();
    if (!net.active || !player) return null;
    const data = await api('/api/lobby/player', { code: net.code, playerId: net.playerId, outfit: { hat: 0, glasses: 0, bra: 0 }, name: encodeName(player.name, player.character), ready });
    net.revision = Number(data.lobby.revision) || net.revision;
    net.ready = Boolean(data.lobby.players.find((p) => p.id === net.playerId)?.ready);
    status(data.lobby);
    return data.lobby;
  }

  let queue = Promise.resolve();
  let sequence = 0;
  function push(reason) {
    if (!net.active || !net.started || net.applying || net.resync) return Promise.resolve(false);
    const payload = { code: net.code, playerId: net.playerId, sequence: ++sequence, snapshot: hooks.serialize(reason) };
    const same = () => net.active && net.code === payload.code && net.playerId === payload.playerId;
    net.pending += 1;
    hooks.sync();
    queue = queue.catch(() => {}).then(async () => {
      if (!same() || net.resync) return false;
      const data = await api('/api/lobby/snapshot', payload);
      if (!same()) return false;
      if (Number.isFinite(data.revision)) net.revision = Math.max(net.revision, data.revision);
      return true;
    }).catch((error) => {
      console.warn(`[sala] jogada "${reason}" sem confirmação:`, error);
      // Sem resposta não dá para saber se o servidor aceitou: nunca repetir às cegas, só reler o estado.
      if (same()) { net.resync = true; hooks.toast('Conferindo a jogada com o servidor…'); }
      return false;
    }).finally(() => {
      if (!same()) return;
      net.pending = Math.max(0, net.pending - 1);
      hooks.sync();
      if (!net.pending && net.resync) pollLobby().catch(() => {});
    });
    return queue;
  }

  function status(lobby) {
    net.hostId = lobby.hostId || net.hostId;
    if (!net.started) hooks.onLobby(lobby);
    hooks.onCountdown(lobby.status === 'countdown' ? Math.max(1, Math.ceil((Number(lobby.countdownEndsAt || 0) - Date.now() - net.clockSkew) / 1000)) : 0);
    if (lobby.status !== 'game') return true;
    if (!lobby.snapshot) {
      if (lobby.hostId === net.playerId && !net.starting && !net.started) {
        net.starting = true;
        Promise.resolve(hooks.onStart(lobby)).finally(() => { net.starting = false; });
      }
      return true;
    }
    if (!net.started || lobby.revision > net.revision || net.resync) return apply(lobby.snapshot);
    return true;
  }

  function apply(snapshot) {
    net.applying = true;
    let ok = false;
    try { ok = hooks.applySnapshot(snapshot) !== false; } finally { net.applying = false; }
    if (ok) { net.started = true; net.resync = false; }
    hooks.sync();
    hooks.afterApply(snapshot);
    return ok;
  }

  let polling = false;
  async function pollLobby() {
    if (!net.active || polling || net.pending) return;
    polling = true;
    try {
      const data = await api(`/api/lobby/state?${new URLSearchParams({ code: net.code, playerId: net.playerId, _: Date.now() })}`);
      noteClock(data);
      const { lobby } = data;
      // Uma consulta que saiu antes de uma jogada nossa pode chegar depois dela: descarta.
      if (!net.active || lobby.code !== net.code || net.pending || lobby.revision < net.revision) return;
      if ((lobby.revision !== net.revision || net.resync || lobby.status === 'countdown' || !net.started) && status(lobby) !== false) net.revision = Math.max(net.revision, lobby.revision);
    } finally { polling = false; }
  }

  async function pollEvents() {
    if (!net.active || !net.started) return;
    const data = await api(`/api/lobby/events?${new URLSearchParams({ code: net.code, playerId: net.playerId, after: net.lastEventId, _: Date.now() })}`);
    noteClock(data);
    for (const event of [...(data.events || [])].sort((a, b) => a.id - b.id)) {
      schedule(event, Number(data.serverNow) || Date.now());
      net.lastEventId = Math.max(net.lastEventId, Number(event.id) || 0);
    }
  }

  async function send(type, payload) {
    if (!net.active || !net.started) return null;
    try {
      const data = await api('/api/lobby/event', { code: net.code, playerId: net.playerId, type, payload });
      if (data.event) schedule(data.event, Number(data.serverNow) || Date.now());
      return data.event || null;
    } catch (error) { console.warn(`[sala] evento ${type}:`, error); return null; }
  }

  function schedule(event, serverNow) {
    const id = Number(event?.id) || 0;
    if (!id || net.seen.has(id)) return;
    net.seen.add(id);
    if (net.seen.size > 512) net.seen = new Set([...net.seen].slice(-256));
    const startsAt = Number(event.startsAt) || Number(event.createdAt) || serverNow;
    const delay = Math.min(2500, Math.max(0, startsAt - serverNow));
    const late = Math.max(0, serverNow - startsAt);
    const due = Date.now() + delay;
    setTimeout(() => { if (net.active && net.started) hooks.onEvent(event, late + Math.max(0, Date.now() - due)); }, delay);
  }

  function invite() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('server', net.server);
    url.searchParams.set('lobby', net.code);
    return url.toString();
  }

  return { net, connect, updatePlayer, push, send, canAct, isMine, invite, setServer, poll: () => pollLobby().catch(() => {}), invited: normalizeCode(params.get('lobby')) };
}
