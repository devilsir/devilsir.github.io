import * as T from '../../vendor/three.module.js';
import { materialMaquina, caixaMaquina, cilindroMaquina } from './acabamento_maquinas.js';
import { refinarModelo } from './detalhes_maquinas.js';

// Exposições de higiene do jogo. O gabinete UV só mostra o estado da
// trava por fora: não simula emissão, exposição, dosagem nem eficácia.
const NOMES=Object.freeze({
  'filtro-hepa':'Terminal de teto com filtro HEPA',
  'cabine-uv':'Gabinete opaco de higiene UV',
  'posto-higiene':'Posto de higiene das mãos',
});
const C={cinza:0x637a7d,inox:0xa7bec2,gelo:0xe1eeec,azul:0x357989,escuro:0x253e42,
  sombra:0x162b2c,verde:0x68c7ad,ambar:0xe4a54a,lilas:0xb496e6,azulAgua:0x75cff2,
  branco:0xf1f2e7,borracha:0x283638};
const EIXO_Y=new T.Vector3(0,1,0);

export function criarModeloHigiene(id){
  if(!Object.hasOwn(NOMES,id))return null;
  const g=new T.Group();g.name=NOMES[id];g.userData.estacaoHigiene=id;
  let botao=null;
  const geometria={
    anel:new T.TorusGeometry(1,.105,10,44),esfera:new T.SphereGeometry(1,16,12),
  };
  const cache=new Map();
  function mat(c,modo='tinta'){
    const chave=modo+':'+c;
    if(!cache.has(chave)){
      cache.set(chave,modo==='agua'?materialMaquina(c,'liquido',{opacity:.62}):materialMaquina(c,modo==='metal'?c===C.gelo?'opaco':'metal':c===C.borracha?'borracha':'pintado'));
    }
    return cache.get(chave);
  }
  const grupo=(p,n,x=0,y=0,z=0)=>{
    const grupo=new T.Group();grupo.name=n;grupo.position.set(x,y,z);p.add(grupo);return grupo;
  };
  const por=(p,n,t,sx,sy,sz,x,y,z,c,modo)=>{
    const m=new T.Mesh(t==='caixa'?caixaMaquina(sx,sy,sz):t==='cil'?cilindroMaquina(sx,sy):typeof t==='string'?geometria[t]:t,mat(c,modo));
    m.name=n;m.scale.set(sx,sy,sz);m.position.set(x,y,z);p.add(m);return m;
  };
  const caixa=(p,n,w,h,d,x,y,z,c=C.inox,modo='tinta')=>por(p,n,'caixa',w,h,d,x,y,z,c,modo);
  const cil=(p,n,r,h,x,y,z,c=C.inox,modo='metal')=>por(p,n,'cil',r,h,r,x,y,z,c,modo);
  const disco=(p,n,r,h,x,y,z,c=C.inox,modo='metal')=>{
    const m=cil(p,n,r,h,x,y,z,c,modo);m.rotation.x=Math.PI/2;return m;
  };
  function barra(p,n,r,a,b,c=C.inox){
    const v=new T.Vector3(...a),w=new T.Vector3(...b),u=w.clone().sub(v),m=v.add(w).multiplyScalar(.5);
    const o=cil(p,n,r,u.length(),m.x,m.y,m.z,c);
    o.quaternion.setFromUnitVectors(EIXO_Y,u.normalize());return o;
  }
  function aroHorizontal(p,n,r,x,y,z,c=C.cinza){
    const o=por(p,n,'anel',r,r,r,x,y,z,c,'metal');o.rotation.x=Math.PI/2;return o;
  }
  function parafuso(p,x,y,z){return disco(p,'Parafuso embutido',.011,.009,x,y,z,C.cinza);}
  function apoio(p,w,d) {
    for(const s of [-1,1])for(const t of [-1,1]){
      cil(p,'Pé de borracha',.040,.025,s*(w/2-.066),.0125,t*(d/2-.055),C.borracha,'tinta');
      cil(p,'Eixo do pé',.021,.035,s*(w/2-.066),.040,t*(d/2-.055),C.inox);
    }
    caixa(p,'Chassi de apoio',w,.061,d,0,.084,0,C.escuro);
  }
  function visor(p,x,y,z,w,h,titulo){
    const base=grupo(p,'Alojamento do visor',x,y,z);
    caixa(base,'Suporte opaco',w+.029,h+.028,.052,0,0,0,C.escuro);
    caixa(base,'Moldura metálica',w+.014,h+.013,.012,0,0,.027,C.inox,'metal');
    const tela=caixa(base,'Fundo do visor',w,h,.010,0,0,.034,C.sombra);
    let ctx,tex,anterior='';
    if(typeof document!=='undefined'){
      const c=document.createElement('canvas');c.width=384;c.height=176;
      ctx=c.getContext('2d');
      if(ctx){
        tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
        const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
        face.name='Imagem do visor';face.position.z=.040;base.add(face);
      }
    }
    return (estado,cor='#a0dac8')=>{
      if(estado===anterior)return;
      anterior=estado;
      tela.userData.estadoVisual=estado;
      if(ctx&&tex){
        ctx.fillStyle='#163338';ctx.fillRect(0,0,384,176);
        ctx.fillStyle='#284b51';ctx.fillRect(0,0,384,47);
        ctx.fillStyle='#e1eceb';ctx.font='bold 25px Arial';ctx.fillText(titulo,23,32,337);
        ctx.fillStyle=cor;ctx.font='bold 31px Arial';ctx.fillText(estado,23,96,337);
        ctx.fillStyle='#95aeb0';ctx.font='18px Arial';ctx.fillText('MOSTRA DIDÁTICA',23,148);
        tex.needsUpdate=true;
      }
    };
  }
  function piloto(p,n,r,x,y,z){
    disco(p,'Aro de retenção do indicador',r*1.29,.014,x,y,z,C.sombra);
    const m=disco(p,n,r,.014,x,y,z+.010,C.cinza);
    m.material=new T.MeshStandardMaterial({color:C.cinza,emissive:C.cinza,emissiveIntensity:0,roughness:.43});
    return (c,nivel=0)=>{
      m.material.color.setHex(c);
      m.material.emissive.setHex(c);
      m.material.emissiveIntensity=nivel;
    };
  }
  function molduraPlano(p,n,w,d,y,c=C.cinza,f=.037){
    for(const s of [-1,1]){
      caixa(p,n,w,.027,f,0,y,s*(d-f)/2,c,'metal');
      caixa(p,n,f,.027,d-2*f,s*(w-f)/2,y,0,c,'metal');
    }
  }
  function hepa() {
    g.userData.tipoFixacao='Teto';
    g.userData.alturaFixacao=.424;
    // Bandeja com grade perfurada representada por travessas espaçadas,
    // vedação aparafusada e cartucho sanfonado apoiado em trilhos.
    molduraPlano(g,'Flange aparafusada do teto',1.10,.704,.032,C.inox,.054);
    molduraPlano(g,'Junta vedante da flange',.994,.608,.049,C.borracha,.024);
    for(const s of [-1,1]){
      caixa(g,'Travessa de apoio da grade',1.018,.035,.041,0,.036,s*.318,C.cinza,'metal');
      caixa(g,'Perfil lateral do plenum',.031,.202,.612,s*.503,.151,0,C.inox,'metal');
      caixa(g,'Presilha do trilho',.029,.041,.569,s*.471,.095,.004,C.cinza);
      for(const z of [-.303,.303])cil(g,'Parafuso da flange',.017,.024,s*.512,.036,z,C.escuro);
    }
    caixa(g,'Parede traseira do plenum',1.016,.193,.036,0,.157,-.302,C.inox,'metal');
    caixa(g,'Chapa superior do terminal',1.018,.036,.626,0,.266,0,C.inox,'metal');
    // A face inferior é aberta estruturalmente; nenhuma placa transparente.
    for(let i=0;i<15;i++){
      const travessa=caixa(g,'Aleta fixa da grelha difusora',.984,.020,.022,0,.042,-.281+i*.040,C.gelo);
      travessa.rotation.x=.22;
    }
    const plenumForma=new T.Shape();
    plenumForma.moveTo(-.331,0);plenumForma.lineTo(.331,0);plenumForma.lineTo(.174,.089);
    plenumForma.lineTo(-.178,.089);plenumForma.closePath();
    por(g,'Transição metálica do duto',new T.ExtrudeGeometry(plenumForma,{depth:.391,bevelEnabled:false}),
      1,1,1,0,.278,-.196,C.cinza,'metal');
    cil(g,'Colar de conexão circular',.130,.046,0,.389,-.008,C.inox);
    aroHorizontal(g,'Aro de conexão',.130,0,.410,-.008,C.cinza);
    const cartucho=grupo(g,'Cartucho de manutenção',0,.143,.002);
    molduraPlano(cartucho,'Quadro rígido do filtro',.924,.548,0,C.escuro,.039);
    molduraPlano(cartucho,'Vedação do filtro',.838,.459,.026,C.borracha,.018);
    for(let i=0;i<17;i++){
      const d=caixa(cartucho,'Dobra do elemento filtrante',.020,.082,.445,-.389+i*.0483,.022,-.003,
        i%2?C.branco:C.gelo);
      d.rotation.z=i%2?.145:-.145;
    }
    caixa(cartucho,'Frente do cartucho',.930,.136,.055,0,.009,.297,C.gelo,'metal');
    caixa(cartucho,'Berço do puxador',.181,.061,.022,0,.006,.332,C.escuro);
    for(const x of [-.067,.067])caixa(cartucho,'Apoio do puxador',.021,.031,.038,x,.010,.345,C.cinza);
    botao=caixa(cartucho,'Puxador de manutenção',.175,.026,.025,0,.010,.369,C.ambar);
    const painel=visor(g,-.286,.187,.322,.293,.105,'FILTRO HEPA');
    const led=piloto(g,'Estado do filtro',.022,.269,.197,.338);
    const efeito=grupo(g,'Sinalização ilustrativa do ar',0,.072,.300);
    efeito.userData.efeitoOpcional=true;
    const marca=Array.from({length:6},(_,i)=>{
      const o=caixa(efeito,'Segmento de circulação de ar',.037,.015,.008,.113+i*.047,0,.048,C.verde);
      o.material=new T.MeshBasicMaterial({color:C.verde,transparent:true,opacity:.15});
      return o.material;
    });
    return ({abertura,t,ativo,efeitos})=>{
      cartucho.position.z=.002+abertura*.235;
      painel(abertura>.03?'FILTRO EXPOSTO':ativo?'SETOR ATIVO':'EM ESPERA');
      led(abertura>.03?C.ambar:ativo?C.verde:C.cinza,abertura>.03||ativo?.46:0);
      efeito.visible=efeitos&&ativo;
      if(efeito.visible)marca.forEach((m,i)=>m.opacity=.14+.75*Math.sin(t*3.6-i*.58)**2);
    };
  }
  function cabine(){
    apoio(g,.785,.571);
    const altura=1.273;const y=.750, w=.765, d=.527;
    caixa(g,'Fundo opaco da cabine',w,altura,.035,0,y,-d/2,C.inox,'metal');
    for(const s of [-1,1]){
      caixa(g,'Lateral opaca da cabine',.040,altura,d,s*(w/2-.019),y,0,C.gelo,'metal');
      caixa(g,'Travessa da face',.050,altura,.054,s*(w/2-.023),y,.256,C.inox,'metal');
      caixa(g,'Travessa de fechamento',w,.045,d,0,y+s*(altura/2-.022),0,C.inox,'metal');
    }
    caixa(g,'Tampo opaco de serviço',.799,.052,.571,0,1.403,0,C.inox,'metal');
    caixa(g,'Painel frontal fixo superior',.729,.201,.038,0,1.265,.271,C.escuro);
    const atualizarVisor=visor(g,-.113,1.274,.292,.356,.113,'GABINETE UV');
    const led=piloto(g,'Indicador externo do intertravamento',.022,.180,1.275,.297);
    disco(g,'Base do botão do gabinete',.042,.019,.277,1.275,.297,C.cinza);
    botao=disco(g,'Botão de demonstração do gabinete UV',.033,.025,.277,1.275,.315,C.inox,'tinta');
    for(const py of [.393,.615,.837]){
      caixa(g,'Bandeja interna sem vidro',.613,.019,.417,0,py,-.010,C.inox,'metal');
      for(const x of [-.284,.284])caixa(g,'Trilho fixo da bandeja',.031,.047,.433,x,py-.012,-.011,C.cinza,'metal');
      caixa(g,'Borda dobrada da bandeja',.598,.029,.018,0,py+.009,.201,C.cinza,'metal');
    }
    for(const s of [-1,1])caixa(g,'Assento de vedação do gabinete',.026,1.043,.025,s*.323,.665,.277,C.borracha);
    for(const py of [.139,1.180])caixa(g,'Travessa da vedação',.668,.022,.025,0,py,.277,C.borracha);
    const porta=grupo(g,'Dobradiça do gabinete',-.351,.662,.309);
    const cxP=.349;
    caixa(porta,'Folha opaca sem visor',.687,1.021,.043,cxP,0,.005,C.gelo,'metal');
    caixa(porta,'Rebaixo opaco da porta',.625,.943,.021,cxP,0,.030,C.inox,'metal');
    caixa(porta,'Chapa escovada do rebaixo',.580,.902,.010,cxP,0,.042,C.gelo,'metal');
    for(const py of [-.342,.342]){
      caixa(g,'Braço de dobradiça fixo',.060,.070,.045,-.357,.662+py,.297,C.cinza,'metal');
      cil(porta,'Pino da dobradiça',.019,.092,0,py,.008,C.inox);
    }
    for(const py of [-.117,.117])caixa(porta,'Pé do puxador',.038,.033,.063,.578,py,.065,C.cinza,'metal');
    caixa(porta,'Puxador lateral isolado',.044,.275,.044,.578,0,.100,C.escuro);
    const ferrolho=caixa(g,'Ferrolho visual',.055,.044,.037,.341,.558,.288,C.ambar,'metal');
    for(const x of [.076,.623])for(const py of [-.408,.409])parafuso(porta,x,py,.048);
    let bloqueado=false;
    return ({abertura,abrir,ativo})=>{
      porta.rotation.y=-abertura*1.62;
      const fechada=abertura<.015&&!abrir;
      if(!ativo)bloqueado=false;
      else if(!fechada)bloqueado=true;
      const ligado=ativo&&fechada&&!bloqueado;
      ferrolho.position.x=ligado?.321:.342;
      g.userData.uvIndicadorAtivo=ligado;
      g.userData.uvIntertravado=!fechada||bloqueado;
      // Indicador branco/cinza em espera; roxo somente com a folha fechada.
      led(ligado?C.lilas:!fechada||bloqueado?C.ambar:C.cinza,ligado?.64:!fechada?.19:0);
      atualizarVisor(ligado?'TRAVA ATIVA':!fechada?'PORTA ABERTA':bloqueado?'REARME':'EM ESPERA',
        ligado?'#d8c1ff':!fechada||bloqueado?'#ffc782':'#a0dac8');
    };
  }
  function posto(){
    apoio(g,.910,.524);
    for(const s of [-1,1]){
      caixa(g,'Perfil da bancada',.043,.667,.052,s*.367,.454,.177,C.inox,'metal');
      caixa(g,'Perfil traseiro da bancada',.043,.667,.052,s*.367,.454,-.184,C.inox,'metal');
      barra(g,'Travessa de suporte',.014,[s*.367,.366,-.182],[s*.367,.366,.177],C.inox);
    }
    caixa(g,'Contraventamento da bancada',.759,.055,.045,0,.371,-.184,C.cinza,'metal');
    caixa(g,'Fundo real da cuba',.634,.024,.389,-.087,.768,.006,C.inox,'metal');
    cxBorda(.663,.098,.040,-.087,.806,-.169);
    cxBorda(.663,.098,.040,-.087,.806,.183);
    for(const x of [-.403,.229])cxBorda(.043,.096,.344,x,.809,.007);
    function cxBorda(w,h,d,x,y,z){return caixa(g,'Parede lateral da cuba',w,h,d,x,y,z,C.inox,'metal');}
    for(const s of [-1,1]){
      caixa(g,'Aba dobrada da cuba',.696,.022,.043,-.087,.866,.008+s*.190,C.inox,'metal');
      caixa(g,'Bainha lateral da cuba',.034,.022,.388,-.087+s*.336,.866,.008,C.inox,'metal');
    }
    caixa(g,'Bancada seca com borda',.203,.046,.428,.336,.844,.007,C.gelo);
    caixa(g,'Painel contra respingo',.890,.387,.036,0,1.061,-.209,C.gelo,'metal');
    caixa(g,'Arremate superior do painel',.899,.025,.054,0,1.265,-.209,C.inox,'metal');
    aroHorizontal(g,'Aro do ralo',.060,-.122,.783,.027,C.cinza);
    cil(g,'Ralo escuro rebaixado',.046,.009,-.122,.780,.027,C.sombra);
    for(const x of [-.024,0,.024])caixa(g,'Fenda do ralo',.008,.009,.047,-.122+x,.783,.027,C.cinza);
    const curva=new T.CatmullRomCurve3([
      [-.137,.884,-.151],[-.137,1.079,-.151],[-.137,1.167,-.104],[-.137,1.168,.034],[-.137,1.111,.071]
    ].map(p=>new T.Vector3(...p)));
    por(g,'Tubo curvo da torneira',new T.TubeGeometry(curva,36,.021,16,false),1,1,1,0,0,0,C.inox,'metal');
    cil(g,'Base encaixada da torneira',.044,.031,-.137,.888,-.153,C.cinza);
    cil(g,'Bico da torneira',.028,.031,-.137,1.107,.071,C.cinza);
    const placa=visor(g,-.277,1.055,-.178,.236,.103,'HIGIENE');
    const luz=piloto(g,'Estado da estação de higiene',.014,.079,1.103,-.180);
    caixa(g,'Suporte do dispensador',.149,.313,.036,.310,1.055,-.171,C.cinza);
    caixa(g,'Cartucho opaco do dispensador',.145,.230,.109,.310,1.078,-.104,C.branco);
    caixa(g,'Frente do dispensador',.132,.212,.020,.310,1.082,-.043,C.gelo);
    caixa(g,'Saída curta do dispensador',.063,.028,.042,.310,.944,-.045,C.escuro);
    const acionador=botao=caixa(g,'Acionador da estação de higiene',.088,.056,.018,.310,1.003,-.031,C.ambar);
    const cano=grupo(g,'Água ilustrativa da torneira',-.137,1.090,.071);
    const fio=cil(cano,'Fio de água preso ao bico',.012,.290,0,-.146,0,C.azulAgua,'agua');
    const respingo=grupo(g,'Gotículas opcionais na cuba',-.137,.797,.071);respingo.userData.efeitoOpcional=true;
    const gotas=Array.from({length:7},(_,i)=>por(respingo,'Gota cenográfica','esfera',.011,.021,.011,
      Math.cos(i)*.035,.022,Math.sin(i)*.035,C.azulAgua,'agua'));
    return ({t,ativo,efeitos})=>{
      cano.visible=ativo;
      fio.scale.x=ativo?.0105+.0015*Math.sin(t*11):.012;
      fio.scale.z=fio.scale.x;
      placa(ativo?'TORNEIRA ABERTA':'EM ESPERA');
      luz(ativo?C.verde:C.cinza,ativo?.48:0);
      acionador.position.z=ativo?-.037:-.031;
      respingo.visible=ativo&&efeitos;
      if(respingo.visible)gotas.forEach((o,i)=>{
        const fase=((t*2.3+i*.142)%1+1)%1;
        const r=.021+fase*.067,a=i*2.39;
        o.position.set(Math.cos(a)*r,.009+Math.sin(fase*Math.PI)*.040,Math.sin(a)*r);
      });
    };
  }
  const fn={'filtro-hepa':hepa,'cabine-uv':cabine,'posto-higiene':posto}[id]();
  let curso=0;
  function atualizar({t=0,dt=1/30,ativo=false,aberto=false,efeitos=true}={}){
    const numerico=typeof aberto==='number';
    const alvo=numerico?T.MathUtils.clamp(aberto||0,0,1):aberto?1:0;
    if(numerico)curso=alvo;
    else{
      curso+=(alvo-curso)*(1-Math.exp(-8.2*T.MathUtils.clamp(Number(dt)||0,0,.25)));
      if(Math.abs(curso-alvo)<.003)curso=alvo;
    }
    fn({t:Number.isFinite(t)?t:0,abertura:curso,abrir:alvo>.005,ativo:!!ativo,efeitos:efeitos!==false});
  }
  atualizar();
  refinarModelo('hig-'+id,g,(aberto,t,ativo)=>atualizar({aberto,t,ativo}),[botao]);
  return {g,atualizar,botao};
}
