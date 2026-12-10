import * as T from '../../vendor/three.module.js';

// Floor marking model for the game, not a specification for a real facility.
// Orientation: +Z faces the corridor; the decal text is read from that side.
const ZONAS={
  protegida:{nome:'ÁREA PROTEGIDA',base:0x839996,chapa:0x829d97,linha:0x6fe4db,fundo:0x143b3d,borda:0xa3bab8,texto:0xe8ffff},
  transicao:{nome:'ÁREA DE TRANSIÇÃO',base:0x808f94,chapa:0x8b9ca2,linha:0xffcf63,fundo:0x4f411f,borda:0xb1bfc0,texto:0xfff3cb},
  apoio:{nome:'APOIO TÉCNICO',base:0x677780,chapa:0x879aa4,linha:0xaed3ee,fundo:0x253b50,borda:0xa2b0b8,texto:0xeaf5ff},
};
const CUBO=new T.BoxGeometry(1,1,1);
const CIRCULAR=new T.CylinderGeometry(1,1,1,18);
const rgb=c=>'#'+c.toString(16).padStart(6,'0');
const escala=(n,p)=>Number.isFinite(Number(n))?Math.max(.66,Math.min(35,Number(n))):p;

export function criarZonaBiosseguranca({largura=3.6,profundidade=3.8,tipo='protegida',ralo=false}={}){
  const key=ZONAS[tipo]?tipo:'apoio';
  const z=ZONAS[key],w=escala(largura,3.6),d=escala(profundidade,3.8);
  const g=new T.Group();
  g.name='Piso e sinalização · '+z.nome;
  Object.assign(g.userData,{tipoZona:key,dimensao:[w,d],entrada:'+Z',unidade:'m'});
  const materiais=new Map();
  function mat(c,uso='piso'){
    const chave=c+':'+uso;
    if(!materiais.has(chave))materiais.set(chave,new T.MeshStandardMaterial({
      color:c,metalness:uso==='metal'?.32:uso==='marca'?.0:.10,
      roughness:uso==='metal'?.68:uso==='marca'?.82:.79,
      ...(uso==='marca'?{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}:{}),
    }));
    return materiais.get(chave);
  }
  const caixa=(n,x,y,zz,sx,sy,sz,c,uso)=>{
    const m=new T.Mesh(CUBO,mat(c,uso));m.name=n;m.position.set(x,y,zz);m.scale.set(sx,sy,sz);g.add(m);return m;
  };
  function lote(nome,quadros,c,uso){
    if(!quadros.length)return;
    const inst=new T.InstancedMesh(CUBO,mat(c,uso),quadros.length),o=new T.Object3D();
    inst.name=nome;
    for(const [i,[x,y,zz,sx,sy,sz]] of quadros.entries()){
      o.position.set(x,y,zz);o.scale.set(sx,sy,sz);o.updateMatrix();inst.setMatrixAt(i,o.matrix);
    }
    inst.instanceMatrix.needsUpdate=true;inst.computeBoundingBox();inst.computeBoundingSphere();g.add(inst);return inst;
  }
  const pisoY=.020,margem=Math.min(.082,w*.075,d*.075);
  caixa('Membrana selada contínua sob o revestimento',0,.008,0,w,.016,d,z.base);
  const dentroW=w-margem*2,dentroD=d-margem*2;
  if(key==='protegida'){
    caixa('Revestimento contínuo fosco da área protegida',0,(.016+pisoY)/2,0,dentroW,pisoY-.016,dentroD,z.chapa);
  }else{
    // Grande painel de utilidade em aço escovado fosco sobre membrana contínua.
    // As juntas estreitas ficam acima da manta selada, sem buracos ou degraus.
    const nx=Math.max(2,Math.ceil(dentroW/1.04)),nz=Math.max(2,Math.ceil(dentroD/1.22));
    const stepX=dentroW/nx,stepZ=dentroD/nz,junta=Math.min(.011,stepX*.05,stepZ*.05);
    const lotes=[[],[],[]];
    for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
      const x=-dentroW/2+stepX*(ix+.5),zz=-dentroD/2+stepZ*(iz+.5),ch=(ix*5+iz*2)%3;
      lotes[ch].push([x,(.016+pisoY)/2,zz,stepX-junta,pisoY-.016,stepZ-junta]);
    }
    for(const [i,a] of lotes.entries()){
      const tom=new T.Color(z.chapa).multiplyScalar([.97,1,.94][i]).getHex();
      lote('Painéis de aço fosco com juntas fechadas '+(i+1),a,tom,'metal');
    }
  }
  // Perimeter: shallow silicone seam and separate inset stainless strips.
  const mm=Math.min(.022,margem*.27),larguraBorda=margem-mm;
  for(const lado of [-1,1]){
    const x=lado*(w/2-margem/2),zz=lado*(d/2-margem/2);
    caixa('Borda inox fosca da membrana',x,.018,0,larguraBorda,.004,d,z.borda,'metal');
    caixa('Borda inox fosca da membrana',0,.018,zz,w-margem*2,.004,larguraBorda,z.borda,'metal');
    caixa('Junta contínua de acabamento',lado*(w/2-margem+mm*.30),.0201,0,mm*.43,.0015,d-margem*2,0x597075);
    caixa('Junta contínua de acabamento',0,.0201,lado*(d/2-margem+mm*.30),w-margem*2,.0015,mm*.43,0x597075);
  }
  const internoX=w/2-margem*1.85,internoZ=d/2-margem*1.78;
  const larguraMarca=Math.min(.031,margem*.49);
  const emprestar=[];
  if(key==='protegida'){
    for(const lado of [-1,1])
      emprestar.push([lado*internoX,.021,0,larguraMarca,.002,Math.max(.18,internoZ*1.72)]);
    for(const x of [-internoX,internoX])
      emprestar.push([x*.82,.021,-internoZ,Math.max(.16,internoX*.39),.002,larguraMarca]);
  }else{
    const n=Math.max(2,Math.round(internoZ*3.6)),passo=internoZ*2/n;
    for(const lado of [-1,1])for(let i=0;i<n;i++){
      emprestar.push([lado*internoX,.021,-internoZ+passo*(i+.5),
        larguraMarca,.002,passo*(key==='transicao'?.48:.69)]);
    }
    if(key==='transicao'){
      const barras=Math.max(3,Math.floor(internoX*5.5)),passoX=internoX*1.7/barras;
      for(let i=0;i<barras;i++)
        emprestar.push([-(barras-1)*passoX/2+i*passoX,.021,-internoZ,passoX*.55,.002,larguraMarca*2]);
    }
  }
  lote('Linhas de limite e marcas de travessia',emprestar,z.linha,'marca');

  const soleiraD=Math.min(.18,d*.15);
  caixa('Soleira contrastante de pouca altura',0,.022,d/2-margem-soleiraD*.54,
    Math.max(.28,dentroW-.021),.004,soleiraD,z.fundo,'marca');
  if(key==='transicao'){
    const n=Math.max(4,Math.round(w*4.3)),sp=(dentroW-.034)/n,quadros=[];
    for(let i=0;i<n;i++)quadros.push([-(n-1)*sp/2+i*sp,.0248,d/2-margem-soleiraD*.54,
      sp*.50,.0012,soleiraD*.17]);
    lote('Traços alternados no limiar de transição',quadros,z.linha,'marca');
  }

  // Geometric arrows remain understandable when CanvasTexture is not available.
  // The dark surrounds distinguish the two lanes even on monochrome screens.
  const bag=Math.min(.51,internoX*.77),passoZ=Math.min(.49,d*.25);
  const xL=-Math.min(.80,internoX*.47),xR=-xL,zSeta=internoZ-passoZ*.74;
  function seta(nome,x,zz,entra){
    const tamanho=Math.min(.30,bag*.75,passoZ*.69),h=tamanho*.55;
    let s=new T.Shape();
    s.moveTo(-h,.105*tamanho);s.lineTo(0,.52*tamanho);s.lineTo(h,.105*tamanho);
    s.lineTo(tamanho*.18,.105*tamanho);s.lineTo(tamanho*.18,-tamanho*.49);
    s.lineTo(-tamanho*.18,-tamanho*.49);s.lineTo(-tamanho*.18,.105*tamanho);s.closePath();
    const m=new T.Mesh(new T.ShapeGeometry(s),mat(entra?z.linha:z.texto,'marca'));
    m.name=nome;m.rotation.x=-Math.PI/2;m.position.set(x,.024,zz);
    if(!entra)m.rotateZ(Math.PI);
    g.add(m);
  }

  // Lettering shares a small raster canvas, generated at mount time from
  // localized text. There are no external image files, light or shadows.
  function etiqueta(nome,legenda,x,zz,ww,dd,simbolo){
    const canvas=globalThis.document?.createElement?.('canvas');
    const ctx=canvas?.getContext?.('2d');
    if(!ctx)return;
    canvas.width=768;canvas.height=192;
    ctx.fillStyle=rgb(z.fundo);ctx.fillRect(0,0,768,192);
    ctx.strokeStyle=rgb(z.linha);ctx.lineWidth=9;ctx.strokeRect(11,11,746,170);
    if(simbolo){
      ctx.strokeStyle=rgb(z.linha);ctx.lineWidth=10;ctx.beginPath();
      if(key==='protegida'){
        ctx.moveTo(85,43);ctx.lineTo(135,65);ctx.lineTo(126,114);ctx.quadraticCurveTo(111,142,85,151);
        ctx.quadraticCurveTo(59,142,44,114);ctx.lineTo(35,65);ctx.closePath();
      }else if(key==='transicao'){
        ctx.moveTo(43,140);ctx.lineTo(85,48);ctx.lineTo(127,140);ctx.closePath();
        ctx.moveTo(85,79);ctx.lineTo(85,111);ctx.moveTo(85,118);ctx.lineTo(85,127);
      }else{
        ctx.rect(38,45,94,103);ctx.moveTo(38,81);ctx.lineTo(132,81);ctx.moveTo(38,115);ctx.lineTo(132,115);
        ctx.moveTo(85,45);ctx.lineTo(85,148);
      }
      ctx.stroke();
    }
    const meio=simbolo?450:384,limite=simbolo?563:704;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=rgb(z.texto);
    ctx.font=simbolo?'700 59px sans-serif':'800 94px sans-serif';
    ctx.fillText(legenda,meio,99,limite);
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
    const m=new T.Mesh(new T.PlaneGeometry(ww,dd),new T.MeshBasicMaterial({
      map:t,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    }));
    m.name=nome;m.rotation.x=-Math.PI/2;m.position.set(x,.026,zz);g.add(m);
  }
  if(w>=1.35&&d>=1.12){
    seta('Seta sólida de entrada',xL,zSeta,true);
    seta('Seta sólida de saída',xR,zSeta,false);
    const dd=Math.min(.16,d*.086),ww=Math.min(.55,w*.29),zz=zSeta-passoZ*.5;
    etiqueta('Texto da faixa de entrada','ENTRADA',xL,zz,ww,dd,false);
    etiqueta('Texto da faixa de saída','SAÍDA',xR,zz,ww,dd,false);
  }
  const nomeW=Math.min(w*.75,1.66),nomeD=Math.min(d*.164,.27);
  etiqueta('Identificação da zona no piso',z.nome,0,-Math.min(d*.17,.57),nomeW,nomeD,true);

  if(ralo&&key==='apoio'&&w>=1.3&&d>=1.3){
    const x=internoX*.72,zz=-internoZ*.61,r=.084;
    const disco=(nome,yy,raio,h,c)=>{
      const m=new T.Mesh(CIRCULAR,mat(c,'metal'));m.name=nome;
      m.position.set(x,yy,zz);m.scale.set(raio,h,raio);g.add(m);
    };
    disco('Aro embutido do ralo técnico fechado',.021,r,.003,0xa9bdc5);
    disco('Tampa rasa assentada no aro',.023,r*.78,.002,0x758e9a);
    const ranhuras=[];
    for(let i=-2;i<3;i++)
      ranhuras.push([x,.0244,zz+i*.018,.082-Math.abs(i)*.009,.001,.005]);
    lote('Gravações rasas da tampa do ralo',ranhuras,0x465a66,'marca');
  }
  return g;
}

