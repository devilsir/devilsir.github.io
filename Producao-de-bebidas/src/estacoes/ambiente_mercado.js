import * as THREE from '../../vendor/three.module.js';
import { cilindro,grupo,visorTexto } from '../render/kit.js';
import { FUNDOS_MERCADO,PRATELEIRAS_AMPLIACAO } from '../sim/layout_mercado.js';

const bronze = 0xac8c64, verde = 0x234a40, ferro = 0x32413f, creme = 0xf4e9d2, pedra = 0xbea184;
const corMadeira = 0x856045, carvalho = 0xb9956c;

export function quadro(pai,{ add,bloco },x,y,z,angulo,w,h,entardecer=false) {
  const moldura = add(pai,grupo('Paisagem da vinícola'),x,y,z);
  moldura.rotation.y = angulo;
  bloco(moldura,w,h,.059,0,0,0,'madeiraClara',carvalho);
  for (const lado of [-1,1]) {
    bloco(moldura,w,.026,.022,0,lado*(h/2-.025),.038,'latao',bronze);
    bloco(moldura,.026,h-.054,.022,lado*(w/2-.025),0,.038,'latao',bronze);
  }
  const tela = document.createElement('canvas');
  tela.width = 384; tela.height = 224;
  const ctx = tela.getContext('2d');
  const poligono = (cor,pontos) => {
    ctx.fillStyle = cor;
    ctx.beginPath();
    pontos.forEach(([x,y],i) => i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y));
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = entardecer ? '#d69d7a' : '#c8d7c0';
  ctx.fillRect(0,0,384,224);
  ctx.fillStyle = '#f6df9e';
  ctx.beginPath(); ctx.arc(entardecer ? 281 : 106,59,24,0,2*Math.PI); ctx.fill();
  poligono('#a8ad88',[[0,116],[76,78],[149,96],[212,77],[325,99],[384,70],[384,224],[0,224]]);
  poligono('#6b866f',[[0,104],[79,117],[186,95],[275,128],[384,104],[384,224],[0,224]]);
  poligono('#b8a975',[[0,166],[115,130],[225,144],[259,224],[0,224]]);
  poligono('#526f57',[[147,224],[258,141],[384,126],[384,224]]);
  for (let i=0;i<5;i++) poligono('#7f9773',[[181+i*45,224],[289+i*17,133],[294+i*18,132],[202+i*49,224]]);
  poligono('#f2d8ad',[[72,138],[72,117],[112,116],[112,140]]);
  poligono('#9c5b43',[[66,120],[85,104],[119,118],[112,123]]);
  ctx.fillStyle = '#5c5842'; ctx.fillRect(93,126,8,13);
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map:textura,toneMapped:false});
  add(moldura,new THREE.Mesh(new THREE.PlaneGeometry(w-.10,h-.10),mat),0,0,.034);
}

function ferragem(pai,add,inicio,fim,raio,cor=ferro) {
  const a = new THREE.Vector3(...inicio), b = new THREE.Vector3(...fim);
  const delta = b.clone().sub(a);
  const barra = add(pai,cilindro(raio,raio,delta.length(),'inoxEscuro',cor,8),...a.lerp(b,.5).toArray());
  barra.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,delta.normalize());
}

export function acabamentoLoja(loja,{ add,bloco,placa,entrada }) {
  const vigas = [];
  for (const x of [-5.88,5.88]) {
    const pilares = x < 0 ? [-4.88,2.32,4.36] : [-5.13,-1.96,3.03,4.36];
    for (const z of pilares) {
      bloco(loja,.14,2.32,.17,x,1.18,z,'madeiraClara',carvalho);
      bloco(loja,.18,.15,.24,x,.14,z,'madeira',corMadeira);
    }
  }
  for (const z of [-4.85,-2.84,-.84,1.16,3.17]) {
    bloco(loja,10.05,.015,.018,-.77,.007,z,'madeiraClara',bronze);
    vigas.push(bloco(loja,11.80,.12,.14,0,3.082,z,'madeira',corMadeira));
  }
  const frente = entrada+.14;
  bloco(loja,11.97,.095,.30,0,2.674,frente+.075,'madeira',corMadeira);
  for (const x of [-4.88,4.88]) {
    bloco(loja,.21,2.69,.20,x,1.35,frente,'madeiraClara',carvalho);
    bloco(loja,.27,.19,.26,x,.12,frente,'pintura',ferro);
  }
  placa(loja,1.68,.29,-3.49,1.88,frente,'VINHOS DA CASA','ENTRADA LIVRE');
  placa(loja,1.68,.29,3.49,1.88,frente,'BEBIDAS ARTESANAIS','ABERTO AO PÚBLICO');
  for (const [z,titulo,sub] of [[-.85,'COLHEITA','UVA, CLIMA E SOLO'],[1.22,'DA UVA AO VINHO','CULTIVO E CUIDADO']]) {
    quadro(loja,{add,bloco},-5.90,1.97,z,Math.PI/2,1.18,.74,z > 0);
    placa(loja,.96,.135,-5.86,1.495,z,titulo,sub,Math.PI/2);
  }
  for (const z of [-.92,1.77]) {
    bloco(loja,.057,.50,1.01,5.90,2.15,z,'madeira',corMadeira);
    placa(loja,.93,.40,5.86,2.15,z,z<0 ? 'NOSSA ADEGA' : 'VINÍCOLA',z<0 ? 'ACESSO PELA ESCADA' : 'SELEÇÃO DA CASA',-Math.PI/2);
  }
  return vigas;
}

export function montarAmpliacoes(loja,{ add,bloco,placa,estante }) {
  const salas = [];
  for (let i=1;i<FUNDOS_MERCADO.length;i++) {
    const frente = -FUNDOS_MERCADO[i-1], fundo = -FUNDOS_MERCADO[i], centro = (frente+fundo)/2;
    const largura = frente-fundo;
    const sala = grupo(i === 1 ? 'Salão de vinhos' : 'Galeria de bebidas');
    loja.add(sala);
    bloco(sala,12.1,.16,largura+.013,0,-.08,centro,'cimento',0xc0ac90);
    const teto = [bloco(sala,12.4,.20,largura+.014,0,3.25,centro,'pintura',verde)];
    const parede = grupo('Parede do fundo');
    sala.add(parede);
    bloco(parede,12.0,3.2,.16,0,1.60,fundo,'pintura',creme);
    bloco(parede,11.86,.68,.08,0,.34,fundo+.12,'pintura',verde);
    bloco(parede,11.86,.058,.10,0,.708,fundo+.138,'madeiraClara',carvalho);
    quadro(parede,{add,bloco},0,1.85,fundo+.12,0,2.03,1.10,i === 2);
    for (const lado of [-1,1]) {
      bloco(sala,.18,3.2,largura,lado*6.05,1.60,centro,'pintura',creme);
      bloco(sala,.10,.81,largura,lado*5.94,.42,centro,'pintura',verde);
      bloco(sala,.14,.06,largura,lado*5.92,.83,centro,'madeiraClara',carvalho);
      bloco(sala,4.57,3.20,.16,lado*3.805,1.60,frente,'pintura',creme);
      bloco(sala,.16,2.50,.34,lado*1.58,1.24,frente,'madeiraClara',carvalho);
      teto.push(bloco(sala,2.64,.22,.36,lado*3.56,3.04,centro,'madeira',corMadeira),
        bloco(sala,1.42,.051,.19,lado*3.56,2.923,centro,'papel',creme));
      placa(sala,1.48,.35,lado*5.86,1.83,centro,i === 1 ? 'RESERVA DA CASA' : 'BEBIDAS DA ROTA',null,-lado*Math.PI/2);
    }
    bloco(sala,3.04,.71,.17,0,2.843,frente,'pintura',creme);
    bloco(sala,3.22,.22,.34,0,2.51,frente,'madeira',corMadeira);
    placa(sala,2.17,.29,0,2.74,frente+.112,sala.name);
    bloco(sala,2.70,.014,largura-.20,0,.012,centro,'tecido',verde);
    for (const x of [-1.32,1.32]) bloco(sala,.037,.015,largura-.22,x,.023,centro,'tecido',bronze);
    const estantes = PRATELEIRAS_AMPLIACAO[i].map(([x,z],pos) => {
      const prateleira = estante(sala,x,z,0,2.82,corMadeira);
      placa(prateleira,2.12,.23,0,1.94,.20,i === 1 ? ['VINHOS DA CASA','RESERVAS'][pos] : ['DA PRODUÇÃO','DESTAQUES'][pos]);
      return prateleira;
    });
    salas.push({ sala,parede,estantes,teto });
  }
  return salas;
}

function materialPedra() {
  const tela = document.createElement('canvas');
  tela.width = 256; tela.height = 128;
  const ctx = tela.getContext('2d');
  const tons = ['#b8a189','#b19a81','#bda78e','#a99179','#c2aa90','#bca084'];
  ctx.fillStyle = '#796653';
  ctx.fillRect(0,0,256,128);
  for (let linha=0;linha<4;linha++) for (let i=-1;i<4;i++) {
    const x = i*64+(linha%2)*32;
    ctx.fillStyle = tons[(i+1+linha*2)%tons.length];
    ctx.fillRect(x+2,linha*32+2,61,29);
    ctx.fillStyle = '#cbb398'; ctx.fillRect(x+3,linha*32+2,60,2);
    ctx.fillStyle = '#ad947b'; ctx.fillRect(x+5,linha*32+8,38,2);
  }
  const textura = new THREE.CanvasTexture(tela);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  textura.repeat.set(6,4);
  return new THREE.MeshStandardMaterial({color:0x94836f,map:textura,roughness:.93});
}

export const OBSTACULOS_ADEGA = [[-5.88,-4.66,-3.55,-2.45],[4.00,5.62,-5.29,-4.68]];

export function acabamentoAdega(porao,{ add,bloco,placa,paredes,medir }) {
  const acabamento = materialPedra();
  for (const parede of paredes) { parede.material = acabamento; delete parede.userData.matKey; delete parede.userData.cor; }
  for (const z of [-3.18,-1.34]) {
    bloco(porao,10.40,.15,.27,-.7,2.66,z,'madeira',corMadeira);
    for (const x of [-5.80,3.76]) {
      bloco(porao,.19,2.55,.27,x,1.31,z,'cimento',pedra);
      bloco(porao,.29,.25,.35,x,.12,z,'cimento',0x988478);
    }
  }
  for (const x of [-2.0,1.54,4.88]) {
    bloco(porao,1.26,.038,.10,x,2.64,-3.16,'papel',0xffebc8);
    bloco(porao,.14,.38,.08,x,1.54,-5.40,'madeiraClara',carvalho);
  }
  for (const x of [-4.33,-2.6,-.87,.86,2.59,4.32]) bloco(porao,.016,.01,4.67,x,.007,-3.15,'cimento',0x8c7561);
  for (const z of [-4.84,-3.95,-3.06,-2.17,-1.28]) bloco(porao,10.14,.01,.017,-.73,.008,z,'cimento',0x8c7561);
  const ventilacao = grupo('Circulador de ar');
  porao.add(ventilacao);
  const x = 5.67, y = 1.92, z = -3.81;
  add(ventilacao,cilindro(.23,.25,.15,'inoxEscuro',ferro,18),x,y,z).rotation.z = Math.PI/2;
  const ventoinha = add(ventilacao,grupo('Hélice do circulador'),x-.095,y,z);
  for (let i=0;i<4;i++) {
    const braco = add(ventoinha,grupo('Pá'),0,0,0);
    braco.rotation.x = i*Math.PI/2;
    bloco(braco,.032,.16,.076,0,.092,0,'aluminio',0xc0cac1).rotation.x = .29;
  }
  const grade = new THREE.Mesh(new THREE.TorusGeometry(.212,.024,6,18),acabamento);
  add(ventilacao,grade,x-.126,y,z).rotation.y = Math.PI/2;
  for (const d of [-.14,-.07,0,.07,.14]) bloco(ventilacao,.028,.02,2*Math.sqrt(.206**2-d**2),x-.139,y+d,z,'inoxEscuro',ferro);
  placa(ventilacao,.70,.18,x-.15,1.56,z,'CIRCULADOR',null,-Math.PI/2);

  const clima = add(porao,grupo('Climatizador de adega'),4.79,.45,-4.99);
  bloco(clima,1.56,.75,.57,0,0,0,'pintura',0x3d5351);
  bloco(clima,1.43,.30,.025,0,-.159,.298,'inoxEscuro',ferro);
  for (let i=0;i<8;i++) bloco(clima,1.29,.015,.021,0,-.279+i*.034,.32,'aluminio',0x9ca9a2);
  placa(clima,1.18,.19,0,.167,.30,'CLIMATIZADOR','CONTROLE TÉRMICO');
  const termohigro = add(porao,grupo('Termo-higrômetro'),5.71,1.53,-2.95);
  bloco(termohigro,.098,.29,.47,0,0,0,'pintura',ferro);
  const visor = visorTexto({w:.40,h:.21,px:192,linhas:() => {
    const { temperatura,umidade } = medir();
    return ['ADEGA',`${temperatura} °C  |  ${umidade}% UR`];
  }});
  const [atualizarVisor] = visor.userData.atualizar;
  delete visor.userData.atualizar;
  add(termohigro,visor,-.057,0,0).rotation.y = -Math.PI/2;
  const lavagem = add(porao,grupo('Estação de lavagem'),-5.30,0,-2.99);
  bloco(lavagem,1.10,.84,.98,0,.42,0,'inoxEscuro',ferro);
  bloco(lavagem,1.19,.075,1.04,0,.874,0,'aluminio',0xb7c9c1);
  bloco(lavagem,.73,.011,.59,-.09,.923,.06,'inoxEscuro',ferro);
  ferragem(lavagem,add,[.38,.89,-.21],[.38,1.25,-.21],.026);
  ferragem(lavagem,add,[.38,1.25,-.21],[.10,1.25,-.21],.022);
  ferragem(lavagem,add,[.10,1.25,-.21],[.10,1.16,-.21],.022);
  placa(lavagem,.84,.20,0,.64,.509,'LAVAGEM');
  const ativos = { circulador:ventilacao,climatizador:clima,higrometro:termohigro,lavagem };
  return {
    atualizar(equip) {
      for (const [id,obj] of Object.entries(ativos)) obj.visible = !!equip[id];
      if (equip.higrometro) atualizarVisor();
    },
    animar(dt,equip,perto) { if (perto && equip.circulador) ventoinha.rotation.x += dt*(3+equip.circulador*2); },
  };
}

export function acabamentoEscada(g,escada,profundidade,{ add,bloco }) {
  const { minX,maxX,inicio,fim,degraus,x } = escada;
  const passo = (inicio-fim)/degraus;
  for (let i=0;i<degraus;i++) {
    const y = -(i+1)*profundidade/degraus, z = inicio-(i+.5)*passo;
    bloco(g,maxX-minX,.188,passo+.013,x,y-.094,z,'cimento',pedra);
    bloco(g,maxX-minX,.028,passo+.017,x,y-.005,z,'madeiraClara',carvalho);
    bloco(g,maxX-minX-.095,.009,.029,x,y+.014,z-passo*.44,'inoxEscuro',bronze);
  }
  for (const i of [0,4,8,12,degraus]) {
    const z = inicio-i*passo, y = -i*profundidade/degraus;
    ferragem(g,add,[maxX-.098,y,z],[maxX-.098,y+.88,z],.034);
  }
  ferragem(g,add,[maxX-.098,.88,inicio],[maxX-.098,.88-profundidade,fim],.042,bronze);
}
