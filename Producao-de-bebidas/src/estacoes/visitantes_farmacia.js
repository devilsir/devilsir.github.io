import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { pessoa3D } from './pessoas_vinicola.js';
import { criarCaminhosArea,passoPessoa,dentroArea } from './caminhos_mercado.js';
import { criarSacolaNPC,descartarSacolaNPC,posicionarSacolaNPC } from './sacolas_npc.js';
import { clienteEmTransito,entrarCliente,registrarIdentidadeCliente,terminarCliente } from './roteiros_clientes.js';

const AREA=[19.98,29.05,-14.99,-6.15];
const PORTA=[24.50,-6.92];
const PISO_ENTRADA=[24.50,-8.43];
const CORREDOR=[19.55,-6.37];
const SAIDA=[19.48,-2.22];
const paisagens={
  avenida:[[5.62,9.76],[19.55,9.70],CORREDOR,PORTA],
  praca:[[25.39,9.35],[19.55,9.35],CORREDOR,PORTA],
  passeio:[SAIDA,CORREDOR,PORTA],
};
const exposicoes=[
  {nome:'Embalagens em exposição',alvo:[23.26,-10.56],olhar:1.52,gestos:['examinar','assentir','olharAoRedor']},
  {nome:'Galeria da esquerda',alvo:[23.19,-12.38],olhar:1.57,gestos:['examinar','mostrar','assentir']},
  {nome:'Galeria da direita',alvo:[25.83,-13.35],olhar:-1.91,gestos:['examinar','assentir','pensar']},
  {nome:'Câmara demonstrativa',alvo:[24.47,-13.34],olhar:0,gestos:['examinar','olharAoRedor','conferir']},
];
const fora=(a,b)=>Math.hypot(a.x-b[0],a.z-b[1]);
const perto=(a,b,r)=>(a.x-b.x)**2+(a.z-b.z)**2<r*r;

export function montarVisitantesFarmacia(pai,{s,farmacia,jogador=null,podeVisitar=null}={}){
  const raiz=grupo('Visitas públicas à galeria farmacêutica');
  pai.add(raiz);
  const pessoas=[];
  let dia=s.dia,tempo=0,chegada=2.2,rotas=null,assinatura='',revisarMapa=0;
  const posMundo=new THREE.Vector3();
  // Só as paredes e os móveis da farmácia entram na busca; as avenidas externas
  // têm pontos já reconhecíveis e não exigem grafo de visibilidade do campus todo.
  const livreFora={livre:()=>true,contido:()=>true};
  function mapa(){
    if(rotas&&tempo<revisarMapa)return rotas;
    revisarMapa=tempo+.36;
    const caixas=farmacia?.colisoes??[];
    const chave=caixas.map(a=>a.join(',')).join('|');
    if(chave!==assinatura||!rotas){
      assinatura=chave;rotas=criarCaminhosArea(caixas,([x,z])=>dentroArea(x,z,AREA,.04),.25);
    }
    return rotas;
  }
  function mudar(c,fase){
    c.fase=fase;c.inicio=tempo;c.npc.raiz.userData.faseFarmacia=fase;
    c.tentativa=0;c.bloqueado=null;
  }
  function rotaInterior(c,alvo){
    const m=mapa();
    const pos=c.npc.raiz.position;
    const destino=m.origemLivre(alvo);
    return m.buscar([pos.x,pos.z],destino);
  }
  function refazer(c){
    if(c.fase==='entrando')c.caminho=rotaInterior(c,PISO_ENTRADA);
    else if(c.fase==='percorrendo')c.caminho=rotaInterior(c,exposicoes[c.postos[c.parada]].alvo);
    else if(c.fase==='retornando')c.caminho=rotaInterior(c,PORTA);
    c.tentativa=tempo+.9;
  }
  function gerar(rota){
    const visita=rota.visita,seed=visita.lider.semente;
    const objeto=pessoa3D(visita.lider,'cliente'),corredor=rota.compras.at(-1)?.local==='mercado'?paisagens.avenida:
      rota.compras.at(-1)?.local==='praca'?paisagens.praca:paisagens.passeio;
    raiz.add(objeto.raiz);objeto.raiz.position.set(corredor[0][0],0,corredor[0][1]);
    objeto.raiz.userData.papel='visitante-farmacia';
    registrarIdentidadeCliente(objeto,rota);
    const a=seed%exposicoes.length,b=(a+1+seed%3)%exposicoes.length;
    const c={npc:objeto,rota,seed,parada:0,postos:[a,b],caminho:corredor.slice(1),ritmo:1.32+(seed%17)*.024,
      sacolas:rota.compras.map(g=>criarSacolaNPC(g.local,g))};
    mudar(c,'aproximando');pessoas.push(c);
  }
  function descartar(c){
    terminarCliente(s,c.rota,'farmacia');
    c.sacolas.forEach(descartarSacolaNPC);c.npc.dispose();
  }
  function limpar(){pessoas.forEach(descartar);pessoas.length=0;}
  function mudarParada(c){
    if(c.fase==='aproximando'){mudar(c,'entrando');refazer(c);}
    else if(c.fase==='entrando'){mudar(c,'percorrendo');refazer(c);}
    else if(c.fase==='percorrendo'){
      mudar(c,'observando');
      c.npc.raiz.userData.exposicaoVisitada=exposicoes[c.postos[c.parada]].nome;
    } else if(c.fase==='observando'){
      c.parada++;
      mudar(c,c.parada<c.postos.length?'percorrendo':'retornando');refazer(c);
    } else if(c.fase==='retornando'){
      mudar(c,'externo');c.caminho=[CORREDOR,SAIDA];
    }
  }
  function tick(anim,campusVisivel=true){
    if(!anim?.camera?.position||!(anim.dt>0))return;
    const dt=Math.min(.12,anim.dt), aberto=!s.fechamentoPendente&&(podeVisitar?.()??true);
    if(s.dia!==dia){dia=s.dia;limpar();chegada=tempo+2.4;}
    tempo+=dt;
    if(aberto&&pessoas.length<3&&tempo>=chegada){
      const aoVivo=clienteEmTransito(s,'farmacia');
      const rota=entrarCliente(s,'farmacia',aoVivo);
      if(rota)gerar(rota);
      chegada=tempo+(aoVivo?6:10)+(rota?.visita.lider.semente??3)%5;
    }
    const avatar=jogador?.(), ocupantes=pessoas.map(c=>c.npc.raiz.position);
    if(avatar?.y>-.18)ocupantes.push(avatar);
    for(let i=pessoas.length-1;i>=0;i--){
      const c=pessoas[i],o=c.npc.raiz,pos=o.position,mostra=campusVisivel&&posMundo.copy(pos).distanceToSquared(anim.camera.position)<36**2;
      o.visible=mostra;
      const t=tempo-c.inicio, dentro=c.fase==='entrando'||c.fase==='percorrendo'||c.fase==='retornando';
      const externa=c.fase==='aproximando'||c.fase==='externo';
      if(!aberto&&c.fase!=='retornando'&&c.fase!=='externo'){
        if(externa){mudar(c,'externo');c.caminho=[CORREDOR,SAIDA];}
        else{mudar(c,'retornando');refazer(c);}
      }
      if(dentro&&!c.caminho&&tempo>=c.tentativa)refazer(c);
      const x=pos.x,z=pos.z, ponto=c.caminho?.[0];
      if(ponto&&fora(pos,ponto)<.075){c.caminho.shift();c.bloqueado=null;}
      else if(ponto){
        if(passoPessoa(pos,ponto,dt*c.ritmo,ocupantes,dentro?mapa():livreFora))c.bloqueado=null;
        else if(tempo-(c.bloqueado??=tempo)>1.9&&dentro){c.bloqueado=tempo;refazer(c);}
      }
      if(c.fase==='externo'&&(!c.caminho?.length||t>24)||!c.caminho&&t>10||t>44){
        descartar(c);pessoas.splice(i,1);continue;
      }
      if(c.fase==='observando'?t>3.1+(c.seed%9)*.18:c.caminho&&c.caminho.length===0)mudarParada(c);
      const dx=pos.x-x,dz=pos.z-z,v=Math.hypot(dx,dz)/dt;
      const vitrine=c.fase==='observando'?exposicoes[c.postos[c.parada]]:null;
      const dir=v>.037?Math.atan2(-dx,-dz):vitrine?.olhar??o.rotation.y;
      const dif=dir-o.rotation.y;
      o.rotation.y+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-10*dt));
      if(!mostra)continue;
      const gesto=vitrine?.gestos[Math.floor((tempo+c.seed%5)*.66)%vitrine.gestos.length];
      c.npc.animar(anim,v,false,{gesto,olhar:vitrine?Math.sin(tempo*1.7+c.seed%6)*.18:0,
        maoOcupada:c.sacolas.length===2?'ambas':c.sacolas.length?'esquerda':undefined,cadencia:.92+(c.seed%11)*.016});
      c.sacolas.forEach((sacola,n)=>posicionarSacolaNPC(c.npc,sacola,anim,v,n===0?'esquerda':'direita'));
    }
  }
  return {raiz,tick,posicoes:()=>pessoas.map(c=>c.npc.raiz.position),dispose(){limpar();raiz.removeFromParent();}};
}
