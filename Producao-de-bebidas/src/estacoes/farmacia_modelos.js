
import * as T from '../../vendor/three.module.js';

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
const tinta=n=>'#'+n.toString(16).padStart(6,'0');
const grupo=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g;};
const SEGMENTOS_FRASCOS=20;

export function criarModelosFarmacia(){
  const formas={
    cubo:new T.BoxGeometry(1,1,1),cil:new T.CylinderGeometry(.5,.5,1,SEGMENTOS_FRASCOS),
    esfera:new T.SphereGeometry(.5,14,10),anel:new T.TorusGeometry(.45,.050,7,28),
    bisel:new T.CylinderGeometry(.39,.5,1,20),
  };
  const materiais=new Map();
  function material(cor,op='fosco'){
    const chave=cor+':'+op;
    if(!materiais.has(chave)){
      const propriedades=op==='vidro'?{transparent:true,opacity:.175,roughness:.19,depthWrite:false,side:T.DoubleSide,clearcoat:.4}
        :op==='metal'?{roughness:.31,metalness:.47}
        :op==='led'?{emissive:cor,emissiveIntensity:.62,roughness:.41}
        :{roughness:.68};
      const Construtor=op==='vidro'?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
      materiais.set(chave,new Construtor({color:cor,...propriedades}));
    }
    return materiais.get(chave);
  }
  function por(g,forma,x,y,z,w,h,d,cor,op='fosco',rx=0,ry=0,rz=0){
    const o=new T.Mesh(typeof forma==='string'?formas[forma]:forma,cor?.isMaterial?cor:material(cor,op));
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);
    o.castShadow=false;g.add(o);return o;
  }
  const cx=(...a)=>por(a.shift(),'cubo',...a),cil=(...a)=>por(a.shift(),'cil',...a),anel=(...a)=>por(a.shift(),'anel',...a);
  function tubo(g,lista,r,cor){
    const curva=new T.CatmullRomCurve3(lista.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(curva,18,r,6,false);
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

  function caixaFarmacia(g){
    const a=grupo(g,'Caixa cenográfico e dispensador de comprovante');
    cx(a,-.134,1.011,-.091,.471,.039,.311,COL.aro,'metal');
    cx(a,-.134,1.102,-.119,.075,.172,.075,COL.escuro,'metal');
    const tela=painel(a,-.134,1.265,-.136,.468,.251,'ATENDIMENTO DIGITAL');
    const abrir=botao(a,-.133,1.074,.190,0x729f87,'Abrir painel da farmácia',.155);
    cx(a,.534,1.059,-.106,.259,.153,.202,COL.escuro);
    cx(a,.534,1.077,.003,.188,.027,.051,COL.aro,'metal');
    const comprovante=cx(a,.534,1.087,.012,.158,.018,.179,COL.marfim);
    comprovante.rotation.x=-.055;comprovante.name='Comprovante de vitrine retrátil';
    cx(a,-.712,1.017,.119,.228,.041,.188,COL.escuro);
    cx(a,-.712,1.055,.118,.183,.051,.162,COL.aro,'metal');
    for(const x of [-.771,-.712,-.653])for(const z of [.077,.112,.149])cx(a,x,1.088,z,.024,.008,.022,0xa4b7a7);
    tubo(a,[[-.720,1.042,.027],[-.707,1.011,-.137],[-.537,1.010,-.174],[-.294,1.011,-.174]],.010,COL.escuro);
    const scanner=cx(a,.328,1.017,.158,.212,.028,.186,COL.escuro,'metal');
    const luzScan=cx(a,.323,1.036,.141,.147,.007,.026,0xae745e,'led');
    luzScan.name='Iluminação visual do leitor';luzScan.visible=false;
    produtos(a,[[.843,1.002,.204,.74,3]],'Exemplo sobre o balcão');
    return {
      abrir,tela,
      atualizar(v,t){
        abrir.position.z=abrir.userData.zOriginal-.012*v;
        comprovante.scale.z=.103+.101*v;
        comprovante.position.z=.052+.054*v;
        luzScan.visible=v>.035;
        if(luzScan.visible)luzScan.position.z=.150+.061*Math.sin(t*7)*v;
      },
    };
  }

  function dispositivo(p,id){
    const g=grupo(p,'Cenografia interna · '+id,0,.537,0);
    let mover=null,efeito=null;
    const esp=COL.aluminio,frio=COL.aro;
    const metalInterno=()=>new T.MeshStandardMaterial({color:frio,roughness:.38,metalness:.44,side:T.DoubleSide});
    const janela=(pai,x,y,z,w,h,raio=false)=>raio
      ?cil(pai,x,y,z,w,.025,h,0xbacfd2,'vidro',Math.PI/2)
      :por(pai,new T.PlaneGeometry(w,h),x,y,z,1,1,1,0xb9d2ca,'vidro');
    if(id==='biorreator'){
      // A stylized display case: the contents are inert sculptural pieces and there are no settings.
      cx(g,0,.047,-.014,1.119,.094,.546,COL.escuro,'metal');
      const meia=new T.CylinderGeometry(.280,.280,.633,36,1,true,Math.PI*.44,Math.PI*1.12);
      por(g,meia,-.127,.438,-.073,1,1,1,metalInterno());
      for(const y of [.113,.780]){
        cil(g,-.127,y,-.073,.572,.074,.566,esp,'metal');
        anel(g,-.127,y-.021,-.073,.613,.613,.280,frio,'metal',Math.PI/2);
      }
      for(const x of [-.361,.108])cx(g,x,.423,.061,.046,.601,.078,frio,'metal');
      cil(g,-.127,.838,-.073,.177,.095,.172,COL.escuro,'metal');
      mover=grupo(g,'Porta de inspeção didática',-.386,.432,.193);
      janela(mover,.247,0,.009,.505,.605);
      for(const y of [-.302,.302])cx(mover,.250,y,.008,.527,.026,.051,COL.aro,'metal');
      cx(mover,.511,0,.009,.024,.606,.049,COL.aro,'metal');
      cx(mover,.478,.002,.045,.032,.171,.026,COL.cobre,'metal');
      const a=grupo(g,'Peças inertes em exposição',-.127,.310,-.071);
      cil(a,0,-.117,0,.336,.039,.293,COL.marfim);
      for(const [i,x] of [-.092,.003,.088].entries())por(a,'esfera',x,-.042+i*.032,.033,.167,.129,.146,[0x8cb0a5,0xc49b78,0x84a1a6][i]);
      efeito=por(g,'esfera',-.127,.661,-.069,.260,.071,.260,0xc3db99,'led');efeito.visible=false;
    }else if(id==='purificacao'){
      cx(g,0,.055,0,1.125,.108,.590,COL.escuro,'metal');
      cx(g,0,.435,-.211,1.064,.727,.062,COL.aro,'metal');
      cx(g,0,.791,-.029,1.047,.069,.391,esp,'metal');
      for(const x of [-.521,.521])cx(g,x,.440,0,.048,.709,.530,COL.aro,'metal');
      for(const [i,x] of [-.310,.006,.318].entries()){
        cil(g,x,.418,.031,.142,.517,.142,0xbac8b8,'vidro');
        for(const y of [.143,.687])cil(g,x,y,.030,.171,.061,.173,esp,'metal');
        for(let j=0;j<6;j++)cil(g,x,.246+j*.059,.033,.109,.019,.109,[0x91aaa0,0xbabf98,0xbfa989][i]);
      }
      mover=grupo(g,'Proteção transparente dos módulos',-.550,.438,.272);
      janela(mover,.548,0,.003,1.062,.660);
      for(const y of [-.325,.325])cx(mover,.54,y,.014,1.090,.032,.049,frio,'metal');
      cx(mover,1.054,0,.048,.024,.147,.047,COL.cobre,'metal');
      efeito=cx(g,0,.741,.109,.865,.014,.125,0x92c4aa,'led');efeito.visible=false;
    }else if(id==='liofilizador'){
      cx(g,0,.052,0,1.082,.103,.581,COL.escuro,'metal');
      cx(g,-.110,.348,-.239,.748,.611,.112,esp,'metal');
      const tubo=new T.CylinderGeometry(.288,.288,.455,40,1,true);
      por(g,tubo,-.122,.371,-.040,1,1,1,metalInterno(), 'metal',Math.PI/2);
      for(const z of [-.260,.205])anel(g,-.122,.369,z,.672,.672,.501,esp,'metal');
      for(const y of [.241,.353,.464])cx(g,-.122,y,-.015,.423,.034,.366,COL.marfim);
      produtos(g,[[-.220,.368,-.041,.44,4],[-.061,.368,-.046,.44,0]],'Peças cenográficas na câmara');
      mover=grupo(g,'Porta circular de inspeção',-.415,.367,.257);
      cil(mover,.293,0,0,.610,.032,.614,0xbed9d8,'vidro',Math.PI/2);
      anel(mover,.292,0,.021,.667,.671,.591,esp,'metal');
      cx(mover,.519,.005,.050,.052,.206,.058,COL.escuro,'metal');
      cx(g,.368,.355,-.018,.268,.514,.398,COL.verde,'metal');
      for(const y of [.269,.363,.457])cx(g,.368,y,.188,.140,.048,.029,COL.aro);
      efeito=cil(g,-.122,.369,-.254,.427,.020,.431,0xabd9bd,'led',Math.PI/2);efeito.visible=false;
    }else if(id==='controle'){
      cx(g,0,.046,0,1.072,.094,.547,COL.escuro,'metal');
      for(const x of [-.423,.426])cx(g,x,.240,-.100,.085,.330,.366,frio,'metal');
      cx(g,0,.389,-.113,.903,.096,.326,esp,'metal');
      cx(g,0,.289,-.255,.849,.343,.060,frio,'metal');
      mover=grupo(g,'Bandeja de amostras cenográficas',0,.166,.072);
      cx(mover,0,.047,0,.839,.066,.373,COL.marfim);
      for(const x of [-.268,-.092,.083,.268]){
        cil(mover,x,.116,.043,.119,.093,.119,0xbccec3);
        cil(mover,x,.166,.044,.123,.028,.122,COL.verde,'metal');
      }
      efeito=cx(g,0,.341,.093,.772,.016,.041,0x94c2b3,'led');efeito.visible=false;
    }else{
      cx(g,0,.052,0,.868,.103,.574,COL.escuro,'metal');
      cx(g,0,.698,-.262,.855,1.292,.035,frio,'metal');
      for(const x of [-.411,.411])cx(g,x,.704,-.016,.067,1.330,.541,esp,'metal');
      for(const y of [.104,1.345])cx(g,0,y,-.014,.868,.073,.541,esp,'metal');
      const layout=[];
      for(const [i,y] of [.209,.531,.871,1.171].entries()){
        cx(g,0,y-.018,-.056,.755,.035,.451,COL.marfim);
        for(const [j,x] of [-.252,-.086,.085,.253].entries())
          layout.push([x,y,.011,.620,(j+i*3)%TIPOS.length]);
      }
      produtos(g,layout,'Produtos inertes dentro da vitrine');
      mover=grupo(g,'Porta envidraçada do armário',-.441,.715,.252);
      janela(mover,.439,0,.003,.773,1.167);
      for(const y of [-.599,.599])cx(mover,.445,y,.008,.873,.064,.067,esp,'metal');
      for(const x of [0,.864])cx(mover,x,0,.007,.057,1.239,.064,esp,'metal');
      cx(mover,.794,-.061,.058,.045,.335,.067,frio,'metal');
      efeito=cx(g,-.359,.700,.088,.017,1.098,.017,0x9ec7bc,'led');efeito.visible=false;
    }
    return {
      g,mover,
      atualizar(v,t,ativo){
        if(id==='controle')mover.position.z=.072+.221*v;
        else mover.rotation.y=-v*(id==='frio'?1.18:id==='purificacao'?1.06:1.25);
        if(efeito)efeito.visible=!!ativo||v>.035;
      },
    };
  }
  return {COL,cx,cil,anel,por,tubo,inst,produtos,painel,botao,caixaFarmacia,dispositivo};
}

