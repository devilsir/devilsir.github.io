import * as THREE from '../../vendor/three.module.js';
import { caixa, grupo } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { criarCaminhosArea, passoPessoa, dentroArea } from './caminhos_mercado.js';
import { atividadeFuncionarioNovo } from '../sim/equipe_setores_novos.js';
import { AREA_ESTUFA,ENTRADA_ESTUFA } from './estufa_cultivo.js';
import { AREA_CONCURSO,ENTRADA_CONCURSO } from './pavilhao_concurso.js';
import { PRODUTOS_FERMENTADOS } from '../sim/fermentados.js';

const setores = {
  estufa:{area:AREA_ESTUFA,centro:[-12.63,-9.55],repouso:[ENTRADA_ESTUFA[0]-.80,ENTRADA_ESTUFA[1]]},
  pavilhao:{area:AREA_CONCURSO,centro:[1.87,20.02],repouso:[ENTRADA_CONCURSO[0]-.55,ENTRADA_CONCURSO[1]+.91]},
  fabrica:{area:[-28.91,-19.55,16.19,28.64],centro:[-24.2,22.4],repouso:[-24.2,17.65]},
  farmacia:{area:[20.17,28.79,-20.72,-8.02],centro:[24.5,-11.40],repouso:[24.5,-8.94]},
};
const passos = {
  monitorarEstufa:['examinar','regularValvula','conferir','assentir'], colherEstufa:['pegar','erguerCaixa','guardarCaixa'],
  prepararPavilhao:['alinharFrasco','guardarCaixa','conferir','mostrar'], receberPavilhao:['acenar','mostrar','assentir','agradecer'],
  padaria:['checarPainel','operar','conferir'], laticinios:['ajustarPainel','conferir','examinar'],
  vegetais:['lavar','guardarCaixa','lerRotulo'], macerador:['regularValvula','examinar','conferir'],
  estoque:['lerRotulo','conferir','assentir'], galeria:['mostrar','olharAoRedor','conferir'],
  qualidade:['conferir','assentir','mostrar'],
  demonstracao:['checarPainel','examinar','conferir'],
};
const pegarFicha = new Set(['conferir','lerRotulo']);

function prancheta() {
  const p = grupo('Prancheta de registros');
  const colocar = (w,h,d,x,y,z,k,cor) => {
    const m = caixa(w,h,d,k,cor); m.position.set(x,y,z); p.add(m);
    m.castShadow = false; m.userData.ignorarRaio = true;
  };
  colocar(.19,.25,.023,0,-.075,0,'madeira',0x8b6047);
  colocar(.155,.198,.010,0,-.063,-.014,'papel',0xf0e6c7);
  colocar(.072,.025,.025,0,.037,-.021,'inoxEscuro',0x647469);
  for (let i=0;i<4;i++) colocar(.10-i%2*.024,.007,.005,-.013,-.011-i*.034,-.020,'pintura',0x9c9b83);
  p.rotation.x = -.3;
  return p;
}

export function montarEquipesSetoresNovos(pai,{s,fabrica,farmacia,estufa,pavilhao,jogador}) {
  const raiz = grupo('Equipes da fábrica, estufa, pavilhão e galeria');
  pai.add(raiz);
  const caminhos = {}, equipes = Object.fromEntries(Object.keys(setores).map(id=>[id,[]]));
  const cenarios = {fabrica,farmacia,estufa,pavilhao};
  const mao = new THREE.Vector3();
  const remover = o => { o.ficha.traverse(g=>g.geometry?.dispose()); o.npc.dispose(); };

  function rotaDoSetor(id) {
    const area = setores[id].area;
    const colisoes = (cenarios[id]?.colisoes ?? []).filter(([a,b,c,d])=>a<area[1]+.1&&b>area[0]-.1&&c<area[3]+.1&&d>area[2]-.1);
    const chave = JSON.stringify(colisoes);
    if (caminhos[id]?.chave!==chave) caminhos[id] = {chave,rota:criarCaminhosArea(colisoes,([x,z])=>dentroArea(x,z,area),.25)};
    return caminhos[id].rota;
  }
  const aleatorio = (n,a) => ((Math.imul(n+37+a,2654435761)>>>0)%997)/997;
  function repousoDoFuncionario(id,i,atividade) {
    if (id==='fabrica') {
      const maquina=PRODUTOS_FERMENTADOS[atividade?.produto]?.maquina;
      const pos=fabrica?.postos?.[maquina];
      if (pos) return [-24.2+((i%3)-1)*.52,pos[2]+((i%4)-1.5)*.51];
    }
    const [x,z] = setores[id].repouso;
    if(id==='estufa')return [x-(i>=3?.84:0),z+((i%3)-1)*.62];
    return [x+((i%3)-1)*.65,z+(i>=3 ? .84 : 0)];
  }
  function sincronizar() {
    for (const id of Object.keys(setores)) {
      const empregados = cenarios[id] ? s.funcionarios?.[id] ?? [] : [];
      const rota = rotaDoSetor(id);
      const antigos = new Map(equipes[id].map(o=>[`${o.p.semente}:${o.p.nome}`,o]));
      equipes[id] = empregados.map((p,i)=>{
        const chave = `${p.semente}:${p.nome}`;
        const antigo = antigos.get(chave);
        if (antigo) {
          antigos.delete(chave);
          antigo.p = p;
          antigo.i = i;
          return antigo;
        }
        const npc = pessoa3D(p,id);
        const ficha = prancheta();
        ficha.visible = false;
        npc.raiz.add(ficha);
        const [x,z] = rota.origemLivre(repousoDoFuncionario(id,i,atividadeFuncionarioNovo(s,id,p)));
        npc.raiz.position.set(x,0,z);
        npc.raiz.userData.funcao = ({estufa:'Equipe da estufa',pavilhao:'Equipe de apoio aos concursos',farmacia:'Equipe da galeria farmacêutica',fabrica:'Equipe da fábrica'})[id];
        raiz.add(npc.raiz);
        return {npc,p,ficha,i,semente:aleatorio(p.semente,14),trajeto:[]};
      });
      antigos.forEach(remover);
    }
  }

  function definirPosto(id,o,atividade,ocupados) {
    const {acao,produto} = atividade;
    let {i} = o;
    if (id === 'fabrica') {
      const maq = PRODUTOS_FERMENTADOS[produto]?.maquina;
      const pos = fabrica?.postos?.[maq];
      if (!pos) return null;
      i = ocupados.get(maq) ?? 0;
      ocupados.set(maq,i+1);
      const lado = maq === 'padaria' || maq === 'vegetais' ? 1 : -1;
      return {destino:[pos[0],pos[2]+[0,-.66,.66,-1.28,1.28][i%5]],direcao:lado*Math.PI/2,rotina:maq};
    }
    if(id==='estufa') {
      if(!['monitorarEstufa','colherEstufa'].includes(acao))return null;
      const n=ocupados.get(id)??0;ocupados.set(id,n+1);
      const lado=s.cicloEstufa?.sistema==='aeroponia'?-1:s.cicloEstufa?.sistema==='hidroponia'?1:i%2?1:-1;
      if(acao==='monitorarEstufa'&&i%3===2) {
        const [x,,z]=estufa.postos.nutrientes;
        return {destino:[x+.24,z+n*.26],direcao:Math.PI/2,rotina:acao};
      }
      return {destino:[-12.15-Math.min(n,2)*.65,-9.55+lado*.94],direcao:lado===1?Math.PI:0,rotina:acao};
    }
    if(id==='pavilhao') {
      if(!['prepararPavilhao','receberPavilhao'].includes(acao))return null;
      const n=ocupados.get(acao)??0;ocupados.set(acao,n+1);
      const destino=acao==='receberPavilhao'?[2.94,16.27+n*.50]:[i%2?4.03:-.29,18.98+n*.19];
      return {destino,direcao:acao==='receberPavilhao'?0:Math.PI,rotina:acao};
    }
    if (!['inventariarFarmacia','organizarExposicao','acompanharCaso','prepararConferencia'].includes(acao)) return null;
    const rotina = acao==='inventariarFarmacia' ? 'estoque' : acao==='prepararConferencia' ? 'qualidade' : acao==='acompanharCaso' ? 'demonstracao' : 'galeria';
    const n = ocupados.get(rotina)??0;
    ocupados.set(rotina,n+1);
    if (rotina === 'estoque') return n%2===1 ?
      {destino:[21.74,-9.53+(n>2?.61:0)],direcao:Math.PI/2,rotina} :
      {destino:[26.01,-9.81-(n>1?.68:0)],direcao:-Math.PI/2,rotina};
    if (rotina === 'demonstracao') return n%2===0
      ? {destino:[22.50,-12.26],direcao:Math.PI/2,rotina}
      : {destino:[22.50,-13.90],direcao:Math.PI/2,rotina};
    if (rotina === 'qualidade') return {destino:[n%2===0?25.92:23.08,-16.79-(n>=2?.71:0)],direcao:(n%2===0?-1:1)*Math.PI/2,rotina};
    return n%2===0 ? {destino:[22.78,-12.22-(n>1?.66:0)],direcao:Math.PI/2,rotina} :
      {destino:[26.24,-12.22-(n>2?.66:0)],direcao:-Math.PI/2,rotina};
  }

  function tick(anim) {
    const {t,dt,camera} = anim;
    if (!camera) return;
    const expl = jogador?.();
    for (const [id,funcionarios] of Object.entries(equipes)) {
      if (!funcionarios.length) continue;
      const rotas = rotaDoSetor(id), ocupados = new Map();
      const ocupantes = funcionarios.map(o=>o.npc.raiz.position);
      if (expl) ocupantes.push(expl);
      for (const o of funcionarios) {
        const {npc,p,i,ficha,semente} = o;
        const atividade = atividadeFuncionarioNovo(s,id,p);
        const ativo = atividade.fase==='ida' || atividade.fase==='trabalho' || atividade.fase==='posto';
        const tarefa = ativo ? definirPosto(id,o,atividade,ocupados) : null;
        const destino = tarefa?.destino ?? repousoDoFuncionario(id,i,atividade);
        const pos = npc.raiz.position;
        const chave = destino.join(',');
        if (chave!==o.destino || rotas!==o.rotas || !o.trajeto && t>(o.procurarDeNovo??0)) {
          o.destino = chave; o.rotas = rotas; o.procurarDeNovo = t+1.25;
          const livre = rotas.origemLivre(destino);
          o.trajeto = rotas.buscar([pos.x,pos.z],livre);
        }
        let alvo = o.trajeto?.[0];
        if (alvo && Math.hypot(alvo[0]-pos.x,alvo[1]-pos.z)<.047) { o.trajeto.shift(); alvo = o.trajeto[0]; }
        const ax = pos.x, az = pos.z;
        if (alvo) {
          const treino = THREE.MathUtils.clamp(Number(p.treino)||0,0,4);
          passoPessoa(pos,alvo,dt*(1.31+semente*.48+(ativo?.21:0))*(1+.22*treino),ocupantes,rotas);
          if (Math.hypot(pos.x-ax,pos.z-az)>.002) o.bloqueadoDesde = null;
          else if (t-(o.bloqueadoDesde??=t)>1.1) { o.bloqueadoDesde = null; o.trajeto = null; }
        }
        const dx = pos.x-ax, dz = pos.z-az;
        const velocidade = dt ? Math.hypot(dx,dz)/dt : 0;
        const chegou = !!tarefa && !!o.trajeto && !o.trajeto.length && Math.hypot(destino[0]-pos.x,destino[1]-pos.z)<.25;
        const dir = velocidade>.035 ? Math.atan2(-dx,-dz) : chegou ? tarefa.direcao : Math.sin(t*.62+i*.7)*.33;
        const delta = dir-npc.raiz.rotation.y;
        npc.raiz.rotation.y += Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-13*dt));
        const executando = chegou && atividade.fase==='trabalho';
        if (executando) npc.raiz.userData.atividade = tarefa.rotina;
        else delete npc.raiz.userData.atividade;
        const visivel=(camera.position.x-pos.x)**2+(camera.position.z-pos.z)**2<31**2;
        npc.raiz.visible=visivel;
        if(!visivel)continue;
        const tPose = t*(.88+semente*.27)+i*.72+semente*4;
        const ciclo = tPose/1.37;
        const lista = executando ? passos[tarefa.rotina] : ['olharAoRedor','conferir','assentir'];
        const gesto = velocidade<.06 && (executando || tPose%7.1<1.1) ? lista[(Math.floor(ciclo)+i)%lista.length] : false;
        // O vestuário muda ao cruzar a soleira da ala; galeria e almoxarifado público ficam sem propés.
        const areaTecnica=id==='farmacia' && pos.z < -15.21;
        const pulso = npc.animar({...anim,t:tPose},velocidade,gesto,{maneira:semente,versao:i%2,postura:semente,
          cadencia:.90+semente*.21,acaoProgresso:ciclo%1,areaTecnica});
        ficha.visible = !!pulso && pegarFicha.has(gesto);
        if (ficha.visible) ficha.position.copy(npc.raiz.worldToLocal(pulso.getWorldPosition(mao)));
      }
    }
  }
  sincronizar();
  return {raiz,sincronizar,tick,posicoes(id){return (equipes[id]??[]).map(o=>o.npc.raiz.position);},dispose(){ for (const fs of Object.values(equipes)) fs.forEach(remover); raiz.removeFromParent(); }};
}
