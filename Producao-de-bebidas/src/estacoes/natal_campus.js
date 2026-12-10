import * as T from '../../vendor/three.module.js';

export const PRACA_NATAL=[9.0,16.5,2.55,7.75];
const ar=[12.3,4.9], treno=[15.05,4.02];
const renas=[[10.03,4.12],[10.90,3.56]];
export const BENGALAS_NATAL=[[-26.25,13.28],[-14.5,13.23],[-5.36,7.63],[4.55,7.37],[16.75,7.66],[20.97,7.04],[29.5,12.7],[33.93,12.79]];
export const OBSTACULOS_NATAL=[
  [10.89,13.70,3.5,6.25],[10.66,12.52,6.25,6.96],[14.04,16.01,3.12,4.93],
  ...renas.map(([x,z])=>[x-.48,x+.48,z-.34,z+.34]),
  ...BENGALAS_NATAL.map(([x,z])=>[x-.22,x+.22,z-.22,z+.22]),
];
const coberturasFallback=[];
const base=new T.Vector3(0,1,0);
const saia=[
  [.77,.30],[.87,.94],[.95,1.37],[1.055,1.52],[1.16,1.50],[1.37,1.28],[1.54,1.10],
  [1.65,1.24],[1.77,1.31],[1.88,1.27],[2.10,1.06],[2.23,.91],
  [2.35,1.00],[2.47,1.08],[2.59,1.04],[2.78,.86],[2.92,.74],
  [3.04,.82],[3.17,.89],[3.29,.84],[3.47,.69],[3.60,.57],
  [3.72,.64],[3.86,.70],[3.98,.65],[4.15,.51],[4.27,.41],
  [4.39,.47],[4.53,.52],[4.66,.47],[4.82,.36],[4.96,.27],
  [5.065,.30],[5.19,.33],[5.30,.28],[5.46,.19],[5.62,.084],[5.74,.015],
];
const TAU=Math.PI*2;
const raioSaia=(y,a)=>{
  const i=saia.findIndex(p=>p[0]>=y);
  const r0=i<=0 ? saia[i===0?0:saia.length-1][1]
    :T.MathUtils.lerp(saia[i-1][1],saia[i][1],T.MathUtils.smoothstep(y,saia[i-1][0],saia[i][0]));
  const forma=.027*Math.sin(7*a+y*1.6)+.024*Math.cos(5*a-y*1.1)+.013*Math.sin(11*a-y*.89);
  return r0*(1+forma*T.MathUtils.smoothstep(5.80-y,0,.70));
};
function copaNatal(){
  // A continuous exterior with blended, curved tier skirts, not intersecting cones.
  const pts=[],cores=[],faces=[],N=96,H=164;
  const escura=new T.Color(0x1a4334),clara=new T.Color(0x487653),c=new T.Color();
  for(let j=0;j<=H;j++){
    const y=T.MathUtils.lerp(saia[0][0],saia.at(-1)[0],j/H);
    for(let i=0;i<=N;i++){
      const a=i*TAU/N,r=raioSaia(y,a);
      const dif=raioSaia(y+.022,a)-raioSaia(y-.022,a);
      const n=.47+.115*Math.cos(a+1.12)+.080*Math.sin(7*a+y*2.2)
        +.055*Math.cos(16*a-y*3.0)+.10*Math.sin(y*14.4+Math.sin(a*6)*.63)-.19*Math.tanh(dif*8);
      pts.push(r*Math.cos(a),y,r*Math.sin(a));
      c.copy(escura).lerp(clara,T.MathUtils.clamp(n,.08,.93));
      cores.push(c.r,c.g,c.b);
      const k=j*(N+1)+i;
      if(i<N&&j<H)faces.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
    }
  }
  // Fold the underside inward to meet the real trunk and close the very top.
  const baixo=pts.length/3,alto=baixo+1;
  pts.push(0,saia[0][0],0,0,saia.at(-1)[0],0);
  for(const c of [escura,clara])cores.push(c.r,c.g,c.b);
  for(let i=0;i<N;i++)faces.push(baixo,i,i+1,alto,H*(N+1)+i+1,H*(N+1)+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  g.setIndex(faces);g.computeVertexNormals();
  const normal=g.getAttribute('normal');
  for(let j=0;j<=H;j++){
    const i=j*(N+1),k=i+N;
    const n=new T.Vector3().fromBufferAttribute(normal,i).add(new T.Vector3().fromBufferAttribute(normal,k)).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);normal.setXYZ(k,n.x,n.y,n.z);
  }
  g.computeBoundingSphere();
  return g;
}
export function montarNatalCampus(pai,{coberturas=coberturasFallback,expositor=false}={}){
  const raiz=new T.Group();raiz.name='Vila de Natal • árvore, trenó e renas';pai.add(raiz);
  const material=(dados={})=>new T.MeshStandardMaterial({roughness:.78,...dados});
  const registros=new Map(), recursos=new Set(), mundo=new T.Vector3();
  const m=new T.Matrix4(), p=new T.Vector3(), q=new T.Quaternion(), s=new T.Vector3(), r=new T.Euler(), cor=new T.Color();
  const geos={
    caixa:new T.BoxGeometry(1,1,1),bola:new T.SphereGeometry(1,10,7),poste:new T.CylinderGeometry(1,1,1,8),
    laço:new T.TorusGeometry(1,.145,7,20),led:new T.SphereGeometry(1,7,5),base:new T.CylinderGeometry(1,1,1,56),
  };
  const ac=[0xfde8aa,0xe94d50,0x99eeab,0x88bcff], metal=material({metalness:.6,roughness:.28}), fosco=material();
  const folhagem=material({roughness:.86,vertexColors:true}), lisa=new T.MeshBasicMaterial({toneMapped:false});
  const ornamento=material({roughness:.23,metalness:.42}), papel=material({roughness:.67}), fitaMat=material({roughness:.42,metalness:.18});
  ornamento.name='Bolas e ganchos da árvore'; papel.name='Caixas de presente apoiadas'; fitaMat.name='Fitas e laços dos presentes';
  for(const mat of [metal,fosco,folhagem,lisa,ornamento,papel,fitaMat])recursos.add(mat);
  function parte(tipo,mat,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,rot){
    const chave=tipo+':'+mat.id;
    if(!registros.has(chave))registros.set(chave,{tipo,mat,partes:[]});
    p.set(x,y,z);s.set(w,h,d);q.copy(rot??q.setFromEuler(r.set(rx,ry,rz)));
    registros.get(chave).partes.push({m:m.compose(p,q,s).clone(),c});
  }
  const cx=(...a)=>parte('caixa',fosco,...a);
  const bola=(...a)=>parte('bola',fosco,...a);
  const luz=(x,y,z,raio,c)=>parte('led',lisa,x,y,z,raio,raio*.94,raio,c);
  const cordao=(a,b,raio,c,mat=fosco)=>{
    const x=new T.Vector3(...a),y=new T.Vector3(...b),lin=y.clone().sub(x),meio=x.clone().lerp(y,.5);
    const rot=new T.Quaternion().setFromUnitVectors(base,lin.clone().normalize());
    parte('poste',mat,meio.x,meio.y,meio.z,raio,lin.length(),raio,c,0,0,0,rot);
  };
  const [x,z]=ar, tampo=.147;
  parte('base',fosco,x,.042,z,1.575,.17,1.575,0x66514a);
  parte('base',fosco,x,.1295,z,1.556,.035,1.556,0xf0e6d1);
  parte('base',metal,x,.111,z,1.58,.025,1.58,0xb79762);
  parte('poste',fosco,x,.521,z,.158,.763,.158,0x74523a);
  const folGeometry=copaNatal(), folhas=new T.Mesh(folGeometry,folhagem);
  folhas.name='Copa natalina · saias arredondadas';
  folhas.userData.neveSuperficie='copa';
  folhas.position.set(x,0,z);folhas.receiveShadow=true;raiz.add(folhas);recursos.add(folGeometry);
  const estrelas=new T.Shape();
  for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?.17:.39;estrelas[i===0?'moveTo':'lineTo'](Math.cos(a)*rr,Math.sin(a)*rr);}
  estrelas.closePath();
  const estrelaMat=material({color:0xf5ca62,emissive:0xba862a,emissiveIntensity:.35,metalness:.48,roughness:.28});
  const estrela=new T.Mesh(new T.ExtrudeGeometry(estrelas,{depth:.080,bevelEnabled:true,bevelSegments:2,bevelSize:.018,bevelThickness:.018,steps:1}),estrelaMat);
  estrela.name='Estrela dourada';estrela.position.set(x,6.04,z-.040);estrela.rotation.y=.25;raiz.add(estrela);recursos.add(estrelaMat).add(estrela.geometry);
  cordao([x,5.67,z],[x,5.91,z],.029,0xa77839,metal);

  // Keep every decoration outside the actual foliage envelope. Rings drape
  // below the leafy edge; hanging ornaments are staggered, not on the light cord.
  const bandas=[.99,1.73,2.43,3.13,3.82,4.49,5.14];
  const esferaLayout=[], luzesArvore=[];
  function pontosDaBanda(a,y,ext){const rr=raioSaia(y,a)+ext;return [x+Math.cos(a)*rr,y,z+Math.sin(a)*rr];}
  function semChoque(pt,r,pares,margem=.015){
    return pares.every(([q,s])=>Math.hypot(q[0]-pt[0],q[1]-pt[1],q[2]-pt[2])>s+r+margem);
  }
  function folhagemMax(a,y,rb){
    const d=rb+.015, ad=d/Math.max(.23,raioSaia(y,a)-d);
    let resp=0;
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)resp=Math.max(resp,raioSaia(y+i*d/3,a+j*ad/3));
    return resp;
  }
  for(const [i,h] of bandas.entries()){
    const yGuir=(a)=>h+.033*Math.cos(5*a+i*.83);
    const n=64, leds=[24,22,20,17,14,11,9][i];
    let antes=pontosDaBanda(0,yGuir(0),.029);
    for(let k=1;k<=n;k++){
      const a=k/n*TAU, pt=pontosDaBanda(a,yGuir(a),.029);
      cordao(antes,pt,.008,0x586c51);
      antes=pt;
    }
    for(let j=0;j<leds;j++){
      const a=j/leds*TAU+.16*i, y=yGuir(a)+.018, r=.028+i*.00045;
      const pt=pontosDaBanda(a,y,.055);
      luz(...pt,r,ac[(j+3*i)%4]);
      luzesArvore.push([pt,r]);
    }
  }
  for(const [i,h] of bandas.entries()){
    const qtd=[12,11,10,9,8,7,5][i], paleta=[0xb33942,0xe5b84f,0xe9e0c2,0x89c6b4,0x7eb1d3];
    for(let j=0;j<qtd;j++){
      const a=(j+.30)/qtd*TAU+i*.325;
      const r=[.092,.089,.082,.076,.068,.061,.052][i]*(.88+.12*((j+i)%3)/2);
      const y=h-.169-(j%2)*.033;
      const rad=folhagemMax(a,y,r)+r+.019;
      const bolaXY=[x+Math.cos(a)*rad,y,z+Math.sin(a)*rad];
      if(!semChoque(bolaXY,r,esferaLayout)||!semChoque(bolaXY,r,luzesArvore))continue;
      esferaLayout.push([bolaXY,r]);
      const [aX,bY,aZ]=bolaXY;
      const alturaGancho=h+.052, raizGancho=pontosDaBanda(a,alturaGancho,-.015);
      const joelho=[aX,alturaGancho+.012,aZ], fecho=[aX,bY+r*.91,aZ];
      cordao(raizGancho,joelho,.009,0x908349,ornamento);
      cordao(joelho,fecho,.008,0xa28d53,ornamento);
      parte('poste',ornamento,aX,bY+r*.91,aZ,r*.274,r*.29,r*.274,0xd9b879);
      parte('bola',ornamento,aX,bY,aZ,r,r*.99,r,paleta[(2*j+i)%paleta.length]);
    }
  }

  const embrulhos=[0x963341,0x286051,0x365b79,0xc88d4f,0x824952];
  function presente(x,z,w,h,y,c=0,angulo=0){
    const d=w*(c%2?.81:.89), corPapel=embrulhos[c%embrulhos.length], fita=c%2?0xeac879:0xfae1a6;
    const lidar=Math.min(.039,h*.15), miolo=h-lidar;
    const cos=Math.cos(angulo),sin=Math.sin(angulo);
    function caixaP(mat,dx,dy,dz,a,b,c,cor){
      parte('caixa',mat,x+cos*dx+sin*dz,y+dy,z-sin*dx+cos*dz,a,b,c,cor,0,angulo,0);
    }
    caixaP(papel,0,miolo/2,0,w,miolo,d,corPapel);
    caixaP(papel,0,h-lidar*.5,0,w+.014,lidar,d+.014,corPapel);
    for(const lado of [-1,1]){
      caixaP(fitaMat,0,miolo*.50,lado*(d*.5+.002),w*.17,miolo,.006,fita);
      caixaP(fitaMat,lado*(w*.5+.002),miolo*.50,0,.006,miolo,d*.16,fita);
      caixaP(fitaMat,0,h-lidar*.50,lado*(d*.5+.009),w*.17,lidar,.006,fita);
      caixaP(fitaMat,lado*(w*.5+.009),h-lidar*.50,0,.006,lidar,d*.16,fita);
    }
    caixaP(fitaMat,0,h+.004,0,w*.17,.008,d+.021,fita);
    caixaP(fitaMat,0,h+.008,0,w+.021,.008,d*.16,fita);
    caixaP(fitaMat,0,h+.018,0,w*.082,.025,d*.085,fita);
    for(const lado of [-1,1]){
      const dx=lado*w*.107;
      parte('laço',fitaMat,x+cos*dx,y+h+.035,z-sin*dx,w*.122,.038,w*.104,fita,
        Math.PI/2-.23,angulo,-lado*.24);
    }
  }
  const medidas=[[.42,.27],[.31,.46],[.37,.36],[.41,.25],[.32,.36],[.39,.47],[.36,.30],[.44,.38],[.30,.30],[.39,.43],[.34,.33]];
  for(const [i,[w,h]] of medidas.entries()){
    const a=i/medidas.length*TAU+.15;
    const r=1.13+(i%3)*.027;
    presente(x+r*Math.cos(a),z+r*Math.sin(a),w,h,tampo,i,(i+.2)*TAU/medidas.length+.35);
  }
  // Trenó: assento e encosto, patins contínuos e travessas apoiadas.
  {
    const [x,z]=treno;
    cx(x,.38,z,1.34,.15,.78,0x9e303a);cx(x,.50,z+.07,1.24,.085,.55,0x652b33);
    cx(x,.76,z+.37,1.34,.53,.125,0xab3543,.10);
    cx(x,.98,z+.37,1.37,.055,.148,0xe5b45e,.10);
    for(const l of [-1,1]){
      cx(x+l*.65,.65,z,.11,.49,.82,0xa53540,0,0,l*.025);
      cx(x+l*.65,.888,z,.14,.062,.84,0xe4b157);
      const X=x+l*.55;
      const pts=[[X,.045,z+.64],[X,.043,z+.34],[X,.046,z-.47],[X,.079,z-.63],[X,.16,z-.77],[X,.32,z-.83],[X,.49,z-.81]];
      for(let j=1;j<pts.length;j++)cordao(pts[j-1],pts[j],.042,0xbc9357,metal);
      for(const dz of [-.29,.30])cordao([X,.075,z+dz],[X,.39,z+dz],.048,0x8c533b,metal);
      [[-.31,.66],[.09,.66],[.43,.69]].forEach(([dz,y])=>luz(x+l*.71,y,z+dz,.046,0xffdea8));
    }
    presente(x-.29,z+.09,.35,.24,.542,4);presente(x+.26,z+.08,.39,.30,.542,1);
  }
  // Renas em arame de LED; as quatro patas tocam o chão.
  const renasVisiveis=expositor?[[9.76,4.25],[10.08,5.88]]:renas;
  for(const [i,[x,z]] of renasVisiveis.entries()){
    const esc=i?.86:1;
    const junta=([a,b,c])=>[x+a*esc,.01+b*esc,z+c*esc];
    function fio(lista,brilho=0xffe2ab){
      const ps=lista.map(junta);
      for(let j=1;j<ps.length;j++){
        const a=ps[j-1],b=ps[j];cordao(a,b,.012,0x9f794c,metal);
        const qtd=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.054));
        for(let k=0;k<qtd;k++){const t=(k+.35)/qtd;luz(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),.022,brilho);}
      }
    }
    for(const lado of [-1,1]){
      const L=lado*.17;
      fio([[-.39,.66,L],[-.30,.91,L],[.24,.92,L],[.40,.70,L],[.21,.60,L],[-.27,.60,L],[-.39,.66,L]]);
      fio([[-.27,.66,L],[-.28,.34,L],[-.32,.02,L],[-.25,.02,L]]);
      fio([[.22,.67,L],[.25,.26,L],[.30,.02,L],[.37,.02,L]]);
      fio([[.18,.89,L],[.38,1.19,L*.65],[.48,1.36,L*.60],[.67,1.29,L*.56],[.63,1.19,L*.60],[.46,1.21,L*.69],[.27,.75,L]]);
      fio([[.45,1.34,L*.66],[.40,1.55,L*1.17],[.29,1.63,L*1.43],[.22,1.75,L*1.51]]);
      fio([[.40,1.55,L*1.17],[.50,1.68,L*1.61],[.53,1.77,L*1.74]]);
      fio([[-.30,.90,L*.68],[-.50,1.03,L*.5]]);
    }
    luz(...junta([.666,1.27,0]),.047,i?0xffba60:0xff4044);
    cx(x-.32,.014,z,.22,.028,.47,0x655c55);cx(x+.34,.014,z,.22,.028,.47,0x655c55);
  }
  const doceMat=material({vertexColors:true});recursos.add(doceMat);
  // No expositor as mesmas oito peças formam uma fileira, sem o espaço
  // entre as dezenas de metros onde aparecem no mapa da partida.
  const bengalas=expositor?BENGALAS_NATAL.map((_,i)=>[9.6+i*.87,7.48]):BENGALAS_NATAL;
  for(const [i,[x,z]] of bengalas.entries()){
    const S=.82+(i%3)*.12, Y=-.037;
    const pts=[[x,Y+.10,z]];
    for(let j=0;j<=18;j++){const a=Math.PI*(1-j/18);pts.push([x+.18*S+Math.cos(a)*.18*S,Y+.88*S+Math.sin(a)*.18*S,z]);}
    const curva=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    const geom=new T.TubeGeometry(curva,60,.058*S,8,false), n=geom.index.count/60;
    for(let j=0;j<60;j+=4)geom.addGroup(j*n,Math.min(4,60-j)*n,Math.floor(j/4)%2);
    // Converter os grupos de material em cor de vértice evita dezenas de draw calls por bengala.
    const g=geom.toNonIndexed(), ptsCor=new Float32Array(g.attributes.position.count*3);
    for(let j=0;j<60;j++){cor.setHex(Math.floor(j/4)%2?0xc13846:0xfff5df);for(let k=j*n;k<(j+1)*n;k++)ptsCor.set([cor.r,cor.g,cor.b],k*3);}
    g.clearGroups();g.setAttribute('color',new T.BufferAttribute(ptsCor,3));geom.dispose();
    const bengala=new T.Mesh(g,doceMat);bengala.name='Bengala doce de Natal';raiz.add(bengala);recursos.add(g);
    parte('base',fosco,x,.021,z,.17,.115,.17,0x796555);
  }
  let pisca, coresOriginais=[];
  for(const {tipo,mat,partes} of registros.values()){
    const inst=new T.InstancedMesh(geos[tipo],mat,partes.length);
    partes.forEach((a,i)=>{inst.setMatrixAt(i,a.m);inst.setColorAt(i,cor.setHex(a.c));});
    inst.name=tipo==='led'?'Pisca-pisca e esculturas em LED':mat===ornamento&&tipo==='bola'
      ?'Bolas de Natal em suportes suspensos':mat===papel?'Presentes em círculo sobre a base':
      mat===fitaMat?'Laços e fitas estreitas':'Decoração natalina agrupada';
    inst.computeBoundingSphere();raiz.add(inst);
    if(tipo==='led'){pisca=inst;coresOriginais=partes.map(a=>a.c);inst.instanceColor.setUsage(T.DynamicDrawUsage);}
  }

  const N=520, seed=new Float32Array(N*3), snowGeo=new T.BufferGeometry();
  let rng=195173;const rnd=()=>((rng=Math.imul(rng,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<seed.length;i++)seed[i]=rnd();
  snowGeo.setAttribute('position',new T.BufferAttribute(seed,3));
  const areas=Array.from({length:10},(_,i)=>new T.Vector4(...(coberturas[i]??[0,0,0,0])));
  const uniforms={tempo:{value:0},areas:{value:areas}};
  const snowMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:
  'uniform float tempo; uniform vec4 areas[10]; varying float vAlpha; void main(){vec3 a=position; float h=fract(a.y-tempo*(.061+a.z*.035)); vec2 c=mod(a.xz*34.+vec2(sin(tempo*.77+a.y*10.)*.65,cos(tempo*.5+a.x*15.)*.53)-cameraPosition.xz+17.,34.)-17.; vec2 w=c+cameraPosition.xz; float ex=1.; for(int i=0;i<10;i++){vec4 b=areas[i]; if(w.x>b.x&&w.x<b.y&&w.y>b.z&&w.y<b.w)ex=0.;} vec4 pt=viewMatrix*vec4(w.x,h*10.+.12,w.y,1.); gl_Position=projectionMatrix*pt; gl_PointSize=clamp((14.+a.y*18.)/max(.78,-pt.z),1.0,6.0); vAlpha=ex*(1.-smoothstep(11.,16.8,length(c)))*smoothstep(0.,.07,h)*(1.-smoothstep(.81,1.,h))*(.56+a.x*.4);}',
  fragmentShader:'varying float vAlpha; void main(){float a=vAlpha*(1.-smoothstep(.13,.49,length(gl_PointCoord-.5))); if(a<.02) discard; gl_FragColor=vec4(.95,.98,1.,a);}'}); 
  const neve=new T.Points(snowGeo,snowMat);neve.name='Neve cenográfica de Natal';neve.frustumCulled=false;neve.raycast=()=>{};raiz.add(neve);
  recursos.add(snowGeo).add(snowMat);
  let passoAnterior=-1,densidade=-1;
  const toque=globalThis.matchMedia?.('(pointer:coarse)');
  return {raiz,obstaculos:OBSTACULOS_NATAL,tick(anim){
    const cam=anim.camera;
    const t=anim.t??0;
    cam?.getWorldPosition(mundo);
    neve.visible=mundo.y>-.10;
    if(neve.visible)uniforms.tempo.value=t;
    const qtd=anim.efeitos==='baixo'?(toque?.matches?105:185):toque?.matches?280:N;
    if(densidade!==qtd){snowGeo.setDrawRange(0,qtd);densidade=qtd;}
    const passo=Math.floor(t*10);
    if(!pisca||passo===passoAnterior||Math.hypot(mundo.x-ar[0],mundo.z-ar[1])>44)return;
    passoAnterior=passo;
    for(let i=0;i<coresOriginais.length;i++)pisca.setColorAt(i,cor.setHex(coresOriginais[i]).multiplyScalar(.67+.33*(.5+.5*Math.sin(t*2.2+i*.51))));
    pisca.instanceColor.needsUpdate=true;
  },dispose(){
    raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    Object.values(geos).forEach(g=>g.dispose());recursos.forEach(o=>o.dispose());raiz.removeFromParent();
  }};
}
