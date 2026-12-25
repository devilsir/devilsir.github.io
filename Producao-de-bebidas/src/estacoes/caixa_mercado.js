import * as THREE from '../../vendor/three.module.js';
import { grupo,esfera,visorTexto } from '../render/kit.js';
import { malha } from '../render/temas.js';

export function caixaArredondada(largura,altura,profundidade,raio,chave,cor) {
  const forma = new THREE.Shape(), x = largura/2, y = profundidade/2;
  forma.moveTo(-x+raio,-y); forma.lineTo(x-raio,-y); forma.quadraticCurveTo(x,-y,x,-y+raio);
  forma.lineTo(x,y-raio); forma.quadraticCurveTo(x,y,x-raio,y);
  forma.lineTo(-x+raio,y); forma.quadraticCurveTo(-x,y,-x,y-raio);
  forma.lineTo(-x,-y+raio); forma.quadraticCurveTo(-x,-y,-x+raio,-y);
  // Borda boleada: a luz corre pela quina em vez de quebrar nela.
  const b = Math.min(altura*.32,raio*.5,.014);
  const geo = new THREE.ExtrudeGeometry(forma,{depth:altura-b*2,curveSegments:8,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3});
  geo.rotateX(-Math.PI/2).translate(0,-altura/2+b,0);
  return malha(geo,chave,cor);
}

export function montarCaixaMercado(balcao,{add,bloco,placa,s,mercado}) {
  const raiz = add(balcao,grupo('Terminal de pagamento'),.74,1.045,0);
  const carca = (pai,w,h,d,r,x,y,z,chave,cor) => add(pai,caixaArredondada(w,h,d,r,chave,cor),x,y,z);
  carca(raiz,.34,.026,.247,.027,0,.012,.035,'inoxEscuro',0x2b3934);
  carca(raiz,.087,.26,.08,.013,0,.139,.035,'inoxEscuro',0x64706b).rotation.x = -.14;
  const terminal = add(raiz,grupo('Computador do caixa'),0,.38,-.01);
  terminal.rotation.x = -.14;
  carca(terminal,.566,.081,.348,.022,0,0,0,'plasticoEscuro',0x202e2f).rotation.x = Math.PI/2;
  bloco(terminal,.513,.29,.009,0,.006,-.042,'pintura',0x344943);
  for (const x of [-.133,-.088,-.043,0,.043,.088,.133]) bloco(terminal,.024,.007,.007,x,.114,.042,'pintura',0x101819);
  bloco(terminal,.017,.007,.008,.227,-.151,-.042,'papel',0x84e6ad);
  const moeda = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const visorOperador = add(terminal,visorTexto({w:.485,h:.270,linhas:() => [
    {t:'CAIXA · VINÍCOLA',big:true},mercado.manual ? 'Operador no balcão' : 'Atendimento automático',
    `${s.movimentoDia.vendidas} vendidas · ${moeda.format(s.movimentoDia.entradas)}`,
    mercado.pedido ? `PEDIDO · ${mercado.pedido.nome} × ${mercado.pedido.qtd}` : 'Aguardando clientes',
  ]}),0,0,-.048);
  visorOperador.rotation.y = Math.PI;
  const visorCliente = add(terminal,visorTexto({w:.31,h:.135,px:256,linhas:() => [
    {t:mercado.pedido ? `Pedido · ${mercado.pedido.nome}` : 'CAIXA ABERTO',big:true},
    mercado.pedido ? moeda.format(s.precos[mercado.pedido.bebida]*mercado.pedido.qtd) : 'Bem-vindo à vinícola',
  ]}),0,-.045,.043);

  const teclado = add(raiz,grupo('Teclado e mouse'),-.02,.018,-.31);
  carca(teclado,.451,.029,.163,.018,0,.014,0,'plasticoEscuro',0x2b3934);
  const teclas = [];
  for (const z of [-.041,-.016,.009,.034,.059]) for (let i=0;i<13;i++) {
    if ((z === -.041 && i >= 3 && i <= 9) || ((z === -.016 || z === .009) && i === 12)) continue;
    teclas.push([(i-6)*.028,z,i === 12 ? 0x889f8f : 0x566961]);
  }
  const botoes = new THREE.InstancedMesh(new THREE.BoxGeometry(.022,.008,.017),new THREE.MeshStandardMaterial({roughness:.69}),teclas.length);
  const matriz = new THREE.Matrix4(), corTecla = new THREE.Color();
  teclas.forEach(([x,z,cor],i) => { botoes.setMatrixAt(i,matriz.makeTranslation(x,.033,z)); botoes.setColorAt(i,corTecla.setHex(cor)); });
  teclado.add(botoes);
  carca(teclado,.185,.008,.019,.004,0,.033,-.041,'pintura',0x7e9388);
  carca(teclado,.028,.009,.040,.004,.168,.034,-.003,'pintura',0x9cad9f);
  const mouse = add(teclado,esfera(1,'plasticoEscuro',0x303b39,12),-.314,.023,-.006);
  mouse.scale.set(.041,.023,.066);
  bloco(teclado,.009,.009,.024,-.314,.046,.012,'inoxEscuro',0xa6bfad);
  for (const pontos of [
    [[.04,.036,-.232],[.06,.014,-.194],[.12,.013,-.152],[.102,.024,-.092]],
    [[-.334,.03,-.254],[-.35,.008,-.206],[-.30,.008,-.146],[-.164,.013,-.068]],
  ]) {
    const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
    raiz.add(malha(new THREE.TubeGeometry(curva,24,.004,8,false),'plasticoEscuro',0x1e2526));
  }

  const leitor = add(raiz,grupo('Leitor óptico de códigos de barras'),-.46,.042,.204);
  carca(leitor,.253,.076,.285,.028,0,0,0,'plasticoEscuro',0x263735);
  carca(leitor,.184,.007,.174,.019,0,.042,.018,'pintura',0x385f68);
  const feixe = new THREE.Mesh(new THREE.BoxGeometry(.147,.004,.009),new THREE.MeshBasicMaterial({color:0xfc6a57,toneMapped:false}));
  add(leitor,feixe,0,.048,.018);
  feixe.visible = false;
  bloco(leitor,.028,.005,.008,.089,.041,-.093,'papel',0x85d9ad);
  const impressora = add(raiz,grupo('Impressora térmica'),.475,.034,-.17);
  carca(impressora,.198,.089,.182,.021,0,.022,0,'plasticoEscuro',0x4b5c54);
  bloco(impressora,.152,.005,.027,0,.071,-.018,'pintura',0x1d2525);
  bloco(impressora,.123,.061,.005,0,.092,-.017,'papel',0xf5ead4).rotation.x = -.31;
  for (const y of [.085,.101,.118]) bloco(impressora,.076,.004,.001,0,y,-.020-(y-.092)*.32,'pintura',0x60665e);
  const tela = add(raiz,grupo('Terminal de cartão'),.438,.037,.28);
  tela.rotation.y = -.21;
  carca(tela,.182,.064,.258,.02,0,.009,0,'plasticoEscuro',0x2c3c37);
  bloco(tela,.136,.006,.068,0,.044,-.060,'pintura',0x6a8780);
  for (const z of [-.008,.022,.052,.082]) for (const x of [-.039,0,.039]) {
    bloco(tela,.026,.008,.018,x,.046,z,'pintura',z === .082 ? (x < 0 ? 0xad5350 : x > 0 ? 0x559966 : 0xb6a155) : 0x9caaa2);
  }
  placa(tela,.16,.054,0,.098,-.105,'CARTÃO').rotation.y = Math.PI;
  let ultimaVenda = s.vendidas, fimLeitura = 0;
  return {
    sincronizar() {
      raiz.visible = !!s.equipamentos.caixa;
      leitor.visible = s.equipamentos.caixa >= 2;
      tela.visible = s.equipamentos.caixa >= 3;
      if (raiz.visible) for (const visor of [visorOperador,visorCliente]) visor.userData.atualizar[0]();
    },
    animar(t) {
      if (s.vendidas !== ultimaVenda) { ultimaVenda = s.vendidas; fimLeitura = t+.38; }
      feixe.visible = leitor.visible && t < fimLeitura;
      if (feixe.visible) feixe.position.z = .018+.055*Math.sin((fimLeitura-t)*16);
    },
    descartar() { botoes.material.dispose(); feixe.material.dispose(); },
  };
}
