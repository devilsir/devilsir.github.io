import { PointLight } from '../../../vendor/three.module.js';
import { aoAtualizar, caixa, cilindro, grupo, grupoOcultavel, interativo, rotulo, torno, tubo, V, visorTexto } from '../../render/kit.js';
import { etiqueta3D, etiquetaCurva } from '../etiqueta3d.js';

const ITENS_FRIOS = [
  { rotulo:'Pectinase', tipo:'ENZIMA', descricao:'Preparação pectinolítica usada para ajudar na clarificação. O rótulo do frasco indica armazenamento de 2 a 8 °C.', vidro:'vidroAmbar', cor:0x8f542d, tampa:0x17364a, faixa:'#ce945b', raio:.070, altura:.182, gargalo:.037 },
  { rotulo:'Cultura lática', tipo:'REFERÊNCIA', descricao:'Cultura de referência da etapa malolática. Este frasco de demonstração fica entre 2 e 8 °C.', vidro:'vidro', cor:0xc1acd9, tampa:0x765d9a, faixa:'#bd9ce9', raio:.053, altura:.149, gargalo:.038 },
  { rotulo:'Levedura', tipo:'SUSPENSÃO', descricao:'Controle para a bancada de microscopia. Mantenha a suspensão de referência refrigerada até a observação.', vidro:'plasticoTranslucido', cor:0xdccb9a, tampa:0x447976, faixa:'#8ed9c7', raio:.065, altura:.164, gargalo:.048 },
  { rotulo:'Mosto em retenção', rotuloFlutuante:'Mosto retido', tipo:'ALÍQUOTA', descricao:'Amostra de mosto guardada para uma segunda análise. Identifique a alíquota pelo lote e pela data da coleta.', vidro:'vidro', cor:0xc7a744, tampa:0x40576a, faixa:'#e3c86f', raio:.045, altura:.202, gargalo:.035 },
];

export function montarGeladeira(app) {
  const g = grupo('Geladeira de reagentes');
  g.position.set(6.56, 0, 6.075);
  g.rotation.y = Math.PI;
  const peca = (parent, dimensoes, posicao, chave, cor) => {
    const obj = caixa(...dimensoes, chave, cor);
    obj.position.set(...posicao);
    obj.castShadow = false;
    parent.add(obj);
    return obj;
  };
  const frio = 0xd5e0e6;
  peca(g, [.93, 1.83, .055], [0,.975,-.34], 'inoxEscovado');
  for (const lado of [-1,1]) peca(g,[.074,1.85,.69],[lado*.428,.965,0],'plastico',frio);
  peca(g,[.84,.084,.68],[0,1.848,0],'plastico',frio);
  peca(g,[.84,.16,.68],[0,.172,0],'plasticoEscuro');
  for (const x of [-.34,.34]) {
    peca(g,[.062,.071,.063],[x,.033,.23],'borracha');
    peca(g,[.042,1.72,.056],[x*1.26,.984,.336],'aluminio',0xa8bdc6);
  }
  for (let i=0;i<9;i++) peca(g,[.054,.012,.018],[(i-4)*.069,.15,.348],'borracha',0x667d88);
  const porta = grupo('Porta da geladeira');
  porta.position.set(-.44,.97,.342);
  g.add(porta);
  peca(porta,[.91,1.75,.076],[.444,0,.024],'inoxEscovado');
  peca(porta,[.879,1.712,.026],[.445,0,.071],'plastico',0xd6e4e9);
  peca(porta,[.834,1.634,.008],[.444,.010,.086],'inoxEscovado');
  peca(porta,[.84,1.66,.037],[.444,0,-.028],'borracha',0x2e3e44);
  peca(porta,[.78,.085,.06],[.444,-.41,-.059],'plastico',0xc9dce2);
  peca(porta,[.72,.034,.028],[.444,-.363,-.086],'vidroFosco',0xc5e4ed);
  porta.add(tubo([V(.812,.11,.092), V(.812,.15,.142), V(.812,.492,.142), V(.812,.532,.092)], { raio:.016, chave:'inoxEscuro', flanges:false }));
  const placa = etiqueta3D({ largura:.62, altura:.12, titulo:'REAGENTES', subtitulo:'REFRIGERADOS', faixa:'#1f6580' });
  placa.position.set(.43,.67,.093); porta.add(placa);
  peca(porta,[.333,.151,.018],[.45,.47,.09],'plasticoEscuro');
  const tela = visorTexto({ w:.29, h:.12, fundo:'#0f262d', cor:'#96f0d9', linhas: () => ['4,0 °C', 'Câmara de reagentes'] });
  tela.position.set(.45,.47,.101); porta.add(tela);

  const interior = grupoOcultavel('Prateleiras refrigeradas');
  g.add(interior);
  for (const y of [.43,.87,1.31]) {
    peca(interior,[.797,.014,.566],[0,y,-.02],'vidroFosco',0xc8e4eb);
    peca(interior,[.792,.027,.022],[0,y,.267],'aluminio',0x8da7b1);
    for (const x of [-.384,.384]) peca(interior,[.034,.036,.56],[x,y-.009,-.021],'plastico',0xc2d8e2);
  }
  peca(interior,[.52,.018,.055],[0,1.784,.102],'led',0xbfeeff);
  const luz = new PointLight(0xbfeaff,.32,1.7,2);
  luz.position.set(0,1.73,.235);
  interior.add(luz);
  let carregada = false;
  function garantirItensFrios() {
    if (carregada) return;
    carregada = true;
    for (const [i, produto] of ITENS_FRIOS.entries()) {
      const { rotulo:nome, tipo, descricao, cor, faixa, vidro, tampa, raio:r, altura:h, gargalo:b } = produto;
      const item = grupo(nome);
      const perfil=[[0,0],[r*.86,0],[r,.014],[r,h-.059],[b,h-.031],[b,h-.01],[b*.92,h-.01]];
      const vaso = torno(perfil,vidro, vidro === 'vidro' ? 0xcde7e8 : cor,30);
      const amostra = torno([[0,.010],[r*.84,.01],[r*.91,.023],[r*.91,h*.45],[0,h*.45]],'liquido',cor,24);
      const cap = cilindro(b+.005,b+.007,.028,'plastico',tampa,26);
      cap.position.y = h-.002;
      const lacre = cilindro(b+.006,b+.006,.007,'plasticoEscuro',0x263d48,22);
      lacre.position.y = h-.023;
      item.add(vaso,amostra,cap,lacre);
      for (let n=0;n<12;n++) {
        const a = n*Math.PI/6;
        const friso = peca(item,[.003,.019,.003],[(b+.006)*Math.sin(a),h-.001,(b+.006)*Math.cos(a)],'plastico',tampa);
        friso.rotation.y = a;
      }
      const txt = etiquetaCurva({perfil,yMin:h*.239,yMax:h*.616,angulo:2.30,segmentos:30,
        titulo:nome,subtitulo:tipo,faixa,escalaTitulo:.43});
      const flutuante = rotulo(produto.rotuloFlutuante ?? nome,{ escala:.086, destaque:faixa, distancia:3.45 });
      flutuante.position.set(0,h+.086,.03);
      item.add(txt,flutuante);
      item.position.set(i % 2 ? .199 : -.204,i < 2 ? 1.325 : .885,.17);
      interior.add(item);
      interativo(item,{ id:`geladeira:item:${i}`, titulo:nome, descricao, descricaoNoClique:false, acao:() => app.lab?.avisar(`${nome} · ${descricao}`) });
    }
    app.motor?.registrarSubcenaLab?.(interior);
  }
  let aberta = false;
  luz.visible = false;
  interativo(porta,{
    id:'geladeira:porta', descricaoNoClique: false, titulo:() => aberta ? 'Fechar geladeira de reagentes' : 'Abrir geladeira de reagentes',
    descricao:'Armário refrigerado da bancada. Os frascos indicam a temperatura de armazenamento.',
    ocultarDicaAposClique:true,
    corDestaque:0x2a4d54,
    acao() {
      aberta = !aberta;
      if (aberta) garantirItensFrios();
      app.lab?.avisar(aberta ? 'Geladeira aberta. Clique em um frasco para ler a etiqueta.' : 'Geladeira fechada.');
    },
  });
  aoAtualizar(g, ({ dt }) => {
    const alvo = aberta ? -1.73 : 0;
    if (porta.rotation.y !== alvo) {
      porta.rotation.y += (alvo - porta.rotation.y) * Math.min(1, dt * 9);
      if (Math.abs(alvo - porta.rotation.y) < .008) porta.rotation.y = alvo;
    }
    interior.visible = aberta || Math.abs(porta.rotation.y) > .16;
    luz.visible = aberta;
  });
  g.userData.bloqueio = [6.07, 7.06, 5.72, 6.46];
  return g;
}
