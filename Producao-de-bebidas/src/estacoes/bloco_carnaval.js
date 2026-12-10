export function montarBlocoCarnaval(raiz,{T,group,ball,box,tube,cone,ring,liga,forma}){
  const recursos=[], modelos=[], paleta=[0xf0648f,0xf9c650,0x5bd3b0,0x5c8ee2,0xcd7de1,0xef6959];
  const fig=[
    {nome:'Foliã das estrelas',x:-1.76,z:-.04,dir:-.19,k:.98,pele:0x875340,cabelo:0x26232b,top:0xbb455f,baixo:0xe9e2f3,sapato:0xdeeced},
    {nome:'Foliã da sombrinha',x:-.62,z:.26,dir:-.10,k:1.00,pele:0xe6a37e,cabelo:0xaa5933,top:0xe46c52,baixo:0x625791,sapato:0xe9cb99},
    {nome:'Folião do tambor',x:.60,z:-.12,dir:.16,k:1.03,pele:0xb97e5e,cabelo:0x2f2627,top:0x244f48,baixo:0x343d58,sapato:0xe5d6a9},
    {nome:'Folião das listras',x:1.73,z:.09,dir:.34,k:1.065,pele:0x633c34,cabelo:0x2b2528,top:0xe7e7e6,baixo:0x8ecacd,sapato:0x333a60},
  ];
  const estrela=Array.from({length:10},(_,j)=>{const a=j*Math.PI/5,r=j%2?.44:1;return [Math.sin(a)*r,Math.cos(a)*r];});
  const placaEstrela=(g,c,x,y,z,s)=>{
    forma(g,c,estrela,x,y,z,s);forma(g,c,estrela,x,y,z+.03*s,s);
  };
  const malha=(g,geo,mat)=>{const o=new T.Mesh(geo,mat);o.userData.ignorarRaio=true;g.add(o);return o;};
  function jaqueta(g,cor,perfil){
    const n=20,p=[],uv=[],ix=[];
    for(const [j,[y,x,z]] of perfil.entries()){
      for(let k=0;k<=n;k++){
        const a=k*Math.PI*2/n;
        p.push(Math.sin(a)*x,y,Math.cos(a)*z);uv.push(k/n,j/(perfil.length-1));
        if(j&&k){const d=j*(n+1)+k,c=d-1,b=d-n-1,a=b-1;ix.push(a,b,c,b,d,c);}
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:cor,side:T.DoubleSide,roughness:.77});recursos.push(geo,mat);
    return malha(g,geo,mat);
  }
  function saia(g,cor,r,t,onda=.036,fase=0){
    const n=72,jm=8,pts=[],idx=[],cores=[];
    const base=new T.Color(cor), c=new T.Color();
    for(let j=0;j<=jm;j++){
      const v=j/jm;
      for(let i=0;i<=n;i++){
        const a=i/n*Math.PI*2;
        const prega=Math.cos(a*18+fase), volume=T.MathUtils.lerp(.153,r,v)+(onda*prega+.008*Math.cos(a*3)*v)*v;
        const y=.845-t*v+.014*Math.cos(a*9+fase)*v*v*v;
        pts.push(Math.sin(a)*volume,y,Math.cos(a)*volume*.91);
        c.copy(base).multiplyScalar(.93+.10*prega*v+.04*Math.cos(a*5)*v);
        cores.push(c.r,c.g,c.b);
        if(i&&j){const d=j*(n+1)+i;idx.push(d-n-2,d-n-1,d-1,d-1,d-n-1,d);}
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(cores,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide});
    recursos.push(geo,mat);
    return malha(g,geo,mat);
  }
  const colorPele=new Map();
  function taper(g,cor,a,b,ra,rb){
    const av=new T.Vector3(...a),bv=new T.Vector3(...b),dir=bv.clone().sub(av);
    const geo=new T.CylinderGeometry(rb,ra,dir.length(),11,1);
    let material=colorPele.get(cor);
    if(!material){
      material=new T.MeshStandardMaterial({color:cor,roughness:.86});
      recursos.push(material);colorPele.set(cor,material);
    }
    recursos.push(geo);
    const o=malha(g,geo,material);
    o.position.copy(av).lerp(bv,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    return o;
  }
  function cabecaEsculpida(g,f,i){
    const geo=new T.SphereGeometry(1,32,24), p=geo.attributes.position, cores=[];
    const pele=new T.Color(f.pele), sombra=new T.Color(f.cabelo), c=new T.Color();
    const raioX=[.153,.148,.149,.161][i],raioY=[.186,.186,.190,.184][i],raioZ=[.145,.144,.145,.150][i];
    for(let k=0;k<p.count;k++){
      const ux=p.getX(k),uy=p.getY(k),uz=p.getZ(k), y=uy*raioY;
      const maxilar=1-.145*T.MathUtils.smoothstep(-uy,.33,.89);
      const x=ux*raioX*maxilar, frente=T.MathUtils.smoothstep(-uz,.42,.91);
      const ponte=Math.exp(-((x/.028)**2+((y-.020)/.052)**2)),
        ponta=Math.exp(-((x/.034)**2+((y+.024)/.025)**2)),
        queixo=Math.exp(-((x/.079)**2+((y+.122)/.038)**2));
      const z=uz*raioZ-frente*(.025*ponte+.014*ponta+.012*queixo);
      p.setXYZ(k,x,y,z);
      c.copy(pele);
      if(i===3){
        // Barba tonal contínua com a mandíbula; não há peça solta no rosto.
        const margem=-.099+.073*T.MathUtils.smoothstep(Math.abs(x),.040,.125);
        const barba=T.MathUtils.smoothstep(margem-y,-.008,.024)*T.MathUtils.smoothstep(-uz,-.20,.27);
        c.lerp(sombra,barba*.91);
      }
      cores.push(c.r,c.g,c.b);
    }
    p.needsUpdate=true;geo.setAttribute('color',new T.Float32BufferAttribute(cores,3));
    geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
    recursos.push(geo,mat);
    malha(g,geo,mat).name='Rosto esculpido';
  }
  function tecido(malha,padrao){
    const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');
    ctx.fillStyle=padrao==='listras'?'#eeedf3':'#204039';ctx.fillRect(0,0,256,128);
    if(padrao==='listras'){
      ctx.fillStyle='#3159a0';
      for(let i=0;i<256;i+=16)ctx.fillRect(i,0,7,128);
    }else{
      for(let i=0;i<41;i++){
        const x=(i*47)%254,y=(i*49)%126,a=i*1.79;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        ctx.fillStyle=['#79a363','#99b95e','#e1a663','#3b7765'][i%4];
        ctx.beginPath();ctx.moveTo(-12,0);ctx.quadraticCurveTo(-3,-8,13,0);ctx.quadraticCurveTo(0,7,-12,0);ctx.fill();
        ctx.strokeStyle='#d5c282';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(10,0);ctx.stroke();ctx.restore();
      }
    }
    const mapa=new T.CanvasTexture(c);mapa.colorSpace=T.SRGBColorSpace;mapa.wrapS=T.RepeatWrapping;
    const base=malha.material.clone();base.color.setHex(0xffffff);base.map=mapa;malha.material=base;recursos.push(mapa,base);
  }
  function sombrinha(g){
    const s=group(g,'Sombrinha de gomos',0,.59,0);
    liga(g,[0,-.15,0],[0,.77,0],.011,0xad7449);ball(s,0xffd580,0,.19,0,.035,.029,.035);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=a+Math.PI/8,c=b+Math.PI/8;
      const raio=.35, pts=[0,.177,0,Math.sin(a)*raio,-.025,Math.cos(a)*raio,Math.sin(b)*raio*1.025,-.046,Math.cos(b)*raio*1.025,Math.sin(c)*raio,-.025,Math.cos(c)*raio];
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({color:paleta[i%paleta.length],side:T.DoubleSide,roughness:.6});
      recursos.push(geo,mat);malha(s,geo,mat);
      liga(s,[0,.16,0],pts.slice(3,6),.007,0xc99773);
      ball(s,0xe8cd8e,...pts.slice(3,6),.015,.015,.015);
    }
    return s;
  }
  // Todos os alvos são coordenadas do tronco. O ombro resolve até o
  // cotovelo; o antebraço resolve até a mão; o punho conserva o plano do
  // acessório. Assim as palmas mudam de pose sem atravessar o tambor.
  const baixoBraco=new T.Vector3(0,-1,0), antebraco=new T.Vector3(0,-.195,-.018);
  const comprimento1=.230, comprimento2=antebraco.length();
  antebraco.normalize();
  const direto=new T.Vector3(), lateral=new T.Vector3(), ateCotovelo=new T.Vector3(),
    ateMao=new T.Vector3(), inversoOmbro=new T.Quaternion(),
    eixoY=new T.Vector3(0,1,0), origemConfete=new T.Vector3();
  function mirarMao({a,e,mao},x,y,z,px,py,pz){
    direto.set(x,y,z).sub(a.position);
    const d=T.MathUtils.clamp(direto.length(),.075,comprimento1+comprimento2-.001);
    direto.normalize();
    lateral.set(px,py,pz).addScaledVector(direto,-direto.dot(lateral)).normalize();
    const naLinha=(comprimento1**2+d*d-comprimento2**2)/(2*d);
    const foraLinha=Math.sqrt(Math.max(0,comprimento1**2-naLinha*naLinha));
    ateCotovelo.copy(direto).multiplyScalar(naLinha).addScaledVector(lateral,foraLinha);
    ateMao.copy(direto).multiplyScalar(d).sub(ateCotovelo).normalize();
    a.quaternion.setFromUnitVectors(baixoBraco,ateCotovelo.normalize());
    inversoOmbro.copy(a.quaternion).invert();
    e.quaternion.setFromUnitVectors(antebraco,ateMao.applyQuaternion(inversoOmbro));
    mao.quaternion.copy(a.quaternion).multiply(e.quaternion).invert();
  }
  for(const [i,f] of fig.entries()){
    const g=group(raiz,f.nome,f.x,0,f.z),torso=group(g,'Corpo'),cab=group(torso,'Rosto',0,1.515,-.007);
    g.scale.setScalar(f.k);g.userData.foliao=true;
    cabecaEsculpida(cab,f,i);
    const orelhas=[-.146,.146];
    for(const x of orelhas){
      ball(cab,f.pele,x,-.022,.012,.024,.040,.023,0,.18*x);
      ball(cab,new T.Color(f.pele).multiplyScalar(.77).getHex(),x*1.112,-.024,.003,.005,.018,.012);
      if(i<2){
        const metal=i===0?0xf5e6a5:0xf3b454;
        ring(cab,metal,x,-.058,.003,.014,.019,.016,0,Math.PI/2);
        ball(cab,metal,x,-.075,.004,.006,.008,.006);
      }
      const l=x<0?-1:1, posOlhoZ=i===3?-.141:-.138;
      ball(cab,0xdfcfc3,l*.052,.026,posOlhoZ,.021,.010,.009);
      ball(cab,0x322a2b,l*.050,.026,posOlhoZ-.008,.009,.010,.004);
      ball(cab,0xffe8d7,l*.049,.030,posOlhoZ-.012,.0025,.003,.002);
      liga(cab,[l*.034,.034,posOlhoZ-.007],[l*.068,.035,posOlhoZ+.004],.0045,f.cabelo);
      liga(cab,[l*.036,.058,posOlhoZ+.002],[l*.063,.063,posOlhoZ+.011],.0048,f.cabelo);
    }
    const tomBoca=new T.Color(f.pele).multiplyScalar(.46).getHex(), zBoca=i===3?-.152:-.146;
    const sorriso=i<2?.009:.004;
    liga(cab,[-.031,-.068+sorriso,zBoca+.009],[-.011,-.071,zBoca],.0036,tomBoca);
    liga(cab,[-.011,-.071,zBoca],[.012,-.071,zBoca],.0042,tomBoca);
    liga(cab,[.012,-.071,zBoca],[.033,-.068+sorriso,zBoca+.008],.0036,tomBoca);
    ball(cab,f.cabelo,0,.093,.038,.154,.107,.135);
    const luzCabelo=new T.Color(f.cabelo).multiplyScalar(i===1?1.28:1.19).getHex();
    if(i<2){
      // As mechas começam no couro cabeludo e se encadeiam até as pontas.
      for(const lado of [-1,1]){
        for(let j=0;j<4;j++){
          const inicio=.052+j*.021, comprimento=i===0?.156+j*.017:.208+j*.018;
          for(let k=0;k<4;k++){
            const v=k/3,a=j*1.67+v*Math.PI*2.0+lado*.50;
            const x=lado*(inicio+v*.080+.018*Math.sin(a));
            const z=-.032+j*.034+.028*Math.cos(a), y=.143-comprimento*v;
            const r=(i===0?.042:.039)*(1-v*.37);
            ball(cab,(k+j)%4===0?luzCabelo:f.cabelo,x,y,z,r,r*(i===0?1.35:1.52),r,0,0,lado*(.24+v*.32));
          }
        }
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,r=j%2?.103:.083;
        ball(cab,j%3?f.cabelo:luzCabelo,Math.cos(a)*r,.181,.057+Math.sin(a)*.063,.051,.042,.045,0,a,.17);
      }
    }else if(i===2){
      for(let j=0;j<8;j++){
        const a=j*.66+.35;
        ball(cab,j%4?f.cabelo:luzCabelo,Math.cos(a)*.120,.115+Math.sin(a)*.026,
          .055+Math.sin(a)*.070,.044,.046,.053);
      }
    }
    if(i===0){
      liga(cab,[-.14,.105,.013],[-.12,.203,.009],.007,0xbcc9dc);
      liga(cab,[.13,.112,.012],[.1,.221,-.002],.007,0xbcc9dc);
      placaEstrela(cab,0xe9ebdf,-.116,.225,-.015,.043);placaEstrela(cab,0xf6dfb0,.105,.239,-.017,.048);
    }
    if(i===1)for(let j=0;j<5;j++){
      const a=(j-2)*.45;
      ball(cab,0xdd585f,Math.sin(a)*.142,.083+Math.cos(a)*.112,-.056,.028,.024,.029);
      ball(cab,0xf2bb64,Math.sin(a)*.142,.083+Math.cos(a)*.112,-.081,.011,.010,.007);
    }
    if(i===2){
      tube(cab,0x438267,0,.164,.037,.204,.026,.176,0,0,.13);
      tube(cab,0x4b8868,0,.217,.051,.133,.095,.125,0,0,.13);
      tube(cab,0x2a4136,0,.19,.043,.137,.025,.13,0,0,.13);
      for(const x of [-.059,.059]){
        ring(cab,0x514236,x,.023,-.154,.036,.026,.035);
        liga(cab,[x*1.48,.028,-.147],[x*2.42,.005,-.020],.006,0x514236);
      }
      liga(cab,[-.027,.025,-.159],[.027,.025,-.159],.005,0x514236);
    }
    if(i===3){
      for(let j=0;j<6;j++){
        const x=(j-2.5)*.043, altura=.186-Math.abs(j-2.5)*.015;
        let anterior=[x,.127,-.092];
        for(let k=1;k<=5;k++){
          const v=k/5, y=T.MathUtils.lerp(.127,.142,v)+Math.sin(v*Math.PI)*(altura-.123);
          const atual=[x+Math.sin(v*Math.PI)*.008,y,-.096+v*.207];
          liga(cab,anterior,atual,.014,k%2?f.cabelo:luzCabelo);
          if(k%2===0)ball(cab,luzCabelo,...atual,.014,.011,.013);
          anterior=atual;
        }
      }
      ball(cab,f.cabelo,0,.072,.137,.072,.054,.035);
    }
    tube(torso,f.pele,0,1.331,0,.070,.165,.070);
    const busto=jaqueta(torso,f.top,i<2?
      [[.995,.145,.124],[1.025,.159,.140],[1.118,.183,.152],[1.207,.183,.130],[1.253,.144,.102],[1.267,.076,.075]]:
      [[.817,.158,.129],[.842,.173,.130],[1.000,.180,.142],[1.154,.209,.145],[1.224,.210,.128],[1.267,.174,.106],[1.303,.092,.073]]);
    for(const s of [-1,1]){
      if(i>=2){
        const lap=forma(torso,i===2?0x304d43:0xe6edf8,[[0,.07],[s*.082,.044],[s*.072,-.051],[s*.034,-.026]],s*.018,1.233,-.138,.89);
        lap.rotation.y=-s*.18;
      }else{
        liga(torso,[s*.071,1.248,-.071],[s*.086,1.191,-.131],.012,i===0?0xc4788a:0xf79a68);
      }
    }
    if(i>=2)tecido(busto,i===2?'folhas':'listras');
    if(i<2){
      const meio=ball(torso,f.pele,0,.932,0,.146,.115,.134);
      meio.rotation.x=.035;
      const vest=group(torso,'Saia e acabamentos',0,.820,0),costura=group(vest,'Tecido',0,-.820,0);
      const s=saia(costura,f.baixo,i===0?.291:.257,i===0?.328:.286,i===0?.027:.021,i*.6);
      ring(costura,i===0?0xdeddea:0x8071a1,0,.831,0,.155,.141,.137,Math.PI/2);
      if(i===0){
        const forro=saia(costura,0xd1cfe0,.251,.349,.015,.6);forro.position.y-=.013;
        const babado=saia(costura,0xdfe3f4,.274,.303,.022,1.48);babado.position.y-=.009;
      }
      for(let j=0;j<26;j++){
        const a=j*Math.PI/13,c=i===0?(j%4?0xeceffa:0xcbd7ef):paleta[j%paleta.length];
        const espessura=i===0?.006:.010;
        const r1=.159,r2=i===0?.220:.218,r3=i===0?.276:.258;
        const meio=[Math.sin(a+.018)*r2,.674,Math.cos(a+.018)*r2*.91];
        const fim=[Math.sin(a+.063)*r3,.558-(j%3)*.017,Math.cos(a+.063)*r3*.91];
        liga(costura,[Math.sin(a)*r1,.828,Math.cos(a)*r1*.91],meio,espessura,c);
        liga(costura,meio,fim,espessura,c);
        if(j%2===0)ball(costura,c,...fim,espessura*.86,.010,espessura*.76);
      }
      if(i===0)for(let j=0;j<9;j++){
        const x=(j-4)*.042;
        const fita=grupoFita(torso,x,1.211,-.125,paleta[j%paleta.length],j);
        fita.rotation.z=(j-4)*.048;
      }
      s.name='Saia do figurino';
    }else{
      box(torso,i===2?0x253c36:0xf7f7f8,0,1.095,-.153,.022,.380,.019);
      for(const y of [.976,1.075,1.178])ball(torso,0xdeba7e,0,y,-.168,.009,.009,.006);
      if(i===3)for(let j=0;j<13;j++){
        const x=(j-6)*.024,y=1.348-.159*(1-x*x/.024);
        ball(torso,paleta[j%paleta.length],x,y,-.148,.024,.029,.023);
      }
    }
    const rig=[];
    for(const s of [-1,1]){
      const l=group(g,'Quadril',s*.106,.787,0), jo=group(l,'Joelho',0,-.365,0);
      const pe=group(jo,'Tornozelo',0,-.360,0);
      ball(l,i<2?f.pele:f.baixo,0,-.159,0,.089,.212,.093);
      taper(l,i<2?f.pele:f.baixo,[0,-.176,.006],[0,-.347,-.002],.084,.073);
      if(i>=2)tube(l,i===3?0x7ab1b7:0x3b455d,0,-.339,0,.078,.033,.088);
      ball(jo,f.pele,0,-.024,0,.064,.069,.069);
      taper(jo,f.pele,[0,-.066,.012],[0,-.320,0],.064,.045);
      ball(jo,f.pele,0,-.133,.011,.063,.110,.066);
      const meia=i===2?0xf1dbc1:i===3?0xb2bdce:f.pele;
      ball(pe,meia,0,.019,-.004,.045,.069,.053);
      if(i>=2)tube(pe,meia,0,.063,.001,.046,.046,.049);
      const sola=i===3?0x49435a:i===2?0xb39777:0xc6a887;
      ball(pe,sola,0,-.041,-.067,.080,.014,.124);
      ball(pe,f.sapato,0,.011,-.054,.077,.054,.113);
      ball(pe,f.sapato,0,-.007,-.117,.079,.032,.063);
      ring(pe,sola,0,.027,-.024,.051,.068,.030,Math.PI/2);
      for(let m=0;m<3;m++)liga(pe,[-.033,.057-m*.005,-.039-m*.019],[.030,.057-m*.005,-.054-m*.019],.0045,i===3?0xbabcdf:0xf1e4ce);
      const a=group(torso,'Ombro',s*(i<2?.161:.205),1.224,.005);
      const manga=ball(a,i>=2?f.top:f.pele,0,-.049,0,.076,.120,.078);
      if(i>=2){tecido(manga,i===2?'folhas':'listras');tube(a,i===2?0x365949:0xe4eaf3,0,-.129,0,.069,.035,.070);}
      taper(a,f.pele,[0,-.078,0],[0,-.229,0],.056,.045);
      const e=group(a,'Cotovelo',0,-.23,0);
      ball(e,f.pele,0,-.007,-.001,.045,.050,.045);
      taper(e,f.pele,[0,-.021,0],[0,-.181,-.015],.047,.032);
      ball(e,f.pele,0,-.147,-.012,.037,.045,.039);
      const mao=group(e,i===2?(s<0?'Mão de batida esquerda':'Mão de batida direita'):'Mão',0,-.195,-.018);
      if(i===2){
        ball(mao,f.pele,0,0,0,.049,.041,.054);
        for(let k=0;k<4;k++)ball(mao,f.pele,(k-1.46)*.019,-.010,-.046,.012,.022,.031);
        ball(mao,f.pele,-s*.040,-.006,-.015,.019,.031,.019,0,0,s*.26);
      }else{
        ball(mao,f.pele,0,0,0,.053,.056,.048);
        ball(mao,f.pele,-s*.039,.016,-.022,.018,.028,.023,0,0,s*.25);
      }
      rig.push({l,jo,pe,a,e,mao});
    }
    let acessorio=null, peleTambor=null;
    if(i===0){
      const b=rig[0].mao;
      for(let k=0;k<6;k++)ball(b,paleta[k],Math.cos(k*Math.PI/3)*.046,.038,Math.sin(k*Math.PI/3)*.044,.010,.010,.010);
    }
    if(i===1){
      acessorio=group(rig[1].mao,'Cabo da sombrinha');sombrinha(acessorio);
      // A fita parte do aro de pega, justo acima da mão.
      ring(acessorio,0xdca75c,0,.071,0,.019,.019,.011,Math.PI/2);
      liga(acessorio,[.012,.068,.004],[.068,-.065,.016],.009,0xe57275);
      liga(acessorio,[.008,.068,-.006],[.028,-.082,-.029],.009,0xf6bb68);
    }
    if(i===2){
      const tambor=group(torso,'Tambor',.03,.901,-.231);
      // A correia segue a costura do ombro e chega à borda lateral,
      // deixando toda a área tocável da pele livre.
      const pontos=[[-.142,1.260,.038],[-.132,1.264,-.071],[-.103,1.226,-.151],
        [-.041,1.155,-.160],[.053,1.090,-.165],[.131,1.012,-.177],[.177,.941,-.213]];
      const vertices=[],indices=[];
      for(const [k,p] of pontos.entries()){
        const ant=pontos[Math.max(0,k-1)],prox=pontos[Math.min(pontos.length-1,k+1)];
        const dx=prox[0]-ant[0],dy=prox[1]-ant[1],d=Math.hypot(dx,dy)||1;
        for(const s of [-1,1])vertices.push(p[0]+s*dy/d*.013,p[1]-s*dx/d*.013,p[2]);
        if(k>0){const q=k*2;indices.push(q-2,q,q-1,q-1,q,q+1);}
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({color:0x936d51,side:T.DoubleSide,roughness:.90});
      recursos.push(geo,mat);
      malha(torso,geo,mat).name='Correia de tecido do tambor';
      tube(tambor,0xa63e53,0,0,0,.151,.188,.143);
      for(const y of [-.093,.094])tube(tambor,0xcba269,0,y,0,.164,.027,.151);
      peleTambor=tube(tambor,0xf6d9ac,0,.110,0,.145,.019,.136);
      peleTambor.name='Pele do tambor';
      ring(tambor,0x9d6855,0,.104,0,.147,.136,.057,Math.PI/2);
      // Rebites prendem a correia às argolas laterais.
      for(const lado of [-1,1]){
        ring(tambor,0xdab482,lado*.150,.040,.014,.028,.039,.032,0,Math.PI/2);
        ball(tambor,0xe4bb79,lado*.151,.050,.015,.012,.013,.012);
      }
      for(let j=0;j<8;j++){const a=j*Math.PI/4,b=a+.21;liga(tambor,[Math.sin(a)*.151,-.085,Math.cos(a)*.146],[Math.sin(b)*.151,.083,Math.cos(b)*.145],.008,0xedcb91);}
    }
    if(i===3){
      acessorio=group(rig[1].mao,'Ganzá',.006,-.012,-.042);
      tube(acessorio,0xc3985d,0,0,0,.042,.20,.042,Math.PI/2);
      for(const z of [-.085,-.041,.041,.085])tube(acessorio,0x8d6450,0,0,z,.046,.024,.046,Math.PI/2);
      for(const z of [-.105,.105]){
        tube(acessorio,0xdcb178,0,0,z,.043,.014,.043,Math.PI/2);
        tube(acessorio,0xd6a465,0,0,z*1.07,.031,.009,.031,Math.PI/2);
      }
    }
    modelos.push({g,torso,cab,rig,acessorio,peleTambor,f});
  }
  function grupoFita(p,x,y,z,c,i){
    const g=group(p,'Fita do figurino',x,y,z);
    for(let j=0;j<4;j++){
      const f=box(g,c,Math.sin(j*.96+i)*.019,-j*.075,-.032*j,.022,.095,.008, .30,0,Math.cos(j+i)*.25);
      f.receiveShadow=false;
    }
    return g;
  }
  const geoConfete=new T.PlaneGeometry(.036,.055), matConfete=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
  recursos.push(geoConfete,matConfete);
  const confete=new T.InstancedMesh(geoConfete,matConfete,38);
  confete.name='Confete do bloco';confete.frustumCulled=false;confete.userData.ignorarRaio=true;raiz.add(confete);
  const dummy=new T.Object3D(), cor=new T.Color();
  for(let i=0;i<38;i++)confete.setColorAt(i,cor.setHex(paleta[i%paleta.length]));
  function tick(t,baixo){
    const cicloConfete=((t*.61+.12)%1+1)%1;
    const soltar=T.MathUtils.smoothstep(cicloConfete,.20,.425)*(1-T.MathUtils.smoothstep(cicloConfete,.45,.83));
    for(const [i,{g,torso,cab,rig,acessorio,peleTambor,f}] of modelos.entries()){
      const fase=t*[3.65,3.05,2.92,3.31][i]+i*1.19, passo=Math.sin(fase);
      g.position.x=f.x+Math.sin(fase*.34)*.036;
      g.position.z=f.z+Math.cos(fase*.31)*.029;
      g.rotation.y=f.dir+.11*Math.sin(fase*.37);
      torso.rotation.z=Math.sin(fase*.77)*(.028+i*.006);
      torso.position.y=.015*(1+Math.sin(fase*2));
      cab.rotation.y=.11*Math.sin(fase*.59+i);cab.rotation.z=.04*passo;
      const saia=torso.getObjectByName('Saia e acabamentos');
      if(saia){saia.rotation.z=Math.sin(fase-.52)*.045;saia.rotation.y=Math.cos(fase*.52)*.073;}
      for(const [j,{l,jo,pe,a,e}] of rig.entries()){
        const sinal=j?1:-1, p=sinal*passo;
        // O tornozelo de apoio fica na altura constante do piso.
        const lift=Math.max(0,p)*.063, z=.099*Math.cos(fase)*sinal;
        const dy=.713-lift, d=Math.hypot(dy,z);
        const x=Math.atan2(-z,dy)+Math.acos(T.MathUtils.clamp((.365**2+d*d-.36**2)/(.730*d),-1,1));
        l.rotation.x=x;l.rotation.z=sinal*.034;
        jo.rotation.x=-Math.acos(T.MathUtils.clamp((d*d-.365**2-.36**2)/(2*.365*.36),-1,1));
        pe.rotation.x=-l.rotation.x-jo.rotation.x-p*.048;
        pe.rotation.z=-l.rotation.z;
        a.rotation.set(-.15+p*.2,0,sinal*.16);e.rotation.set(-.30,0,0);
        rig[j].mao.quaternion.identity();
      }
      if(i===0){
        // Junta as mãos à frente e abre as palmas na saída do confete.
        for(const [j,r] of rig.entries()){
          const s=j?1:-1;
          mirarMao(r,s*(.098+.128*soltar),1.031+.433*soltar,-.255-.033*soltar,s*.84,-.58,.27);
          r.mao.rotateX(-.68+.44*soltar);r.mao.rotateZ(s*(.42-.19*soltar));
        }
        cab.rotation.x=-.075-.117*soltar;
      }else if(i===1){
        mirarMao(rig[1],.271+.027*passo,1.469+.043*Math.sin(fase*.52),-.175,.93,-.46,.39);
        acessorio.rotation.set(.054*Math.cos(fase*.77),fase*.135,-.105+.108*Math.sin(fase*.55));
        cab.rotation.x=-.070-.043*Math.sin(fase*.48);
      }else if(i===2){
        let toque=0;
        for(const [j,r] of rig.entries()){
          const s=j?1:-1,u=((t*1.79+j*.5+.11)%1+1)%1;
          const arco=u<.50?T.MathUtils.smoothstep(u,.018,.43):1-T.MathUtils.smoothstep(u,.69,.982);
          const yin=1.058+.140*arco;
          mirarMao(r,.03+s*(.074+.010*arco),yin,-.232-.020*arco,s*.98,-.72,.12);
          toque=Math.max(toque,1-T.MathUtils.smoothstep(arco,0,.19));
        }
        // Depressão mínima da pele quando uma palma toca o centro.
        peleTambor.position.y=.110-.005*toque;
        cab.rotation.x=.105+.045*Math.sin(fase*.55);
      }else{
        const pulso=Math.sin(t*7.4);
        mirarMao(rig[1],.277+.074*pulso,1.147+.040*Math.cos(t*7.4),-.259+.041*pulso,.85,-.73,.15);
        rig[1].mao.rotateY(-.20+.24*pulso);rig[1].mao.rotateX(.16+.12*pulso);
        acessorio.rotation.z=.18+.22*pulso;
        cab.rotation.x=.019+.040*Math.cos(fase);
      }
    }
    confete.visible=true;confete.count=baixo?14:38;
    for(let i=0;i<confete.count;i++){
      const a=i*2.399,f=((t*.52+i*.619)%1+1)%1;
      if(i<(baixo?5:11)){
        const u=(cicloConfete-.425)/.61-i*.009;
        if(u>=0&&u<.87){
          const g=modelos[0].g,v=i%2?.20:-.20;
          origemConfete.set(v+Math.cos(a)*u*.71,1.464+u*(1.37-.66*(i%4)/4)-u*u*2.12,-.285+Math.sin(a)*u*.48)
            .multiplyScalar(modelos[0].f.k).applyAxisAngle(eixoY,g.rotation.y).add(g.position);
          dummy.position.copy(origemConfete);dummy.scale.setScalar(Math.min(1,(.87-u)*16));
        }else dummy.scale.setScalar(0);
      }else{
        dummy.scale.setScalar(1);
        dummy.position.set(Math.cos(a)*(.14+f*.7)+Math.floor(i%4-1.4)*.72,2.98-f*2.51,Math.sin(a)*(.3+f*.61));
      }
      dummy.rotation.set(a+f*6,f*2-a,a+t*1.4);
      dummy.updateMatrix();confete.setMatrixAt(i,dummy.matrix);
    }
    confete.instanceMatrix.needsUpdate=true;
  }
  tick(0,false);
  return {modelos:modelos.map(x=>x.g),tick,dispose(){recursos.forEach(r=>r.dispose());}};
}
