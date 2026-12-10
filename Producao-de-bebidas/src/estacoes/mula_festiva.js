import * as T from '../../vendor/three.module.js';

// Modelo e efeito3D da lenda. A frente acompanha a convenção do campus: −Z.
export function montarMulaFestiva(npc){
  const geos=new Set(),materiais=new Set();
  const Body=new T.Group();Body.name='Corpo da mula';npc.add(Body);
  const incluir=(lista,item)=>(lista.add(item),item);
  const geo=g=>incluir(geos,g);
  const material=m=>incluir(materiais,m);
  const fosco=(color,roughness=.79)=>material(new T.MeshStandardMaterial({color,roughness}));
  const pelo=material(new T.MeshStandardMaterial({vertexColors:true,roughness:.79}));
  const junta=fosco(0x392d37);
  const carv=fosco(0x201b23,.91);
  const brasa=material(new T.MeshStandardMaterial({color:0x5e2d2b,roughness:.89,emissive:0xd13e16,emissiveIntensity:.26}));
  const esfera=geo(new T.SphereGeometry(1,16,10));
  function m(p,n,g,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){
    const o=new T.Mesh(g,mat);o.name=n;o.position.set(x,y,z);o.scale.set(sx,sy,sz);
    o.userData.ignorarRaio=true;p.add(o);return o;
  }
  // Tronco, garupa e pescoço são uma superfície única. A união suavizada
  // é amostrada só na montagem; dois ossos articulam a malha na GPU.
  const fimY=1.641,fimZ=-.789;
  const articulacao=new T.Group();articulacao.name='Inclinação do pescoço';
  articulacao.position.set(0,1.04,-.584);Body.add(articulacao);
  function articular(o){articulacao.add(o);o.position.sub(articulacao.position);return o;}
  const volumes=[
    [.975,-.06,.299,.316,.705,.018],
    [1.005,.49,.283,.320,.378,-.13],
    [1.021,.675,.236,.266,.199,-.26],
    [1.006,-.396,.268,.322,.350,.16],
    [.934,-.652,.221,.277,.220,-.22],
    [1.135,-.605,.214,.327,.210,.39],
    [1.362,-.690,.170,.348,.174,.32],
    [1.511,-.754,.137,.197,.165,.33],
  ].map(([y,z,u,v,w,rot])=>[y,z,u,v,w,Math.cos(rot),Math.sin(rot),Math.min(u,v,w)]);
  const cosCorte=Math.cos(.31),sinCorte=Math.sin(.31);
  function campoMula(x,y,z){
    let campo=2;
    for(const [y0,z0,u,v,w,cs,si,r] of volumes){
      const dy=y-y0,dz=z-z0;
      const d=Math.hypot(x/u,(dy*cs-dz*si)/v,(dy*si+dz*cs)/w)*r-r;
      const h=Math.max(.085-Math.abs(d-campo),0)/.085;
      campo=Math.min(d,campo)-h*h*.02125;
    }
    const corte=(y-fimY)*cosCorte-(z-fimZ)*sinCorte;
    return Math.max(campo,corte+.006);
  }
  const vestir=()=>{
    const p=[],nor=[],cores=[],idx=[], cache=new Map(), verts=[], campo=[];
    const X=19,Y=29,Z=45,minX=-.43,minY=.565,minZ=-1.07,d=.045;
    const color=new T.Color(),dorso=new T.Color(0x392633),flanco=new T.Color(0x694f5d),ventre=new T.Color(0x403039);
    const cantos=[0,1,X,X+1,X*Y,X*Y+1,X*Y+X,X*Y+X+1];
    const tets=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
    for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
      const x=minX+i*d,y=minY+j*d,z=minZ+k*d;
      verts.push([x,y,z]);campo.push(campoMula(x,y,z));
    }
    function aresta(a,b){
      const key=Math.min(a,b)*verts.length+Math.max(a,b);
      if(cache.has(key))return cache.get(key);
      const A=verts[a],B=verts[b],f=campo[a]/(campo[a]-campo[b]),k=p.length/3;
      const x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f,z=A[2]+(B[2]-A[2])*f;
      p.push(x,y,z);
      const e=.004,sx=campoMula(x+e,y,z)-campoMula(x-e,y,z),
        sy=campoMula(x,y+e,z)-campoMula(x,y-e,z),
        sz=campoMula(x,y,z+e)-campoMula(x,y,z-e),len=Math.hypot(sx,sy,sz)||1;
      nor.push(sx/len,sy/len,sz/len);
      color.copy(flanco).lerp(dorso,Math.max(0,sy/len)*.85).lerp(ventre,Math.min(1,Math.max(0,-sy/len)*1.27));
      color.multiplyScalar(.91+.07*Math.sin(z*28+y*17)+.025*Math.cos(z*59-x*39));
      const queimado=T.MathUtils.smoothstep((y-fimY)*cosCorte-(z-fimZ)*sinCorte,-.13,.003);
      if(queimado>0)color.multiplyScalar(1-.49*queimado);
      cores.push(color.r,color.g,color.b);cache.set(key,k);return k;
    }
    function face(a,b,c){
      const A=a*3,B=b*3,C=c*3;
      const u=p[B]-p[A],v=p[B+1]-p[A+1],w=p[B+2]-p[A+2],x=p[C]-p[A],y=p[C+1]-p[A+1],z=p[C+2]-p[A+2];
      if((v*z-w*y)*nor[A]+(w*x-u*z)*nor[A+1]+(u*y-v*x)*nor[A+2]>0)idx.push(a,b,c);
      else idx.push(a,c,b);
    }
    for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
      const v=(k*Y+j)*X+i,cm=cantos.map(o=>campo[v+o]<0);
      if(cm.every(a=>a)||cm.every(a=>!a))continue;
      for(const tet of tets){
        const dentro=[],fora=[];
        for(const l of tet)(cm[l]?dentro:fora).push(v+cantos[l]);
        if(dentro.length===0||fora.length===0)continue;
        if(dentro.length===1)face(...fora.map(q=>aresta(dentro[0],q)));
        else if(fora.length===1)face(...dentro.map(q=>aresta(fora[0],q)));
        else{
          const a=aresta(dentro[0],fora[0]),b=aresta(dentro[0],fora[1]),
            c=aresta(dentro[1],fora[0]),e=aresta(dentro[1],fora[1]);
          face(a,b,e);face(a,e,c);
        }
      }
    }
    const g=geo(new T.BufferGeometry());g.setIndex(idx);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
    return g;
  };
  const bTronco=new T.Bone(),bNeck=new T.Bone();bTronco.add(bNeck);bNeck.position.copy(articulacao.position);Body.add(bTronco);
  const esqueletinho=new T.Skeleton([bTronco,bNeck]);
  function peleContinua(n,g,mat){
    const p=g.getAttribute('position'),i=[],w=[];
    for(let j=0;j<p.count;j++){
      const fator=T.MathUtils.smoothstep(p.getY(j),1.025,1.437)*(1-T.MathUtils.smoothstep(p.getZ(j),-.425,-.140));
      i.push(0,1,0,0);w.push(1-fator,fator,0,0);
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(i,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));
    const o=new T.SkinnedMesh(g,mat);o.name=n;o.frustumCulled=false;o.userData.ignorarRaio=true;Body.add(o);
    Body.updateWorldMatrix(true,true);
    o.bind(esqueletinho);
    return o;
  }
  peleContinua('Tronco e pescoço esculpidos',vestir(),pelo);
  // Crina contínua rente à curva do pescoço, com sulcos em vez de volumes soltos.
  function crinar(){
    const percurso=new T.CatmullRomCurve3([
      new T.Vector3(0,1.603,-.650),new T.Vector3(0,1.520,-.605),new T.Vector3(0,1.437,-.531),
      new T.Vector3(0,1.367,-.426),new T.Vector3(0,1.324,-.290),new T.Vector3(0,1.302,-.145),
      new T.Vector3(0,1.288,-.017),
    ]);
    const g=geo(new T.BufferGeometry()),ps=[],ind=[],cores=[];
    const M=24,N=15,c1=new T.Color(0x29212b),c2=new T.Color(0x5a3a44),cor=new T.Color();
    for(let i=0;i<=M;i++){
      const s=i/M,pos=percurso.getPoint(s),r=(.061-.021*s)*(.18+.82*Math.pow(Math.sin(Math.PI*s),.62));
      for(let j=0;j<N;j++){
        const a=j/N*Math.PI*2;
        const sulco=.84+.15*Math.sin(a*5+i*.23);
        ps.push(Math.cos(a)*r*sulco,pos.y+Math.sin(a)*r*1.12*sulco,pos.z);
        cor.copy(c1).lerp(c2,Math.max(0,Math.sin(a))*.30+.10*Math.sin(i*.52+a*5));
        cores.push(cor.r,cor.g,cor.b);
        if(i<M){
          const k=i*N+j,l=i*N+(j+1)%N;ind.push(k,l,k+N,l,l+N,k+N);
        }
      }
    }
    g.setIndex(ind);g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();
    peleContinua('Crina em mecha contínua',g,pelo);
  }
  crinar();
  const abertura=new T.Group();abertura.name='Colo seccionado';abertura.position.set(0,fimY,fimZ);
  // A abertura oval acompanha o corte do pescoço, com bordo escuro e fundo rebaixado.
  abertura.rotation.x=-.31;articular(abertura);
  const furo=geo(new T.CircleGeometry(1,28));
  m(abertura,'Abertura carbonizada',furo,carv,0,-.006,0,.124,.143,1).rotation.x=-Math.PI*.5;
  const aro=geo(new T.TorusGeometry(1,.121,9,28));
  m(abertura,'Bordo queimado',aro,junta,0,0,0,.128,.144,.105).rotation.x=-Math.PI*.5;
  m(abertura,'Brasa no fundo do colo',esfera,brasa,0,.002,0,.091,.023,.10);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9;
    m(abertura,'Fissura de carvão',esfera,i%3?carv:brasa,Math.cos(a)*.117,.004,Math.sin(a)*.127,.019,.012,.027).rotation.y=a*.55;
  }

  const tail=new T.Group();tail.name='Cauda articulada';tail.position.set(0,1.152,.800);Body.add(tail);
  // Perfil contínuo: raiz encaixada na garupa, sabugo afilado e mechas sobrepostas no tufo.
  const NS=25,NL=12, arestasOscuras=new T.Color(0x2b2028), peloDaRaiz=new T.Color(0x604753);
  const peloClaro=new T.Color(0x48333d), peloEscuro=new T.Color(0x2f242e);
  const cCor=new T.Color(), centro=new T.Vector3(), tanCauda=new T.Vector3();
  const ladoCauda=new T.Vector3(), frenteCauda=new T.Vector3(), proximo=new T.Vector3(), anterior=new T.Vector3();
  const materialCauda=material(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
  const liso=(e0,e1,s)=>{let u=Math.max(0,Math.min(1,(s-e0)/(e1-e0)));return u*u*(3-2*u);};
  function curvarCauda(s,f,t){
    const ponta=Math.pow(s,1.45)*liso(.085,.58,s);
    return f.set(
      ponta*(.159*Math.sin(t*2.15-s*1.85)+.032*Math.sin(t*5.5-s*2.0)),
      -.666*s+.119*Math.sin(Math.PI*s)+.027*ponta*Math.sin(t*2.15-s*1.5),
      .295*Math.sin(s*1.94)+.128*s+.042*ponta*Math.sin(t*4.65-s*1.55)
    );
  }
  function baseCauda(s,t){
    curvarCauda(s,centro,t);
    curvarCauda(Math.max(0,s-.002),anterior,t);
    curvarCauda(s+.002,proximo,t);
    tanCauda.subVectors(proximo,anterior).normalize();
    ladoCauda.set(1,0,0).addScaledVector(tanCauda,-tanCauda.x).normalize();
    frenteCauda.crossVectors(tanCauda,ladoCauda);
  }
  const raioCauda=s=>(.044*(1-.52*s)+.034*Math.exp(-((s-.81)**2)/.013))*(1-.974*liso(.916,1,s));
  function faixaCauda(i){
    const main=i<0,n=main?NS:13,k=main?NL:6,pos=new Float32Array((n+1)*k*3),norm=new Float32Array(pos.length);
    const colors=new Float32Array(pos.length), indices=[],coord=main?0:(i-1.5)*.73;
    for(let j=0;j<=n;j++)for(let a=0;a<k;a++){
      const q=(j*k+a)*3,s=j/n;
      cCor.copy(main?peloDaRaiz:peloClaro).lerp(main?arestasOscuras:peloEscuro,main?liso(.17,.66,s):s*.85);
      cCor.multiplyScalar(.87+.13*(1+Math.cos(a*2.73+s*1.9))*.5);
      colors.set([cCor.r,cCor.g,cCor.b],q);
      if(j<n){
        const u=j*k+a,v=j*k+(a+1)%k;
        indices.push(u,v,u+k,v,v+k,u+k);
      }
    }
    const g=geo(new T.BufferGeometry());
    g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(indices);
    g.boundingSphere=new T.Sphere(new T.Vector3(0,-.37,.27),.69);
    const mesh=m(tail,main?'Sabugo afilado da cauda':'Mecha do tufo',g,materialCauda);
    return {g,mesh,n,k,main,coord,pos,norm,i};
  }
  const cauda=[faixaCauda(-1),faixaCauda(0),faixaCauda(1),faixaCauda(2),faixaCauda(3)];
  function animarCauda(t,baixo){
    for(const {g,mesh,n,k,main,coord,pos,norm,i} of cauda){
      mesh.visible=main||!baixo;if(!mesh.visible)continue;
      for(let j=0;j<=n;j++){
        const u=j/n,s=main?u:.65+u*(.39+i*.016);
        baseCauda(s,t);
        const sClamped=Math.min(1,s),rr=raioCauda(sClamped);
        if(!main){
          // As mechas nascem dentro do tufo e ficam livres só nos últimos centímetros.
          const separa=liso(.17,.91,u),desvio=.030*separa;
          centro.addScaledVector(ladoCauda,Math.cos(coord-1.1)*(rr*.64+desvio))
             .addScaledVector(frenteCauda,Math.sin(coord-1.1)*(rr*.37+desvio*.83));
          centro.y+=.038*separa*Math.sin(i*1.73);
        }
        for(let a=0;a<k;a++){
          const f=a/k*Math.PI*2,cf=Math.cos(f),sf=Math.sin(f);
          const groova=main?1+.07*liso(.5,.72,s)*Math.cos(f*5+s*4):1;
          const r=main?rr*groova:(.012+.002*Math.sin(i))*Math.pow(1-u,.91)+.0007;
          const d=(j*k+a)*3;
          const ax=ladoCauda.x*cf+frenteCauda.x*sf,ay=ladoCauda.y*cf+frenteCauda.y*sf,az=ladoCauda.z*cf+frenteCauda.z*sf;
          pos[d]=centro.x+r*(ladoCauda.x*cf+frenteCauda.x*sf*.81);
          pos[d+1]=centro.y+r*(ladoCauda.y*cf+frenteCauda.y*sf*.81);
          pos[d+2]=centro.z+r*(ladoCauda.z*cf+frenteCauda.z*sf*.81);
          norm[d]=ax;norm[d+1]=ay;norm[d+2]=az;
        }
      }
      g.getAttribute('position').needsUpdate=true;
      g.getAttribute('normal').needsUpdate=true;
    }
  }


  const unhaMat=material(new T.MeshStandardMaterial({vertexColors:true,roughness:.69}));
  function esculpirCasco(){
    const perfil=[[-.051,.81,.78,.014],[-.041,.98,1,0],[-.029,1,1,0],[-.023,.98,.984,.002],
      [.013,.92,.86,.012],[.036,.80,.73,.022],[.043,.706,.64,.028]],N=14;
    const p=[],ind=[],colors=[],cor=new T.Color();
    const clareia=new T.Color(0x5a4b4b),esc=new T.Color(0x2b262f);
    for(let j=0;j<perfil.length;j++)for(let i=0;i<N;i++){
      const [y,w,d,z]=perfil[j],ang=i/N*Math.PI*2,s=Math.sin(ang),c=Math.cos(ang);
      // Pinça dianteira arredondada, talões um pouco mais estreitos e um sulco de crescimento.
      p.push(.077*c*w*(1-.18*Math.max(0,s)),y,z+(s<0?.111:.080)*s*d);
      cor.copy(esc).lerp(clareia,(j===2?.11:j===1?.32:j===3?.15:.22+j*.02)+.12*Math.sin(i*4.8+j*.5));
      colors.push(cor.r,cor.g,cor.b);
      if(j<perfil.length-1){const a=j*N+i,b=j*N+(i+1)%N;ind.push(a,a+N,b,b,a+N,b+N);}
    }
    const A=p.length/3,B=A+1;
    p.push(0,perfil[0][0],.014,0,perfil.at(-1)[0],.028);
    for(let i=0;i<2;i++)colors.push(esc.r,esc.g,esc.b);
    for(let i=0;i<N;i++){
      const k=(i+1)%N,j=(perfil.length-1)*N;
      ind.push(A,i,k,B,j+k,j+i);
    }
    const g=geo(new T.BufferGeometry());g.setIndex(ind);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();return g;
  }
  const gCasco=esculpirCasco();
  const pernaA=new T.Vector3(),pernaD=new T.Vector3(),pernaB=new T.Vector3(),secao=new T.Vector3(),tangente=new T.Vector3();
  const binormal=new T.Vector3(),eixoSecao=new T.Vector3();
  const pernaMat=material(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
  const S_PERNA=16,N_PERNA=12;
  const pernas=[[-1,false],[1,false],[-1,true],[1,true]].map(([s,tras],i)=>{
    const p=new T.Group();p.name=tras?'Perna traseira':'Perna dianteira';npc.add(p);
    const x=s*(tras?.202:.192),z=tras?.561:-.522;
    const g=geo(new T.BufferGeometry()),num=(S_PERNA+1)*N_PERNA*3;
    const pos=new Float32Array(num),norm=new Float32Array(num),idx=[],colors=[];
    const cBase=new T.Color(0x564151),cFim=new T.Color(0x302631),c=new T.Color();
    for(let j=0;j<=S_PERNA;j++)for(let k=0;k<N_PERNA;k++){
      const u=j/S_PERNA;
      c.copy(cBase).lerp(cFim,T.MathUtils.smoothstep(u,.34,.95)).multiplyScalar(1-.17*Math.max(0,Math.sin(k*2.3)));
      colors.push(c.r,c.g,c.b);
      if(j<S_PERNA){
        const a=j*N_PERNA+k,b=j*N_PERNA+(k+1)%N_PERNA;idx.push(a,b,a+N_PERNA,b,b+N_PERNA,a+N_PERNA);
      }
    }
    g.setIndex(idx);g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.boundingSphere=new T.Sphere(new T.Vector3(x,.58,z),.76);
    m(p,'Pata esculpida contínua',g,pernaMat);
    const unha=m(p,'Casco',gCasco,unhaMat,x,.052,z);
    const curva=new T.CatmullRomCurve3(Array.from({length:5},()=>new T.Vector3()));
    return {x,z,tras,g,pos,norm,curva,unha,phase:(i===0||i===3)?0:Math.PI};
  });
  function esculpirPasso(l,peso,hy,hz,jy,jz,fy,fz,k){
    const [top,anca,joelho,quartela,ponta]=l.curva.points;
    top.set(l.x*.66+peso,hy+.157,hz+(l.tras?.011:.075));
    anca.set(l.x+peso,hy-.087,hz+(l.tras?.016:.018));
    joelho.set(l.x+peso*.42,jy,jz);
    quartela.set(l.x*.98,fy+(jy-fy)*.38,fz+(jz-fz)*.38+.014);
    ponta.set(l.x,fy+.021,fz-.024);
    for(let j=0;j<=S_PERNA;j++){
      const u=j/S_PERNA;l.curva.getPoint(u,secao);
      if(j===S_PERNA)pernaA.copy(secao);else l.curva.getPoint(u+.012,pernaA);
      if(j===0)pernaB.copy(secao);else l.curva.getPoint(u-.012,pernaB);
      tangente.subVectors(pernaA,pernaB).normalize();
      eixoSecao.set(1,0,0).addScaledVector(tangente,-tangente.x).normalize();
      binormal.crossVectors(tangente,eixoSecao);
      const formato=[.069,l.tras?.113:.093,.063,.047,.052],part=u*4,pt=Math.min(3,Math.floor(part));
      const r=T.MathUtils.lerp(formato[pt],formato[pt+1],part-pt);
      for(let a=0;a<N_PERNA;a++){
        const ang=a/N_PERNA*Math.PI*2,cf=Math.cos(ang),sf=Math.sin(ang),q=(j*N_PERNA+a)*3;
        pernaD.copy(eixoSecao).multiplyScalar(cf).addScaledVector(binormal,sf).toArray(l.norm,q);
        pernaD.copy(secao).addScaledVector(eixoSecao,r*cf).addScaledVector(binormal,r*sf*(l.tras?1.23:1.11)).toArray(l.pos,q);
      }
    }
    l.g.attributes.position.needsUpdate=true;l.g.attributes.normal.needsUpdate=true;
    l.unha.position.set(l.x,fy,fz-.047);l.unha.rotation.x=k;
  }

  // Abertura escura na base; as camadas emissivas partem dela em três dimensões.
  const chamas=new T.Group();chamas.name='Chama volumétrica';chamas.position.set(0,fimY+.007,fimZ);articular(chamas);
  function fogo(n,raio,altura,x,z,seed,hot){
    const g=geo(new T.BufferGeometry()),pos=[],uv=[],idx=[],U=20,V=22;
    for(let j=0;j<=V;j++){
      const h=j/V,r=raio*(.96*(1-h)**.72+.36*Math.exp(-((h-.24)**2)/.028))+.0015;
      for(let i=0;i<=U;i++){
        const a=i/U*Math.PI*2;
        pos.push(Math.cos(a)*r,h*altura,Math.sin(a)*r);uv.push(i/U,h);
        if(j<V&&i<U){const k=j*(U+1)+i;idx.push(k,k+U+1,k+1,k+1,k+U+1,k+U+2);}
      }
    }
    g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
    const mat=material(new T.ShaderMaterial({
      uniforms:{time:{value:0},seed:{value:seed},hot:{value:hot?1:0},impulso:{value:0}},
      side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`
        uniform float time,seed,impulso;
        varying vec2 vuv;
        void main(){
          vuv=uv;
          vec3 p=position;
          float h=uv.y,ang=uv.x*6.283185307;
          float ond=(sin(ang*3.0+h*9.5-time*6.8+seed)+.45*sin(ang*5.0-h*13.0+time*7.5));
          p.xz*=1.0+ond*(.105+h*.11);
          p.x+=(sin(h*6.5-time*5.9+seed)*.104+sin(h*15.0-time*9.0)*.028)*h*h;
          p.z+=(sin(h*6.0-time*4.3+seed*1.73)*.137+.064)*h*h;
          p.y*=1.0+.19*impulso+.14*sin(time*9.0+seed+h*6.0)+.052*sin(time*20.0+h*9.0);
          p.z-=.25*impulso*h*h;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
        }`,
      fragmentShader:`
        uniform float time,seed,hot;
        varying vec2 vuv;
        void main(){
          float h=vuv.y,a=vuv.x*6.283185307;
          float fita=.5+.28*sin(a*4.0-h*17.0+time*9.0+seed)+.17*sin(a*7.0+h*25.0-time*11.0);
          vec3 frio=mix(vec3(.85,.10,.00),vec3(1.0,.49,.034),clamp(fita*.74+(1.0-h)*.48,0.0,1.0));
          vec3 quente=mix(vec3(1.0,.48,.01),vec3(1.0,.97,.60),clamp((1.0-h)*.94+fita*.34,0.0,1.0));
          vec3 cor=mix(frio,quente,hot);
          float op=smoothstep(.0,.10,h)*(1.0-smoothstep(.72,1.0,h))*(.67+fita*.24);
          gl_FragColor=vec4(cor,op);
        }`,
    }));
    const o=m(chamas,n,g,mat,x,0,z);o.frustumCulled=false;
    o.renderOrder=hot?14:13;
    return {o,mat,seed};
  }
  const efeitos=[
    fogo('Envoltória de fogo',.167,.758,0,0,2.3,false),
    fogo('Núcleo claro',.112,.64,.005,-.008,5.7,true),
    fogo('Língua lateral esquerda',.079,.55,-.073,.001,4.4,false),
    fogo('Língua lateral direita',.071,.50,.079,.014,1.4,false),
    fogo('Língua de trás',.075,.61,-.018,.081,7.4,false),
  ];
  // Instâncias baratas, mantidas junto à origem mesmo no gráfico baixo.
  const nBrasa=21, particula=geo(new T.OctahedronGeometry(1,0));
  const matBrasas=material(new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));
  const brasas=new T.InstancedMesh(particula,matBrasas,nBrasa);
  brasas.name='Brasas da mula';brasas.frustumCulled=false;brasas.userData.ignorarRaio=true;
  brasas.instanceMatrix.setUsage(T.DynamicDrawUsage);chamas.add(brasas);
  const dummy=new T.Object3D(), corParticula=new T.Color();
  const cores=[0xffeda8,0xffb438,0xf57527,0xe94e17].map(x=>new T.Color(x));

  function tick(t,baixo,parada=0){
    const repouso=liso(0,1,parada),andar=1-repouso,fase=t*5.5;
    // A pata entra e sai do gesto com o casco apoiado. As outras três sustêm o peso.
    const tempo=((t+.23)%2.86+2.86)%2.86;
    const progress=T.MathUtils.clamp((tempo-.45)/.94,0,1);
    const raspar=Math.max(0,Math.sin(Math.PI*progress));
    const pata=Math.pow(raspar,1.65)*repouso;
    const sacudida=liso(1.34,1.54,tempo)*(1-liso(1.63,1.96,tempo));
    const sopro=sacudida*repouso;
    const altura=.018*(1-Math.cos(fase*2))*.5*andar+.006*repouso*Math.sin(t*2.7);
    const ombro=.017*Math.sin(fase)*andar-.010*pata;
    const peso=.033*pata;
    Body.position.set(peso,altura,0);
    Body.rotation.z=ombro*.48;Body.rotation.x=.011*Math.sin(fase*2)*andar-.026*pata;
    articulacao.rotation.x=-.018*pata+.145*sopro-.047*repouso*Math.sin(pata*2.6);
    articulacao.rotation.z=.032*sopro*Math.sin(t*14);
    bNeck.rotation.copy(articulacao.rotation);
    animarCauda(t,baixo);
    for(const [i,l] of pernas.entries()){
      const p=fase+l.phase,k=Math.max(0,Math.sin(p))*andar;
      const erguer=i===0?.237*pata:0,recua=i===0?pata*(.285*(progress-.68)) :0;
      const fy=.066-.014*repouso+.146*k+erguer, fz=l.z+.203*Math.cos(p)*andar+recua;
      const hy=(l.tras?1.014:.970)+altura+ombro*Math.sign(l.x);
      const hz=l.z+(l.tras?.013:-.052);
      const dy=fy-hy,dz=fz-hz,d=Math.max(.05,Math.hypot(dy,dz));
      const c=Math.min(d*.495,(d*d+.491*.491-.48*.48)/(2*d));
      const off=Math.sqrt(Math.max(.001,.491*.491-c*c))*(l.tras?1:-1);
      const jy=hy+dy*c/d-dz*off/d,jz=hz+dz*c/d+dy*off/d;
      esculpirPasso(l,peso,hy,hz,jy,jz,fy,fz,-.29*k-.68*erguer);
    }
    for(const [i,{o,mat,seed}] of efeitos.entries()){
      o.visible=!baixo||i<3;
      mat.uniforms.time.value=t;mat.uniforms.impulso.value=sopro;o.rotation.z=Math.sin(t*5.4+seed)*(i===0?.12:.24);
      if(i>1)o.rotation.y=.29*Math.sin(t*2.94+seed);
    }
    brasa.emissiveIntensity=.30+.15*Math.sin(t*11.0)+.05*Math.sin(t*29.3)+.42*sopro;
    brasas.count=baixo?9:nBrasa;
    for(let i=0;i<brasas.count;i++){
      const a=i*2.39996,q=(t*(.82+i%5*.055)+i*.618034)%1;
      const espalhar=.044+q*(.28+i%3*.025);
      dummy.position.set(Math.sin(a+t*.58+q)*espalhar,.085+q*(.89+(i%5)*.064),Math.cos(a+q*3)*espalhar+q*(.185-sopro*.48));
      const s=(.016+(i%4)*.0038)*Math.min(1,q*9)*Math.pow(1-q,.52);
      dummy.scale.set(s,s*(1.76-q*.67),s);
      dummy.rotation.set(q*4.3,a,q*7.1+a);dummy.updateMatrix();
      brasas.setMatrixAt(i,dummy.matrix);
      corParticula.copy(cores[i%4]).multiplyScalar(.94+.18*Math.sin(i+t*12));
      brasas.setColorAt(i,corParticula);
    }
    brasas.instanceMatrix.needsUpdate=true;if(brasas.instanceColor)brasas.instanceColor.needsUpdate=true;
  }

  tick(0,false);
  return {tick,dispose(){
    brasas.dispose();esqueletinho.dispose();
    for(const g of geos)g.dispose();
    for(const mat of materiais)mat.dispose();
  }};
}
