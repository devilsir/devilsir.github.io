import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { temPortaFarmacia } from './farmacia_operacao.js';
import { EQUIPAMENTOS_LINHA_FARMACIA, ZONAS_FARMACIA } from './farmacia_linha.js';
import { PORTAS_FARMACIA_INTERNA } from './portas_campus.js';
import { pausarMatrizesOcultas } from './visibilidade_interiores.js';
import { montarAreaBiologica, FUNDO_AREA_BIO } from './farmacia_area_biologica.js';

const BORDA = 4.42, ALTURA = 3.84, PASSO = 1.84;
export const FUNDO_ALA_FARMACIA = FUNDO_AREA_BIO;

export function montarAlaFarmacia({raiz,internos,add,peca,painel,janela,ob,fixos,kit,registro,pecasExpostas,ledOff,inicio}) {
  const fundo = FUNDO_ALA_FARMACIA, prof = inicio-fundo, meio = (inicio+fundo)*.5;
  const area = add(raiz,grupo('Ala didática de produção farmacêutica'),0,0,0);
  const expositores = add(internos,grupo('Linha de equipamentos industriais'),0,0,0);
  const verde = 0x335e55, cinza = 0xe2e8e0, metal = 0x4e6660, escuro = 0x254642;
  const luz = new THREE.MeshBasicMaterial({color:0xfff3d5,toneMapped:false});
  const geoLuz = new THREE.BoxGeometry(3.75,.022,.16);
  peca(area,8.94,.13,prof+.19,0,-.066,meio,'pedraVinicola',0xc8d6cf);
  peca(area,9.14,.14,prof+.10,0,ALTURA,meio,'rebocoVinicola',verde);
  peca(area,9.26,.056,prof+.13,0,ALTURA+.087,meio,'inoxEscuro',metal).userData.neveSuperficie='telhado';
  // A galeria termina com cobertura mais baixa. A faixa vertical faz a
  // emenda entre as duas lajes sem abrir fenda para o céu acima do portal.
  const infEmenda=3.219,supEmenda=ALTURA-.055;
  peca(area,8.90,supEmenda-infEmenda,.174,0,(infEmenda+supEmenda)*.5,inicio-.011,
    'rebocoVinicola',cinza).name='Fechamento acima do portal entre galeria e ala';
  const forro = add(area,new THREE.Mesh(new THREE.PlaneGeometry(8.74,prof-.10),
    new THREE.MeshBasicMaterial({color:0xc6d3cb})),0,ALTURA-.073,meio);
  forro.name='Forro claro da ala';
  forro.rotation.x=Math.PI/2;
  for(const x of [-BORDA,BORDA]){
    peca(area,.16,ALTURA,prof,x,ALTURA/2,meio,'rebocoVinicola',cinza,true);
    peca(area,.095,.54,prof,x-Math.sign(x)*.10,.267,meio,'pintura',verde);
    peca(area,.035,.060,prof,x-Math.sign(x)*.155,.55,meio,'inox',metal);
    ob(fixos,x,meio,.16,prof);
  }
  peca(area,8.94,ALTURA,.16,0,ALTURA/2,fundo,'rebocoVinicola',cinza,true);
  ob(fixos,0,fundo,8.94,.16);
  for(const x of [-1.29,1.29])
    peca(area,.038,.008,prof,x,.008,meio,'pintura',0x91ada0);

  let linha=0;
  const setoresVisuais=[];
  for(const zona of ZONAS_FARMACIA){
    const porta=PORTAS_FARMACIA_INTERNA.find(p=>p.id==='farmacia-'+zona.id);
    const marco = porta?.z??(-15.51-linha*PASSO), salaFim = marco-zona.linhas*PASSO;
    if(porta){
      const abertura=porta.largura+.052, fim=4.34;
      const w=fim-abertura/2, cx=(fim+abertura/2)/2, z=marco-.17;
      for(const lado of [-1,1]){
        const x=lado*cx;
        peca(area,w,.79,.13,x,.395,z,'pintura',verde);
        janela(area,w-.048,1.81,x,1.702,z);
        peca(area,w,.118,.13,x,.822,z,'inoxEscuro',escuro);
        peca(area,w,.09,.13,x,2.623,z,'inoxEscuro',escuro);
        for(const xx of [lado*(abertura/2+.025),lado*(fim-.025),x])
          peca(area,.060,1.79,.14,xx,1.705,z,'inoxEscuro',escuro);
        ob(fixos,x,z,w,.13);
      }
      peca(area,8.68,.58,.13,0,2.967,z,'rebocoVinicola',cinza);
      for(const x of [-abertura/2,abertura/2])
        peca(area,.051,2.70,.115,x,1.35,marco-.082,'inoxEscuro',escuro);
    }
    peca(area,8.54,.102,.16,0,3.26,marco,'inoxEscuro',escuro);
    for(const lado of [-1,1]){
      peca(area,.096,3.24,.16,lado*4.25,1.62,marco,'inoxEscuro',escuro);
      peca(area,.087,.008,Math.abs(salaFim-marco),lado*1.50,.009,(marco+salaFim)/2,'pintura',zona.cor);
    }
    const naParede=zona.id==='cultivo';
    // Letreiro de setor em uma faixa superior separada das placas das maquinas.
    const centroLetreiro=-16.56-(linha+.5)*PASSO;
    if(naParede) painel(area,2.49,.31,-BORDA+.123,3.17,centroLetreiro,zona.nome,zona.sub,Math.PI/2)
      .name='Letreiro lateral do cultivo e da fermentação';
    else painel(area,3.19,.35,0,3.02,marco+.032,zona.nome,zona.sub);
    const faixa=naParede
      ? peca(area,.030,.019,2.51,-BORDA+.122,2.979,centroLetreiro,'pintura',zona.cor)
      : peca(area,3.18,.026,.06,0,2.81,marco+.13,'pintura',zona.cor);
    faixa.name='Faixa de identificação da ala';

    const modelosZona=add(expositores,grupo(zona.nome),0,0,0);
    setoresVisuais.push({modelosZona,marco,salaFim});
    pausarMatrizesOcultas(modelosZona);
    const itens=EQUIPAMENTOS_LINHA_FARMACIA.filter(e=>e.zona===zona.id);
    for(let i=0;i<zona.linhas*2;i++){
      const lado=i%2===0?-1:1, x=lado*3.06;
      const z=-16.56-(linha+Math.floor(i/2))*PASSO;
      peca(area,1.56,.014,1.48,x,.006,z,'pintura',0xb8cbc0);
      if(i%2===0) {
        peca(area,3.95,.085,.24,0,3.59,z,'inoxEscuro',metal);
        add(area,new THREE.Mesh(geoLuz,luz),0,3.538,z);
      }
      const item=itens[i];
      if(!item)continue;
      const posto=add(modelosZona,grupo('Posto didático · '+item.nome),x,0,z);
      posto.rotation.y=-lado*Math.PI/2;
      const sobreBancada=item.id==='envase-asseptico';
      const alturaBancada=.742;
      if(sobreBancada){
        const bancada=add(posto,grupo('Bancada de inox do isolador'),0,0,0);
        peca(bancada,1.66,.052,.890,0,alturaBancada-.026,-.016,'inox',0xa8bdb6);
        peca(bancada,1.64,.084,.036,0,.679,.411,'inoxEscuro',metal);
        peca(bancada,1.49,.038,.716,0,.226,-.017,'inox',0x91a9a2);
        for(const ax of [-.725,.725])for(const az of [-.365,.339]){
          peca(bancada,.057,.693,.057,ax,.366,az,'inox',0x9db2ab);
          peca(bancada,.093,.021,.093,ax,.014,az,'inoxEscuro',escuro);
        }
        peca(bancada,1.52,.047,.051,0,.411,-.366,'inoxEscuro',metal);
        peca(bancada,1.64,.055,.032,0,.772,-.427,'inox',0xa8bdb6);
        // Área limpa em exposição: soleira, revestimento e luminária presos à parede.
        peca(posto,1.72,.012,1.48,0,.012,-.26,'pintura',0xaad4cf);
        peca(posto,1.76,2.54,.075,0,1.28,-1.255,'rebocoVinicola',0xeaf2ec);
        peca(posto,1.76,.064,.48,0,2.69,-1.064,'inox',metal);
        peca(posto,1.52,.023,.34,0,2.649,-1.056,'pintura',0xe0fff3);
        for(const xx of [-.848,.848]){
          peca(posto,.035,2.40,.065,xx,1.34,-.914,'inox',metal);
          const lateral=janela(posto,.39,2.32,xx,1.34,-1.097);
          lateral.rotation.y=Math.PI/2;
        }
      }
      const o=item.criar();
      if(sobreBancada)o.g.position.y=alturaBancada;
      posto.add(o.g);
      o.atualizar(0,0,false);
      // O botão fica no suporte independente ao lado da máquina, voltado para o corredor.
      const placar=kit.cx(posto,.60,.80,.74,.225,1.60,.15,metal,'metal');
      placar.name='Coluna do comando de inspeção';
      kit.cx(posto,.60,.042,.74,.34,.084,.28,metal,'metal');
      const visor=kit.painel(posto,.60,1.50,.834,.42,.215,item.nome.toUpperCase());
      const temPorta=temPortaFarmacia(item.id);
      const painelTeclas=kit.cx(posto,.60,1.290,.815,temPorta?.431:.225,.165,.073,escuro,'metal');
      painelTeclas.name='Travessa das teclas fixada à coluna';
      const operar=kit.botao(posto,temPorta?.504:.60,1.291,.849,0x68b79d,'Demonstração visual · '+item.nome,.118);
      const interagir=temPorta?kit.botao(posto,.699,1.291,.849,0xd6a662,'Inspecionar · '+item.nome,.118):null;
      const sinal=kit.por(posto,'esfera',.60,1.175,.843,.039,.039,.02,ledOff);
      sinal.name='Indicador de atividade e acesso';
      registro(operar,'demonstrarFarmacia','operar-'+item.id,lado*1.59,z+lado*.504,'Ligar ou desligar a demonstração: '+item.nome);
      if(interagir)registro(interagir,'demonstrarFarmacia',item.id,lado*1.59,z+lado*.699,item.controle+': '+item.nome);
      // O retângulo cobre os suportes e o curso normal das peças, sem limitar o corredor central.
      ob(fixos,x-lado*.23,z,.30+1.10,1.62);
      pecasExpostas.set(item.id,{o,visor,interagir,operar,sinal,v:0,ultimo:'',ligada:true,didatico:true,sub:zona.sub,grupoZona:modelosZona,distanciaX:24.5+x,distanciaZ:z});
      const placaNome=painel(posto,1.67,.265,0,2.43,-1.233,item.nome,zona.sub);
      placaNome.name='Identificação do equipamento';
    }
    linha+=zona.linhas;
  }
  const portaBio=PORTAS_FARMACIA_INTERNA.find(p=>p.id==='farmacia-sala-biologica');
  const salaBio=montarAreaBiologica({raiz:area,internos,add,peca,painel,janela,ob,fixos,registro,porta:portaBio,centro:24.5});
  return {
    salaBio,
    atualizarVisibilidade(z,alcance) {
      for(const {modelosZona,marco,salaFim} of setoresVisuais) {
        // A estrutura permanece visível; não submeter o conjunto completo longe da câmera.
        modelosZona.visible = z < marco+alcance && z > salaFim-alcance;
      }
    },
  };
}

