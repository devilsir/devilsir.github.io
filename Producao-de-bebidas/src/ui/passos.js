// Liga o passo a passo à estação: descobre o próximo passo, mostra onde ele fica e, se pedido, executa.
import { proximoPasso } from './guia_rotas.js';
import { lerDireto } from '../sim/leitura_direta.js';

export function passoAtual(app) {
  const { etapa, estacaoMontada, lote } = app;
  if (!etapa || !estacaoMontada || !lote) return null;
  const decisaoFeita = !etapa.decisao || app.decisoes.some((d) => d.lotId === lote.id && d.etapaId === etapa.id && d.aceita);
  return proximoPasso(app, app.requisitos(), decisaoFeita);
}

/** Comandos sem modelo próprio: a aula ilumina o tanque em que eles atuam. */
const ATUA_EM = { recirc: 'tina', desaerador: 'agua', chiller: 'panela', remontagem: 'ferm', atesto: 'frio' };
const pecas = new WeakMap(); // máquina 3D → controles clicáveis dela
/** Objeto 3D onde o passo acontece. */
export function objetoDoPasso(app, passo) {
  const { estacao } = app;
  if (!passo || !estacao) return null;
  const maquina = estacao.maquinas.find((m) => m.id === passo.maquina);
  const marcada = maquina && passo.id && (maquina.pecas?.[passo.id] ?? maquina.obj?.userData.pecas?.[passo.id] ?? (maquina.pecas?.dosagem && maquina.controles().find((c) => c.id === passo.id)?.tipo === 'dosagem' ? maquina.pecas.dosagem : null));
  if (marcada?.visible) return marcada;
  if (maquina?.obj && passo.id) {
    let mapa = pecas.get(maquina.obj);
    if (!mapa) {
      mapa = new Map();
      maquina.obj.traverse((o) => { const i = o.userData.controle3D; if (i?.maquina === maquina.id) (mapa.get(i.controle) ?? mapa.set(i.controle, []).get(i.controle)).push(o); });
      pecas.set(maquina.obj, mapa);
    }
    // Hidrômetro e vazão ficam na bomba: destacar a tubulação inteira não mostra onde mexer.
    // Modelos com variantes guardam peças escondidas com o mesmo controle: vale a que está à vista.
    const lista = mapa.get(passo.id) ?? (maquina.tipo === 'linha' ? mapa.get('bomba') : null), peca = lista?.find((o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
    if (peca) return peca;
  }
  if (maquina?.obj && maquina.obj !== estacao.grupo) return maquina.obj;
  if (maquina && ATUA_EM[maquina.id]) return estacao.spec?.objsCelula?.[ATUA_EM[maquina.id]] ?? null;
  const ponto = estacao.pontos.find((p) => p.id === passo.ponto);
  const peca3d = typeof ponto?.obj === 'function' ? ponto.obj() : ponto?.obj; // função: a peça pode trocar com o modelo escolhido
  return peca3d ?? (ponto?.vasoId ? estacao.spec?.objsCelula?.[ponto.vasoId] : null) ?? null;
}

/** Faz o passo no lugar da pessoa. Devolve o que aconteceu ou null se não deu. */
export function executarPasso(app, passo) {
  if (passo.maquina && passo.id) {
    const c = app.estacao.maquinas.find((m) => m.id === passo.maquina)?.controles().find((x) => x.id === passo.id);
    if (!c || c.enabled === false) return null;
    if (c.tipo === 'dosagem') { if (passo.valor != null) c.mudar(passo.valor); c.acao(); }
    else if (c.tipo === 'botao') c.acao();
    else c.acao(passo.valor ?? !c.valor);
    return { feito: true };
  }
  if (passo.ponto) {
    const p = app.estacao.pontos.find((x) => x.id === passo.ponto), amostra = p && app.coletar(p);
    return amostra ? { amostra } : null;
  }
  if (passo.horas) { app.avancarTempo(passo.horas); return { feito: true }; }
  return null;
}

/** Mede sem operar a bancada: a leitura de um instrumento bem usado. */
export function medirDireto(app, amostra, ensaio) {
  const r = amostra && lerDireto(amostra, ensaio);
  return r ? app.registrarEnsaio(amostra, r, 'Leitura automática') : null;
}

/** Colhe (se preciso) e mede o que um requisito da etapa pede. */
export function medirRequisito(app, r) {
  const ponto = app.estacao.pontos.find((p) => p.id === (Array.isArray(r.ponto) ? r.ponto[0] : r.ponto));
  const amostra = ponto && app.coletar(ponto);
  return amostra ? medirDireto(app, amostra, r.ensaio) : null;
}
