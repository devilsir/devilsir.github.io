
import * as T from '../../vendor/three.module.js';
import { estadoOperacaoFarmacia } from './farmacia_operacao.js';
import { materialMaquina, caixaMaquina, cilindroMaquina } from './acabamento_maquinas.js';
import { refinarModelo } from './detalhes_maquinas.js';

const COL={verde:0x345d55,salvia:0x729287,escuro:0x314944,aluminio:0xb4c3bc,aro:0x748e84,
  madeira:0xb08b62,marfim:0xf0e8d6,cobre:0xc29967,violaceo:0x8f8b9a};
const TIPOS=[
  {nome:'HORIZONTE',linha:'Coleção de vitrine',cor:0xded6be,tinta:0x655e63,forma:0},
  {nome:'FOLHA',linha:'Amostra de embalagem',cor:0xbfd4b9,tinta:0x3d6856,forma:0},
  {nome:'LÚMEN',linha:'Edição ilustrativa',cor:0xe3cdb8,tinta:0x996244,forma:1},
  {nome:'TRAMA',linha:'Item cenográfico',cor:0xc5d6d9,tinta:0x436571,forma:2},
  {nome:'MARÉ',linha:'Coleção de vitrine',cor:0xb9d1d5,tinta:0x536d84,forma:0},
  {nome:'TERRA',linha:'Amostra de embalagem',cor:0xd9bda9,tinta:0x98614f,forma:1},
  {nome:'ROSA',linha:'Edição ilustrativa',cor:0xd8bbc5,tinta:0x825f71,forma:0},
  {nome:'ALVA',linha:'Item cenográfico',cor:0xe3e0c9,tinta:0x7b8061,forma:2},
];
export const COLECAO_FARMACIA_3D = Object.freeze(TIPOS.map(({nome,linha})=>Object.freeze({nome,linha})));
const tinta=n=>'#'+n.toString(16).padStart(6,'0');
const grupo=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g;};
const SEGMENTOS_FRASCOS=20;
const meios=new Map();
const meioCilindro=(w,h)=>{const k=Math.round(w*2000)+','+Math.round(h*2000);if(!meios.has(k))meios.set(k,cilindroMaquina(w/2,h).clone().scale(.5,1,.5));return meios.get(k);};

export function criarModelosFarmacia(){
  const formas={
    cubo:new T.BoxGeometry(1,1,1),cil:new T.CylinderGeometry(.5,.5,1,SEGMENTOS_FRASCOS),
    esfera:new T.SphereGeometry(.5,28,18),anel:new T.TorusGeometry(.45,.050,10,48),
    bisel:new T.CylinderGeometry(.39,.5,1,20),
  };
  const materiais=new Map();
  function material(cor,op='fosco'){
    const chave=cor+':'+op;
    if(!materiais.has(chave)){
      materiais.set(chave,op==='vidro'?materialMaquina(cor,'vidro',{opacity:.18}):op==='metal'?materialMaquina(cor,'metal')
        :op==='led'?materialMaquina(cor,'luz',{emissiveIntensity:.62}):materialMaquina(cor,'pintado'));
    }
    return materiais.get(chave);
  }
  function por(g,forma,x,y,z,w,h,d,cor,op='fosco',rx=0,ry=0,rz=0){
    // Caixas e cilindros saem com a quina torneada na medida real; o raio aqui é meia largura.
    const geo=forma==='cubo'?caixaMaquina(w,h,d):forma==='cil'&&Math.abs(w-d)<1e-5?meioCilindro(w,h):typeof forma==='string'?formas[forma]:forma;
    const o=new T.Mesh(geo,cor?.isMaterial?cor:material(cor,op));
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
    o.castShadow=false;g.add(o);return o;
  }
  const cx=(...a)=>por(a.shift(),'cubo',...a),cil=(...a)=>por(a.shift(),'cil',...a),anel=(...a)=>por(a.shift(),'anel',...a);
  function tubo(g,lista,r,cor){
    const curva=new T.CatmullRomCurve3(lista.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(curva,30,r,12,false);
    return por(g,geo,0,0,0,1,1,1,cor,'metal');
  }
  const instMat=new T.MeshStandardMaterial({roughness:.67});
  function inst(g,forma,lista,nome){
    if(!lista.length)return;
    const m=new T.InstancedMesh(formas[forma],instMat,lista.length), o=new T.Object3D(),c=new T.Color();
    lista.forEach(([x,y,z,w,h,d,t],i)=>{
      o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();
      m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHex(t));
    });
    m.computeBoundingSphere();m.name=nome;g.add(m);return m;
  }

  let mapaEtiqueta=null, matEtiqueta=null;
  function materialEtiqueta(){
    if(matEtiqueta)return matEtiqueta;
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
      const ctx=canvas.getContext('2d');
      if(ctx){
        TIPOS.forEach((tipo,i)=>{
          const x=i%4*128,y=Math.floor(i/4)*128;
          ctx.fillStyle=tinta(tipo.cor);ctx.fillRect(x,y,128,128);
          ctx.fillStyle=tinta(tipo.tinta);ctx.fillRect(x+4,y+6,120,32);
          ctx.fillStyle='#f6efe3';ctx.textAlign='center';ctx.font='700 15px system-ui';
          ctx.fillText(tipo.nome,x+64,y+26,112);
          ctx.fillStyle=tinta(tipo.tinta);ctx.font='700 10px system-ui';
          ctx.fillText(tipo.linha,x+64,y+53,115);ctx.font='9px system-ui';
          ctx.fillText('EXPOSIÇÃO • SEM USO',x+64,y+73,111);
          for(let j=0;j<20;j++)ctx.fillRect(x+24+j*4,y+87,j%4===0?2:1,18-(j%3)*3);
          ctx.fillStyle=tinta(tipo.tinta);ctx.fillRect(x+14,y+115,100,2);
        });
        mapaEtiqueta=new T.CanvasTexture(canvas);mapaEtiqueta.colorSpace=T.SRGBColorSpace;mapaEtiqueta.anisotropy=4;
      }
    }
    matEtiqueta=new T.MeshStandardMaterial({color:mapaEtiqueta?0xffffff:0xd8cea9,map:mapaEtiqueta,roughness:.79});
    return matEtiqueta;
  }

  function produtos(g,layout,nome='Embalagens de exposição fictícias'){
    const caixas=[],frascos=[],pontas=[],etq=[],uv=[],idx=[];
    const faixa=(y,h,i,colunas,ponto)=>{
      const l=i%4/4+.002,r=(i%4+1)/4-.002,t=1-Math.floor(i/4)/2-.004,b=t-.492;
      const y0=y-h/2,y1=y+h/2;
      for(let j=0;j<colunas.length;j++){
        const u=l+(r-l)*colunas[j], a=etq.length/3, [x,z]=ponto(colunas[j]);
        etq.push(x,y0,z,x,y1,z);uv.push(u,b,u,t);
        if(j)idx.push(a-2,a,a+1,a-2,a+1,a-1);
      }
    };
    const plana=(x,y,z,w,h,i)=>faixa(y,h,i,[0,1],u=>[x+w*(u-.5),z]);
    const curva=(x,y,z,raio,h,i,s)=>{
      // Cortar nos vértices reais do cilindro mantém toda a faixa sobre as faces, não apenas as pontas.
      const passo=2*Math.PI/SEGMENTOS_FRASCOS, arco=2.24, inicio=-arco/2, fim=arco/2;
      const colunas=[0];
      for(let ang=Math.ceil(inicio/passo)*passo;ang<fim;ang+=passo)colunas.push((ang-inicio)/arco);
      colunas.push(1);
      const apotema=(raio+.00042*s)*Math.cos(passo/2);
      faixa(y,h,i,colunas,u=>{
        const ang=inicio+arco*u;
        const centro=(Math.floor(ang/passo)+.5)*passo;
        const r=apotema/Math.cos(ang-centro);
        return [x+r*Math.sin(ang),z+r*Math.cos(ang)];
      });
    };
    for(const [x,y,z,s,id] of layout){
      const i=((id%TIPOS.length)+TIPOS.length)%TIPOS.length,t=TIPOS[i];
      if(t.forma===0){
        const w=.163*s,h=(.197+(i%3)*.024)*s,d=.145*s;
        caixas.push([x,y+h/2,z,w,h,d,t.cor],[x,y+h-.013*s,z,w+.008*s,.019*s,d+.007*s,t.tinta]);
        plana(x,y+h*.473,z+d/2+.00034*s,w*.932,h*.851,i);
      }else{
        const w=.124*s,h=(t.forma===1?.164:.205)*s;
        frascos.push([x,y+h/2,z,w,h,w,t.cor]);
        if(t.forma===1){
          frascos.push([x,y+h+.020*s,z,w*1.05,.051*s,w*1.05,t.tinta]);
        }else{
          pontas.push([x,y+h+.020*s,z,w,.040*s,w,t.cor]);
          frascos.push([x,y+h+.052*s,z,w*.55,.056*s,w*.55,t.tinta]);
          pontas.push([x,y+h+.086*s,z,w*.36,.020*s,w*.36,t.tinta]);
        }
        curva(x,y+h*.48,z,w/2,h*.68,i,s);
      }
    }
    inst(g,'cubo',caixas,nome+' · caixas');
    inst(g,'cil',frascos,nome+' · frascos');
    inst(g,'bisel',pontas,nome+' · aplicadores');
    if(etq.length){
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(etq,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
      const m=new T.Mesh(geo,materialEtiqueta());m.name='Rótulos fictícios da coleção';g.add(m);
    }
  }

  function painel(g,x,y,z,w,h,titulo){
    cx(g,x,y,z-.026,w+.045,h+.046,.049,COL.escuro,'metal');
    let ctx=null,textura=null;
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=216;
      ctx=canvas.getContext('2d');
      if(ctx){textura=new T.CanvasTexture(canvas);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=3;}
    }
    const mat=new T.MeshBasicMaterial({color:textura?0xffffff:0x507e70,map:textura,toneMapped:false});
    const o=por(g,new T.PlaneGeometry(w,h),x,y,z,1,1,1,mat);o.name='Visor · '+titulo;
    let cache='';
    function exibir(linha,sub,estado='normal'){
      const chave=[linha,sub,estado].join('|');if(chave===cache)return;
      cache=chave;o.userData.estadoVisual=estado;o.userData.statusVisual=linha;
      const destaque=estado==='aberto'?'#d8ba79':estado==='ativo'?'#a2e3bd':'#a3c7b7';
      if(!ctx){mat.color.set(estado==='aberto'?0xc99c62:estado==='ativo'?0x8ccda8:0x507e70);return;}
      ctx.fillStyle='#1e3e37';ctx.fillRect(0,0,512,216);
      ctx.strokeStyle='#668777';ctx.lineWidth=5;ctx.strokeRect(6,6,500,204);
      ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#b7d1c7';
      ctx.font='700 24px system-ui';ctx.fillText(titulo,28,43,458);
      ctx.fillStyle=destaque;ctx.font='700 33px system-ui';ctx.fillText(linha,28,108,455);
      ctx.fillStyle='#eadfca';ctx.font='20px system-ui';ctx.fillText(sub,28,167,455);
      ctx.fillStyle=destaque;ctx.fillRect(28,190,150,4);
      textura.needsUpdate=true;
    }
    exibir('Exibição didática','Cenografia do campus');
    return {obj:o,exibir};
  }

  function botao(g,x,y,z,cor,nome,w=.122){
    const base=cx(g,x,y,z-.022,w+.037,.138,.057,COL.escuro,'metal');
    base.name='Moldura · '+nome;
    const tecla=cx(g,x,y,z+.017,w,.100,.073,cor,'led');
    tecla.name=nome;tecla.userData.zOriginal=tecla.position.z;
    return tecla;
  }

  // Dimensões e origem do balcão são as mesmas no campus e na vitrine 3D.
  function balcaoFarmacia(p){
    const g=grupo(p,'Balcão de atendimento da farmácia');
    const corpo=0x345b50, moldura=0x5a7263, madeira=0xb38c62, bronze=0xc6a477, marfim=0xe5dec9;
    const topo=.992;
    const pe=cx(g,0,.057,0,2.012,.114,.730,0x304440);
    pe.name='Rodapé recuado';
    const carca=cx(g,0,.512,0,2.070,.796,.784,corpo);
    carca.name='Carcaça do balcão';
    cx(g,0,.897,0,2.094,.058,.809,moldura);
    const tampo=cx(g,0,.956,0,2.148,.072,.866,marfim);
    tampo.name='Tampo do caixa';
    cx(g,0,.914,0,2.146,.018,.861,0xb9ad91);
    // Moldura com o painel de madeira todo contido entre frisos.
    cx(g,0,.419,.404,1.894,.501,.035,0x6c5240);
    for(const y of [.171,.671])cx(g,0,y,.431,1.93,.039,.028,madeira);
    for(const x of [-.949,.949])cx(g,x,.42,.430,.046,.492,.028,madeira);
    inst(g,'cubo',Array.from({length:17},(_,i)=>[(i-8)*.107,.422,.432,.060,.456,.026,i%3===0?0xc39b6b:madeira]),'Ripas fixadas ao painel do balcão');
    const frente=painel(g,0,.773,.433,1.20,.119,'ATENDIMENTO');
    frente.exibir('FARMÁCIA','GALERIA DIDÁTICA');
    // Atrás, gavetas embutidas do lado do operador. Não atravessam o tampo.
    for(const x of [-.527,.527]) {
      cx(g,x,.508,-.397,.975,.604,.024,moldura);
      for(const y of [.356,.651]){
        cx(g,x,y,-.417,.916,.252,.031,0x6f8a78);
        cx(g,x,y+.043,-.444,.184,.022,.030,bronze,'metal');
        for(const dx of [-.066,.066])cx(g,x+dx,y+.043,-.430,.019,.024,.036,bronze,'metal');
      }
    }
    return {raiz:g,...caixaFarmacia(g,topo)};
  }

  function caixaFarmacia(g,topo=.992){
    const a=grupo(g,'Caixa cenográfico e dispensador de comprovante',0,topo,0);
    const metal=COL.aro, grafite=0x34413f, cobre=0xbd9868, vidro=0x385a52;
    // Monitor + braço fixados a uma base, com passagens de cabo nos pés.
    const baseTela=cx(a,-.363,.026,-.167,.423,.052,.322,grafite,'metal');
    baseTela.name='Base do monitor apoiada no tampo';
    cx(a,-.363,.063,-.171,.190,.045,.160,metal,'metal');
    cx(a,-.363,.145,-.178,.097,.148,.091,grafite,'metal');
    cx(a,-.363,.212,-.192,.190,.074,.102,metal,'metal');
    const inclinacao=grupo(a,'Monitor com moldura',-.363,.313,-.153);
    inclinacao.rotation.x=-.122;
    cx(inclinacao,0,0,-.020,.558,.312,.054,grafite);
    const tela=painel(inclinacao,0,.006,.015,.493,.253,'ATENDIMENTO DIGITAL');
    cx(inclinacao,.221,-.137,.018,.022,.008,.006,0x78b697,'led');
    tubo(a,[[-.353,.221,-.217],[-.407,.107,-.232],[-.490,.025,-.270],[-.583,.017,-.303]],.007,grafite).name='Cabo do monitor ancorado';

    // Impressora: o papel passa pelo vão entre duas abas, sem atravessar a tampa.
    const pr=grupo(a,'Impressora térmica com boca de saída',.590,0,-.177);
    cx(pr,0,.012,0,.276,.024,.252,metal,'metal');
    cx(pr,0,.056,-.006,.268,.084,.246,grafite);
    cx(pr,0,.141,-.018,.268,.053,.227,0x577064);
    for(const x of [-.117,.117])cx(pr,x,.109,.104,.028,.035,.041,grafite);
    cx(pr,0,.087,.117,.219,.020,.020,metal,'metal');
    cx(pr,0,.125,.118,.221,.012,.022,grafite);
    cx(pr,.090,.172,-.043,.029,.006,.016,0x83b99d,'led');
    const comprovante=cx(pr,0,.105,.13,.166,.005,.03,COL.marfim);
    comprovante.name='Comprovante de vitrine retrátil';
    const tinta=grupo(pr,'Linhas do comprovante',0,.109,0);
    for(let i=0;i<5;i++)cx(tinta,0,0,0,i===0?.106:.085,.001,.003,0x768175);

    const pin=grupo(a,'Maquininha de cartão apoiada',-.774,0,.210);
    cx(pin,0,.017,0,.252,.034,.212,grafite);
    const teclado=grupo(pin,'Painel de pagamento inclinado',0,.068,-.008);
    teclado.rotation.x=.22;
    cx(teclado,0,-.011,0,.220,.082,.195,metal,'metal');
    cx(teclado,0,.032,-.046,.172,.010,.074,vidro);
    cx(teclado,0,.038,-.049,.099,.003,.010,0x99c4aa,'led');
    for(const x of [-.055,0,.055])for(const [i,z] of [.004,.032,.060].entries())
      cx(teclado,x,.033,z,.027,.007,.017,i===2?0x92ac8d:0xbac9b8);
    tubo(a,[[-.785,.039,.106],[-.778,.014,-.006],[-.68,.012,-.213],[-.551,.021,-.249]],.006,grafite).name='Cabo da maquininha';

    const coluna=grupo(a,'Comando fixado ao balcão',-.049,0,.245);
    cx(coluna,0,.015,0,.239,.030,.183,grafite,'metal');
    cx(coluna,0,.078,-.031,.184,.116,.098,0x495e56);
    const abrir=botao(coluna,0,.096,.018,0x729f87,'Abrir painel da farmácia',.144);

    const scanner=grupo(a,'Leitor com vidro embutido',.245,0,.199);
    cx(scanner,0,.016,0,.229,.032,.201,grafite,'metal');
    cx(scanner,0,.031,0,.170,.012,.152,vidro);
    for(const x of [-.095,.095])cx(scanner,x,.034,0,.018,.017,.187,metal,'metal');
    const luzScan=cx(scanner,0,.040,.015,.135,.004,.010,0xce7466,'led');
    luzScan.name='Iluminação visual do leitor';luzScan.visible=false;

    const amostra=grupo(a,'Bandeja e frasco de demonstração',.847,0,.219);
    cx(amostra,0,.011,0,.269,.022,.276,0x60766d);
    for(const x of [-.123,.123])cx(amostra,x,.030,0,.023,.025,.276,metal,'metal');
    for(const z of [-.127,.127])cx(amostra,0,.030,z,.232,.025,.023,metal,'metal');
    produtos(amostra,[[0,.022,0,.71,3]],'Exemplo sobre o balcão');
    return {
      abrir,tela,
      atualizar(v,t){
        t=Number.isFinite(t)?t:0;
        abrir.position.z=abrir.userData.zOriginal-.012*v;
        const extra=.015+.160*v;
        comprovante.scale.z=extra;
        comprovante.position.z=.122+extra/2;
        tinta.children.forEach((linha,i)=>{
          const z=.037+i*.026;
          linha.visible=z<extra-.008;
          linha.position.z=.122+z;
        });
        luzScan.visible=v>.035;
        if(luzScan.visible)luzScan.position.z=.052*Math.sin(t*8)*v;
      },
    };
  }

  function dispositivo(p,id){
    const g=grupo(p,'Cenografia interna · '+id,0,.537,0);
    let mover=null,efeito=null;
    const grafite=0x263e3b, escovado=0x9aada7, borracha=0x34453f;
    const nomes={
      biorreator:['SEÇÃO','Proteção aberta','Vista da câmara'],
      purificacao:['CARTUCHOS','Módulos visíveis','Vista dos módulos'],
      liofilizador:['CÂMARA','Câmara aberta','Vista da câmara'],
      controle:['AMOSTRAS','Bandeja aberta','Vista das amostras'],
      frio:['VITRINE','Porta aberta','Vista dos frascos'],
    };
    function encaixes(pai, pontos, nome){
      inst(pai,'cil',pontos.map(([x,y,z])=>[x,y,z,.026,.012,.026,escovado]),nome);
    }
    function pega(pai,x,y,z,w,vertical=false){
      const metal=COL.cobre;
      for(const lado of [-1,1]){
        cx(pai,x+(vertical?0:lado*w*.35),y+(vertical?lado*w*.35:0),z-.025,
          vertical?.030:.025,vertical?.025:.029,.056,metal,'metal');
      }
      const h=cx(pai,x,y,z,vertical?.026:w,vertical?w:.026,.029,metal,'metal');
      h.name='Puxador preso à moldura';
    }
    function consoleLocal(x,y,z,w=.260,h=.112){
      const [nome]=nomes[id];
      const conjunto=grupo(g,'Console de exposição · '+nome,x,y,z);
      const tela=painel(conjunto,0,0,0,w,h,nome);
      const piloto=new T.MeshStandardMaterial({color:0x437764,emissive:0x6ebf9c,emissiveIntensity:.12,roughness:.36});
      const led=cx(conjunto,-w*.34,-h*.68,-.005,.022,.012,.009,piloto);
      led.name='Piloto do equipamento';
      const sinais=[];
      for(let i=0;i<5;i++){
        const l=new T.MeshStandardMaterial({color:0x6d8277,emissive:0x77cea9,emissiveIntensity:0,roughness:.38});
        cx(conjunto,(i-2)*w*.103,-h*.68,.009,.017,.012,.012,l).name='Segmento de andamento';
        sinais.push(l);
      }
      return {tela,piloto,sinais};
    }
    let status=null,agitador=null;
    const esp=COL.aluminio,frio=COL.aro;
    const metalInterno=()=>materialMaquina(0xb9c6c4,'corte');
    const janela=(pai,x,y,z,w,h)=>por(pai,new T.PlaneGeometry(w,h),x,y,z,1,1,1,0xb9d2ca,'vidro');
    if(id==='biorreator'){
      // Corte didático: parede traseira, partes mecânicas ilustrativas e sem controles de processo.
      cx(g,0,.047,-.014,1.119,.094,.546,COL.escuro,'metal');
      encaixes(g,[[-.502,.098,.201],[.501,.098,.201],[-.502,.098,-.233],[.501,.098,-.233]],'Fixações no chassi');
      cx(g,.364,.339,-.041,.290,.487,.416,grafite,'metal');
      cx(g,.364,.588,-.040,.292,.020,.416,frio,'metal');
      status=consoleLocal(.363,.484,.190,.226,.133);
      inst(g,'cubo',Array.from({length:5},(_,i)=>[.363,.197+i*.028,.172,.206,.010,.019,0x789b90]),'Grelha rebaixada do console');
      const eixo=-.127, centroZ=-.073;
      const meia=new T.CylinderGeometry(.280,.280,.615,36,1,true,Math.PI/2,Math.PI);
      por(g,meia,eixo,.442,centroZ,1,1,1,metalInterno()).name='Câmara traseira do biorreator em corte';
      for(const [y,h,d,cor] of [[.119,.039,.574,frio],[.146,.020,.574,esp],[.748,.020,.578,frio],[.768,.023,.598,esp]]){
        cil(g,eixo,y,centroZ,d,h,d,cor,'metal').name='Flange assentada no corpo';
      }
      const perfilTampa=[[0,.778],[.289,.778],[.286,.797],[.257,.818],[.204,.835],[.146,.843],[.065,.850],[0,.850]];
      const calota=new T.LatheGeometry(perfilTampa.map(([r,y])=>new T.Vector2(r,y)),40);
      por(g,calota,eixo,0,centroZ,1,1,1,esp,'metal').name='Tampa superior abaulada com encaixe na flange';
      for(let i=0;i<8;i++){
        const ang=(i+.5)*Math.PI/4,x=eixo+Math.sin(ang)*.280,z=centroZ+Math.cos(ang)*.280;
        cil(g,x,.799,z,.022,.030,.022,frio,'metal').name='Fixador da tampa superior';
      }
      for(const x of [eixo-.273,eixo+.273]){
        cx(g,x,.446,centroZ,.024,.581,.037,frio,'metal').name='Perfil vertical da borda do corte';
      }
      cil(g,eixo,.855,centroZ,.205,.030,.205,frio,'metal').name='Colar de apoio do cabeçote';
      cil(g,eixo,.904,centroZ,.154,.071,.154,COL.escuro,'metal').name='Cabeçote superior encaixado na tampa';
      cil(g,eixo,.944,centroZ,.146,.014,.146,escovado,'metal').name='Acabamento do cabeçote';
      cil(g,eixo,.746,centroZ,.105,.055,.105,grafite,'metal').name='Fixação interna do eixo';
      const a=grupo(g,'Agitador ilustrativo preso ao cabeçote',eixo,.150,centroZ);
      cil(a,0,.290,0,.041,.585,.041,escovado,'metal').name='Eixo central contínuo';
      for(const y of [.197,.382]){
        cil(a,0,y,0,.090,.043,.090,frio,'metal').name='Cubo preso ao eixo';
        for(let i=0;i<3;i++){
          const pá=grupo(a,'Braço do agitador',0,y,0);pá.rotation.y=i*2*Math.PI/3;
          cx(pá,.099,0,0,.148,.024,.064,escovado,'metal').rotation.x=.34;
        }
      }
      agitador=a;
      // A proteção acompanha o semicírculo frontal. Ao abrir, moldura,
      // visor e puxador saem juntos pela dobradiça presa ao batente.
      const r=.289,px=eixo-r,py=.448;
      mover=grupo(g,'Porta de inspeção didática',px,py,centroZ);
      const arco=(raio,altura)=>new T.CylinderGeometry(raio,raio,altura,36,1,true,-Math.PI/2,Math.PI);
      const visorCurvo=por(mover,arco(r,.540),r,.004,0,1,1,1,0xa9cac7,'vidro');
      visorCurvo.name='Visor curvo da proteção frontal';visorCurvo.renderOrder=3;
      const arosBorda=new Map();
      for(const [y,h,c,n] of [[-.280,.035,frio,'Aro inferior curvo'],[-.258,.013,borracha,'Vedação inferior curva'],[.283,.033,frio,'Aro superior curvo'],[.262,.012,borracha,'Vedação superior curva']]){
        por(mover,arco(r+.007,h),r,y,0,1,1,1,material(c,'metal')).name=n;
        // A pequena dobra metálica dá espessura visível ao aro aberto.
        if(!arosBorda.has(c))arosBorda.set(c,materialMaquina(c,'corte'));
        por(mover,new T.RingGeometry(r-.012,r+.007,36,1,0,Math.PI),r,y,0,1,1,1,arosBorda.get(c),'metal',Math.PI/2).name='Borda dobrada do aro';
      }
      for(const x of [0,r*2])
        cx(mover,x,0,.008,.023,.562,.037,frio,'metal').name='Montante da proteção curva';
      for(const y of [-.182,.185]){
        cx(g,px+.010,py+y,-.029+centroZ,.047,.071,.079,grafite,'metal').name='Dobradiça fixada ao batente';
        cil(g,px,py+y,centroZ,.028,.074,.028,escovado,'metal').name='Eixo fixo da dobradiça';
        cx(mover,.017,y,.012,.039,.037,.052,frio,'metal').name='Aba móvel da dobradiça';
      }
      cx(g,eixo+r-.004,py-.027,centroZ-.014,.055,.093,.052,grafite,'metal').name='Batente do fecho';
      for(const y of [-.054,.050]){
        cx(mover,.557,y,.059,.035,.031,.092,frio,'metal').name='Montante do puxador preso ao visor';
      }
      cx(mover,.557,-.002,.105,.026,.133,.026,COL.cobre,'metal').name='Puxador da proteção curva';
      tubo(g,[[.222,.132,-.113],[.144,.135,-.119],[.103,.163,-.119],[.090,.220,-.119]],.014,escovado).name='Conexão presa ao corpo e ao console';
      cil(g,eixo,.713,centroZ,.299,.026,.299,frio,'metal').name='Aro interno da iluminação';
      efeito=cil(g,eixo,.697,centroZ,.243,.010,.243,0xc3db99,'led');
      efeito.name='Luz superior da câmara';efeito.visible=false;
    }else if(id==='purificacao'){
      cx(g,0,.055,0,1.125,.108,.590,COL.escuro,'metal');
      cx(g,0,.435,-.211,1.064,.727,.062,COL.aro,'metal');
      cx(g,0,.791,-.029,1.047,.069,.391,esp,'metal');
      cx(g,0,.840,-.031,1.098,.029,.404,grafite,'metal');
      cx(g,0,.868,.109,.718,.064,.129,frio,'metal');
      status=consoleLocal(0,.880,.182,.375,.066);
      encaixes(g,[[-.48,.827,.111],[.48,.827,.111]],'Fixações da tampa dos cartuchos');
      for(const y of [.156,.517,.705])cx(g,-.548,y,.247,.048,.060,.097,grafite,'metal');
      for(const x of [-.521,.521])cx(g,x,.440,0,.048,.709,.530,COL.aro,'metal');
      const paredeCartucho=new T.CylinderGeometry(.071,.071,.517,24,1,true);
      for(const [i,x] of [-.310,.006,.318].entries()){
        por(g,paredeCartucho,x,.418,.031,1,1,1,0xbac8b8,'vidro').name='Camisa transparente do cartucho '+(i+1);
        for(const y of [.143,.687])cil(g,x,y,.030,.171,.061,.173,esp,'metal');
        for(let j=0;j<6;j++)cil(g,x,.246+j*.059,.033,.109,.019,.109,[0x91aaa0,0xbabf98,0xbfa989][i]);
        cil(g,x,.114,.030,.198,.022,.200,grafite,'metal');
        cx(g,x,.421,-.138,.078,.272,.115,grafite,'metal');
        for(const y of [.254,.591])cx(g,x,y,-.056,.101,.020,.081,escovado,'metal');
        for(const y of [.255,.591])
          anel(g,x,y,.031,.168,.168,.105,escovado,'metal',Math.PI/2);
        const guia=tubo(g,[[x,.712,.030],[x,.744,.030],[x,.757,-.046],[x,.757,-.135]],.018,escovado);
        guia.name='Conexão superior do cartucho '+(i+1);
        cx(g,x,.751,-.145,.051,.042,.077,frio,'metal');
      }
      mover=grupo(g,'Proteção transparente dos módulos',-.550,.438,.272);
      // O fechamento é uma grade leve, não outra camada de vidro sobre os cartuchos.
      for(const y of [-.325,.325])cx(mover,.54,y,.014,1.090,.032,.049,frio,'metal');
      for(const x of [.015,1.071])cx(mover,x,0,.011,.029,.641,.039,frio,'metal');
      for(const x of [.207,.516,.828])cx(mover,x,0,.013,.016,.635,.023,escovado,'metal');
      cx(mover,.54,-.061,.015,1.051,.016,.023,escovado,'metal').name='Travessa da grade de retenção';
      pega(mover,1.071,0,.054,.155,true);
      efeito=cx(g,0,.741,.109,.865,.014,.125,0x92c4aa,'led');efeito.visible=false;
    }else if(id==='liofilizador'){
      cx(g,0,.052,0,1.082,.103,.581,COL.escuro,'metal');
      cx(g,-.110,.348,-.239,.748,.611,.112,esp,'metal');
      for(const x of [-.386,.167])cx(g,x,.158,-.020,.061,.135,.376,grafite,'metal');
      cx(g,-.109,.675,-.102,.748,.045,.307,frio,'metal');
      for(const x of [-.389,.171])cx(g,x,.620,-.176,.090,.071,.145,grafite,'metal');
      cx(g,.366,.613,-.015,.283,.046,.412,grafite,'metal');
      status=consoleLocal(.366,.498,.211,.224,.128);
      for(const y of [.232,.500])cx(g,-.413,y,.231,.055,.068,.068,grafite,'metal');
      const tubo=new T.CylinderGeometry(.288,.288,.455,40,1,true);
      por(g,tubo,-.122,.371,-.040,1,1,1,metalInterno(), 'metal',Math.PI/2);
      for(const z of [-.260,.205])anel(g,-.122,.369,z,.672,.672,.501,esp,'metal');
      for(const y of [.241,.353,.464]){
        cx(g,-.122,y,-.015,.423,.026,.366,COL.marfim);
        for(const x of [-.327,.083])cx(g,x,y+.013,-.015,.014,.028,.367,escovado,'metal');
        cx(g,-.122,y+.013,.167,.423,.019,.016,frio,'metal');
      }
      produtos(g,[[-.220,.366,.083,.31,4],[-.061,.366,.095,.33,0]],'Peças cenográficas na câmara');
      mover=grupo(g,'Porta circular de inspeção',-.415,.367,.257);
      cil(mover,.293,0,0,.598,.017,.599,0xbed9d8,'vidro',Math.PI/2).name='Visor circular selado da câmara';
      anel(mover,.292,0,.021,.667,.671,.591,esp,'metal');
      pega(mover,.559,0,.052,.172,true);
      cx(g,.368,.355,-.018,.268,.514,.398,COL.verde,'metal');
      inst(g,'cubo',Array.from({length:6},(_,i)=>[.366,.250+i*.019,.184,.192,.008,.022,0x72948a]),'Ventilação frontal do gabinete');
      efeito=cil(g,-.122,.369,-.254,.427,.020,.431,0xabd9bd,'led',Math.PI/2);efeito.visible=false;
    }else if(id==='controle'){
      cx(g,0,.046,0,1.072,.094,.547,COL.escuro,'metal');
      for(const x of [-.423,.426])cx(g,x,.240,-.100,.085,.330,.366,frio,'metal');
      cx(g,0,.389,-.113,.903,.096,.326,esp,'metal');
      cx(g,0,.420,-.015,.886,.041,.151,grafite,'metal');
      status=consoleLocal(.156,.421,.071,.295,.094);
      for(const x of [-.333,.333]){
        cx(g,x,.129,.075,.049,.033,.428,frio,'metal');
        cx(g,x,.148,.075,.016,.022,.439,escovado,'metal');
      }
      cx(g,0,.289,-.255,.849,.343,.060,frio,'metal');
      mover=grupo(g,'Bandeja de amostras cenográficas',0,.166,.072);
      cx(mover,0,.047,0,.839,.066,.373,COL.marfim);
      cx(mover,0,.065,.190,.838,.045,.035,frio,'metal');
      for(const x of [-.407,.407])cx(mover,x,.081,0,.021,.034,.373,escovado,'metal');
      pega(mover,0,.058,.240,.212);
      for(const x of [-.268,-.092,.083,.268]){
        cil(mover,x,.084,.043,.144,.014,.144,borracha);
        cil(mover,x,.126,.043,.110,.083,.110,0xbccec3);
        cil(mover,x,.179,.043,.123,.027,.122,COL.verde,'metal');
        for(const [i,y] of [.106,.128,.150].entries())cx(mover,x+.009,y,.098,i===1?.030:.021,.004,.002,0x608174);
      }
      cx(g,0,.347,.093,.789,.020,.074,grafite,'metal');
      efeito=cx(g,0,.333,.094,.772,.010,.036,0x94c2b3,'led');efeito.visible=false;
    }else{
      cx(g,0,.052,0,.868,.103,.574,COL.escuro,'metal');
      cx(g,0,.698,-.262,.855,1.292,.035,frio,'metal');
      for(const x of [-.411,.411])cx(g,x,.704,-.016,.067,1.330,.541,esp,'metal');
      for(const y of [.104,1.345])cx(g,0,y,-.014,.868,.073,.541,esp,'metal');
      cx(g,0,1.415,-.013,.884,.083,.541,grafite,'metal');
      status=consoleLocal(.135,1.417,.268,.330,.062);
      inst(g,'cubo',Array.from({length:5},(_,i)=>[-.244,1.391+i*.012,.262,.157,.005,.010,frio]),'Grelha acima da porta');
      const layout=[];
      for(const [i,y] of [.209,.531,.871,1.171].entries()){
        cx(g,0,y-.018,-.056,.755,.035,.451,COL.marfim);
        cx(g,0,y-.007,.172,.761,.021,.022,frio,'metal');
        for(const x of [-.343,.343])cx(g,x,y-.030,-.053,.048,.032,.435,borracha);
        for(const [j,x] of [-.252,-.086,.085,.253].entries())
          layout.push([x,y,.011,.620,(j+i*3)%TIPOS.length]);
      }
      produtos(g,layout,'Produtos inertes dentro da vitrine');
      mover=grupo(g,'Porta envidraçada do armário',-.441,.715,.252);
      janela(mover,.439,0,.003,.773,1.167).name='Vidro encaixado na porta da vitrine fria';
      for(const y of [-.599,.599])cx(mover,.445,y,.008,.873,.064,.067,esp,'metal');
      for(const x of [0,.864])cx(mover,x,0,.007,.057,1.239,.064,esp,'metal');
      pega(mover,.860,-.061,.065,.308,true);
      for(const y of [-.405,.415]){
        cx(g,-.429,.715+y,.222,.059,.080,.093,borracha,'metal');
        cx(mover,-.018,y,-.006,.051,.079,.074,frio,'metal');
      }
      for(const x of [-.292,.294])cx(g,x,.012,0,.108,.023,.443,borracha);
      efeito=cx(g,-.359,.700,.088,.017,1.098,.017,0x9ec7bc,'led');efeito.visible=false;
    }
    const [,nomeAberto,nota]=nomes[id];
    let ultimo='';
    efeito.material=efeito.material.clone();
    function atualizar(v,t,ativo,{abrindo=false,efeitos=true}={}){
      const {rodando,bloqueio,inspecao:aberto}=estadoOperacaoFarmacia(id,v,ativo,abrindo);
      if(id==='controle')mover.position.z=.072+.221*v;
      else mover.rotation.y=-v*(id==='biorreator'?1.28:id==='frio'?1.18:id==='purificacao'?1.06:1.25);
      if(rodando&&agitador)agitador.rotation.y=2.8*t;
      efeito.visible=rodando||aberto;
      efeito.material.emissiveIntensity=rodando?.73+(efeitos?.20*Math.sin(t*3):0):.17;
      const estado=rodando?'ativo':aberto?'aberto':'normal';
      const assinatura=estado+(bloqueio?'|pausa':'');
      if(assinatura!==ultimo){
        ultimo=assinatura;
        status.tela.exibir(bloqueio?'Pausa na inspeção':rodando?'Demonstração ativa':aberto?nomeAberto:'Em exposição',nota,estado);
        status.piloto.color.set(aberto?0xba9258:0x437764);
        status.piloto.emissive.set(aberto?0xffbc72:0x6ebf9c);
        g.userData.estadoVisual=estado;
      }
      status.piloto.emissiveIntensity=bloqueio?.34:rodando?.72+.25*Math.sin((t??0)*4):.12;
      const etapa=((Math.floor(t*5)%5)+5)%5;
      status.sinais.forEach((m,i)=>{
        m.color.setHex(bloqueio?0xb69060:rodando?0x76b59c:0x556f64);
        m.emissiveIntensity=rodando?(i===etapa?1.31:.28):0;
      });
      g.userData.estadoOperacao=bloqueio?'pausada':rodando?'ligada':aberto?'inspecao':'desligada';
    }
    atualizar(0,0,false);
    refinarModelo('mini-'+id,g,(v,t,ativo)=>atualizar(v,t,ativo));
    return {g,mover,atualizar};
  }
  return {COL,cx,cil,anel,por,tubo,inst,produtos,painel,botao,balcaoFarmacia,caixaFarmacia,dispositivo};
}

