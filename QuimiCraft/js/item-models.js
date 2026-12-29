"use strict";

// Modelos 3D dos itens de comida, laboratório e coleta: cada peixe com a forma da espécie, cortes de carne,
// vidraria torneada, lingotes, tigelas, frutas e medalhões. build() devolve false quando o item não é daqui.
globalThis.QuimiCraftItemModels=(()=>{
  // comprimento, altura, espessura, ponto mais alto (0 focinho, 1 cauda), cauda, dorsal
  const fishShapes={
    fish:[.52,.115,.060,.38,"fork",.7],trout:[.56,.098,.056,.40,"fan",.6],perch:[.48,.135,.060,.34,"fan",1.1],catfish:[.56,.105,.078,.24,"round",.5],
    pike:[.64,.072,.050,.46,"fork",.4],whitefish:[.54,.102,.054,.40,"fork",.6],bream:[.46,.165,.052,.38,"fork",.9],pacu:[.46,.180,.058,.40,"fan",.8],
    tilapia:[.46,.150,.058,.34,"fan",1.2],seabass:[.56,.118,.060,.34,"fork",1.0],sole:[.50,.150,.026,.42,"round",1.5],piranha:[.42,.165,.062,.34,"fork",.8],
    sardine:[.44,.070,.042,.42,"fork",.5],emberfish:[.48,.125,.060,.36,"fan",1.3],mullets:[.54,.092,.058,.36,"fork",.6],char:[.56,.096,.056,.40,"fork",.6],
    carp:[.52,.140,.070,.36,"fork",.9],loach:[.58,.044,.038,.30,"round",.4],eel:[.68,.040,.036,.24,"round",.3]
  };
  function create(THREE,{mesh,tint,alloyMat,glassMat,glowGemMat,glowHalo,itemColor,parts}){
    const {metal,edge,brass,dark,wood,lightWood,leather,thread}=parts,finish=QuimiCraftFinish,tau=Math.PI*2;
    const sphere=new THREE.SphereGeometry(1,16,11),bead=new THREE.SphereGeometry(1,9,7),rod=new THREE.CylinderGeometry(1,1,1,14),ring=new THREE.TorusGeometry(1,.09,7,26);
    const box=new THREE.BoxGeometry(1,1,1);
    const painted=(rough,kind)=>finish.tag(new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough}),kind);
    const scaled=painted(.36,"scale"),flesh=painted(.55,"skin"),crust=painted(.78,"hide"),plant=painted(.62,"plain"),satin=painted(.42,"smooth"),fluff=painted(.95,"wool"),feathery=painted(.8,"feather");
    const color=hex=>new THREE.Color(hex),mix=(a,b,t)=>color(a).lerp(color(b),t);
    // Clareia ou escurece sem passar do branco (acima disso o hexadecimal estoura em outra cor).
    const tone=(hex,k)=>{const c=color(hex).multiplyScalar(k);return c.setRGB(Math.min(1,c.r),Math.min(1,c.g),Math.min(1,c.b)).getHex()};
    const kinds=new Map();
    // material de cor única com acabamento próprio
    function stuff(hex,kind,rough=.6,metalness=0){
      const key=[color(hex).getHex(),kind,rough,metalness].join(":");
      if(!kinds.has(key))kinds.set(key,finish.tag(new THREE.MeshStandardMaterial({color:hex,roughness:rough,metalness}),kind));
      return kinds.get(key);
    }
    const glass=()=>glassMat("item-glass",0xd9f3f7,.30,.05,0x3c7d88,.10);
    const ball=(root,mat,at,size,turn)=>mesh(root,Math.max(...size)<.05?bead:sphere,mat,at,size,turn);
    const slab=(root,mat,at,size,turn)=>mesh(root,box,mat,at,size,turn);
    const peg=(root,mat,at,r,h,turn)=>mesh(root,rod,mat,at,[r,h,r],turn);
    const hoop=(root,mat,at,r,turn=[Math.PI/2,0,0],fat=1)=>mesh(root,ring,mat,at,[r,r,r*fat],turn);
    function stem(root,mat,a,b,r){
      const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),axis=to.clone().sub(from),node=peg(root,mat,from.clone().add(to).multiplyScalar(.5).toArray(),r,axis.length());
      node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());return node;
    }
    function own(root,geometry,mat,at=[0,0,0],size=[1,1,1],turn){const node=mesh(root,geometry,mat,at,size,turn);return node}
    const turned=(profile,segments=22)=>new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(Math.max(.0008,r),y)),segments);

    // Casco ao longo do eixo x. rows: [x, y, meia altura, meia espessura, desvio z]; paint recebe (t, seno, cor).
    function hull(rows,paint,segments=16){
      const position=[],colors=[],indices=[],c=new THREE.Color();
      rows.forEach(([x,y,h,d,z=0],row)=>{
        for(let i=0;i<segments;i++){
          const a=i*tau/segments;
          position.push(x,y+Math.cos(a)*h,z+Math.sin(a)*d);
          paint(row/(rows.length-1),Math.cos(a),c,a,row);colors.push(c.r,c.g,c.b);
          if(row===rows.length-1)continue;
          const p=row*segments+i,q=row*segments+(i+1)%segments;
          indices.push(p,q,p+segments,q,q+segments,p+segments);
        }
      });
      const last=(rows.length-1)*segments;
      for(let i=1;i<segments-1;i++)indices.push(0,i+1,i,last,last+i,last+i+1);
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute(position,3));
      geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
      geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
    }
    function plate(points,depth,bevel=.004,curve=8){
      const shape=new THREE.Shape();
      points.forEach((p,i)=>p.length===2?(i?shape.lineTo(...p):shape.moveTo(...p)):shape.bezierCurveTo(...p));shape.closePath();
      const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:bevel>.01&&curve>4?3:1,curveSegments:curve});
      geometry.translate(0,0,-depth/2);return geometry;
    }

    function fish(root,species,cooked,hex){
      const [length,height,depth,crown,tailKind,dorsal]=fishShapes[species],slim=height<.05,flat=species==="sole";
      const back=mix(hex,cooked?0x4a2410:0x1f3038,.46),side=color(hex),belly=mix(hex,cooked?0xf0c98a:0xf4f1e2,.62),mark=color(cooked?0x3a1c0d:0x2b3a35);
      const rows=[],count=17,wave=x=>slim?Math.sin(x*9)*.045:0;
      for(let i=0;i<count;i++){
        const t=i/(count-1),x=-length/2+t*length*.86;
        const rise=t<crown?Math.sin(t/crown*Math.PI/2)**.62:Math.cos((t-crown)/(1-crown)*Math.PI/2)**(slim?.45:.80);
        const h=Math.max(.008,height*(rise*.86+.14*(1-t))),d=Math.max(.006,depth*(rise*.90+.05));
        rows.push([x,wave(x)+(t<.2?-height*.08*(1-t/.2):0),h,d]);
      }
      const spots=["trout","char","pike","loach"].includes(species),bars=["perch","tilapia","piranha"].includes(species);
      own(root,hull(rows,(t,up,c,a,row)=>{
        c.copy(up>0?side.clone().lerp(back,Math.min(1,up*1.15)):side.clone().lerp(belly,Math.min(1,-up*1.5)));
        if(t<.20)c.lerp(back,.16);
        if(Math.abs(t-.205)<.034&&up<.6)c.lerp(mark,.42);
        if(bars&&t>.26&&t<.86&&up>-.4&&Math.floor(t*13)%2)c.lerp(mark,.40);
        if(spots&&t>.22&&up>-.25&&(row*7+Math.round(a*2.6)*3)%5===0)c.lerp(cooked?mark:color(0xf2e6b8),.42);
        if(cooked&&t>.24&&t<.90&&(row%3===0))c.lerp(mark,.55);
      },20),scaled);
      const fin=(points,mat=finMat)=>own(root,plate(points,.008,.002),mat);
      const finMat=stuff(mix(hex,cooked?0x53290f:0x2c3b40,.34).getHex(),"hide",.6),endX=length*.36,y=wave(endX),tall=Math.max(.05,height*(flat?.5:.92));
      if(tailKind==="fork")fin([[endX-.02,y-.012],[endX+.03,y-.02,endX+.075,y-tall*.6,endX+.135,y-tall],[endX+.105,y-tall*.45,endX+.085,y-.02,endX+.080,y],[endX+.085,y+.02,endX+.105,y+tall*.45,endX+.135,y+tall],[endX+.075,y+tall*.6,endX+.03,y+.02,endX-.02,y+.012]]);
      else if(tailKind==="fan")fin([[endX-.02,y-.014],[endX+.04,y-.03,endX+.07,y-tall*.6,endX+.115,y-tall*.82],[endX+.135,y-tall*.3,endX+.135,y+tall*.3,endX+.115,y+tall*.82],[endX+.07,y+tall*.6,endX+.04,y+.03,endX-.02,y+.014]]);
      else fin([[endX-.03,y-.010],[endX+.02,y-tall*.7,endX+.09,y-tall*.6,endX+.115,y],[endX+.09,y+tall*.6,endX+.02,y+tall*.7,endX-.03,y+.010]]);
      const x0=-length*.17,top=height*.80,h=height*dorsal*.62+.018;
      if(slim){const g=hull(rows.slice(4).map(([x,yy,hh])=>[x,yy+hh*.9,.016,.003]),(t,u,c)=>c.copy(back),8);own(root,g,scaled)}
      else{
        fin([[x0,top*.92],[x0+.03,top+h,x0+.09,top+h*.95,x0+.15,top+h*.62],[x0+.20,top+h*.42,x0+.24,top*.55+h*.2,x0+length*.45,top*.48],[x0+.16,top*.55,x0+.08,top*.72,x0,top*.80]]);
        fin([[length*.06,-height*.70],[length*.10,-height*1.12,length*.18,-height*1.14,length*.22,-height*.98],[length*.21,-height*.76,length*.18,-height*.52,length*.17,-height*.42]]);
      }
      for(const s of [-1,1]){
        const pectoral=fin([[0,0],[.028,.022,.082,.016,.108,-.014],[.086,-.040,.040,-.044,0,-.016]]);
        pectoral.position.set(-length*.22,-height*.22,s*depth*(flat?.98:.88));pectoral.rotation.set(s*.24,-s*.55,-.38);
        const ex=-length*.405,ey=height*(slim?.24:.20)-height*.05,ez=s*depth*(slim?.60:.56);
        ball(root,stuff(cooked?0xe8dcc0:0xe6c85a,"smooth",.25),[ex,ey,ez],[.017,.017,.010]);
        ball(root,stuff(cooked?0xcfc4aa:0x111417,"smooth",.18),[ex-.001,ey,ez+s*.007],[.0095,.0095,.006]);
      }
      if(species==="catfish")for(const s of [-1,1])for(let i=0;i<2;i++)stem(root,finMat,[-length*.47,-.012-i*.012,s*.026],[-length*.47-.04+i*.06,-.075-i*.02,s*(.09+i*.02)],.0032);
      root.rotation.set(.10,-.30,-.20);
    }
    function shrimp(root,cooked,hex){
      const shell=color(hex),dusk=mix(hex,cooked?0xb23a1c:0x5d6f68,.34),rows=[];
      const at=t=>{const a=-2.5+t*3.7,r=.15-t*.028;return [Math.cos(a)*r,Math.sin(a)*r]};
      for(let i=0;i<9;i++){
        const t=i/8,[x,y]=at(t),s=.066*(1-t*.62)*(i===0?.7:1),node=ball(root,stuff((i%2?dusk:shell).getHex(),"smooth",.34),[x,y,0],[s*1.04,s*1.16,s*.92]);
        node.rotation.z=-2.5+t*3.7;rows.push(node);
        if(i>1&&i<8)for(const z of [-1,1])stem(root,stuff(dusk.getHex(),"smooth",.4),[x*.82,y*.82,z*s*.5],[x*.42,y*.42,z*s*.8],.006);
      }
      const [hx,hy]=at(0),[tx,ty]=at(1);
      mesh(root,new THREE.ConeGeometry(1,1,7),stuff(dusk.getHex(),"smooth",.36),[hx-.055,hy+.055,0],[.018,.115,.014],[0,0,.75]);
      for(const z of [-1,1]){
        ball(root,stuff(0x141214,"smooth",.2),[hx-.034,hy+.030,z*.046],[.012,.012,.012]);
        stem(root,stuff(dusk.getHex(),"smooth",.4),[hx-.05,hy+.02,z*.02],[hx+.02,hy+.20,z*.09],.0032);
        const paddle=ball(root,stuff(dusk.getHex(),"smooth",.34),[tx+.030,ty+.022,z*.026],[.046,.013,.022]);paddle.rotation.z=.65;paddle.rotation.y=-z*.5;
      }
    }

    function meat(root,kind,cooked,hex){
      const lean=color(hex),char=mix(hex,0x2a130b,cooked?.42:.16),fat=stuff(cooked?0xd9a866:0xf4e2d2,"skin",.5),bone=stuff(0xf0e6d2,"smooth",.45);
      const surface=cooked?crust:flesh,meaty=stuff(lean.getHex(),cooked?"hide":"skin",cooked?.5:.38),deep=stuff(char.getHex(),cooked?"hide":"skin",.46);
      if(["chicken","game","rabbit"].includes(kind)){
        const long=kind==="rabbit"?1.18:1,wide=kind==="game"?1.16:kind==="rabbit"?.84:1,rows=[];
        for(let i=0;i<=14;i++){const t=i/14;rows.push([-.25*long+t*.36*long,0,wide*.128*Math.sin(Math.min(1,t*1.02+.05)*Math.PI*.80+.16)**.86*(1-t*.34),wide*.108*Math.sin(Math.min(1,t*1.02+.05)*Math.PI*.80+.16)**.86*(1-t*.34)])}
        own(root,hull(rows,(t,up,c,a,row)=>{c.copy(lean).lerp(char,Math.max(0,up)*.55+(cooked&&(row*5+Math.round(a*3))%7===0?.35:0));if(up<-.5)c.lerp(color(cooked?0xe0a45c:0xffe9dc),.30)},18),surface);
        stem(root,bone,[.07*long,0,0],[.235*long,-.004,0],.020);
        for(const s of [-1,1])ball(root,bone,[.246*long,s*.019,0],[.030,.027,.026]);
        root.rotation.set(.15,-.35,.52);return;
      }
      if(kind==="venison"){
        const rows=Array.from({length:13},(_,i)=>{const t=i/12,r=Math.sin(Math.PI*(.09+t*.82))**.45;return [-.24+t*.48,0,.125*r,.115*r]});
        own(root,hull(rows,(t,up,c,a,row)=>{c.copy(lean).lerp(char,.18+.4*Math.max(0,up)+(row*3+Math.round(a*2.5))%5*.05);if(row===0||row===12)c.copy(lean).lerp(color(0xf7d9c8),.18)},20),surface);
        for(const x of [-.14,-.045,.05,.145])hoop(root,thread,[x,0,0],.122,[0,Math.PI/2,0],.55);
        stem(root,thread,[-.20,.112,0],[.20,.116,0],.006);
        stem(root,stuff(0x4f7a3a,"plain",.7),[-.10,.128,-.03],[.12,.138,.02],.007);
        root.rotation.set(.10,-.42,.18);return;
      }
      // bife, costeleta e carré: capa de gordura, carne por dentro e osso
      const outline=kind==="beef"?[[-.24,-.02],[-.25,.13,-.10,.20,.02,.17],[.16,.15,.27,.09,.25,-.03],[.23,-.15,.08,-.19,-.04,-.17],[-.16,-.16,-.23,-.12,-.24,-.02]]:
        kind==="pork"?[[-.17,-.06],[-.20,.10,-.06,.19,.06,.16],[.19,.13,.22,-.01,.14,-.10],[.07,-.18,-.10,-.17,-.17,-.06]]:
        [[-.13,-.08],[-.17,.06,-.05,.15,.05,.13],[.16,.11,.18,-.01,.12,-.09],[.05,-.15,-.08,-.15,-.13,-.08]];
      own(root,plate(outline,kind==="beef"?.062:.075,.018),fat);
      const inner=own(root,plate(outline,kind==="beef"?.076:.090,.018),meaty,[.010,.004,0],[.875,.855,1]);inner.name="Carne";
      const face=kind==="beef"?.058:.066;
      for(const z of [-1,1]){
        if(cooked)for(let i=-2;i<=2;i++)slab(root,deep,[i*.066,.004-Math.abs(i)*.006,z*face],[.017,.205-Math.abs(i)*.028,.007],[0,0,-.42]);
        else for(const [x,y,l,r] of [[-.10,.06,.10,.7],[.07,.08,.08,-.5],[.12,-.03,.07,.9],[-.05,-.08,.09,-.3],[.02,.015,.07,1.2]])slab(root,fat,[x*(kind==="beef"?1:.7),y*(kind==="beef"?1:.8),z*face],[l,.009,.005],[0,0,r]);
      }
      if(kind==="beef"){
        stem(root,bone,[-.02,.165,0],[.02,-.12,0],.026);stem(root,bone,[-.115,.135,0],[.105,.155,0],.026);
      }else{
        stem(root,bone,[.10,-.06,0],[.285,-.215,0],.023);ball(root,bone,[.295,-.224,0],[.032,.030,.028]);
        if(kind==="mutton")for(const i of [1,2]){stem(root,bone,[.10,-.05,i*.062],[.27,-.205,i*.062],.018)}
      }
      root.rotation.set(.14,.34,.06);
    }

    // vidro, líquido, rolha
    const vessels={
      bottle:{glass:[[0,-.25],[.115,-.25],[.130,-.235],[.130,.035],[.112,.085],[.052,.135],[.046,.235],[.058,.242],[.058,.262],[.044,.262]],fill:[[0,-.232],[.112,-.232],[.114,0],[0,0]],cork:[.044,.272,.075]},
      flask:{glass:[[0,-.23],[.165,-.23],[.182,-.205],[.176,-.17],[.062,.085],[.052,.115],[.052,.205],[.070,.215],[.070,.232],[.050,.232]],fill:[[0,-.212],[.160,-.212],[.156,-.175],[.108,-.060],[0,-.060]],cork:[.049,.245,.07]},
      round:{glass:[[0,-.225],[.070,-.215],[.135,-.165],[.163,-.085],[.146,-.005],[.090,.060],[.050,.090],[.046,.200],[.062,.208],[.062,.228],[.044,.228]],fill:[[0,-.208],[.066,-.198],[.126,-.152],[.148,-.085],[.144,-.050],[0,-.050]],cork:[.043,.240,.07]},
      vial:{glass:[[0,-.21],[.060,-.21],[.072,-.198],[.072,.100],[.050,.128],[.050,.158],[.064,.162],[.064,.182],[.048,.182]],fill:[[0,-.196],[.060,-.196],[.060,.030],[0,.030]],cork:[.047,.190,.05]},
      cup:{glass:[[0,-.17],[.105,-.17],[.118,-.158],[.150,.145],[.160,.150],[.158,.164],[.138,.160],[.106,-.140],[0,-.142]],fill:[[0,-.138],[.104,-.138],[.128,.080],[0,.080]]},
      drum:{glass:[[0,-.23],[.150,-.23],[.168,-.212],[.168,-.10],[.160,-.09],[.160,.06],[.168,.07],[.168,.150],[.150,.170],[.085,.178],[.085,.205]],fill:null},
      jar:{glass:[[0,-.21],[.140,-.21],[.156,-.194],[.158,.075],[.140,.108],[.122,.114],[.122,.150]],fill:[[0,-.194],[.138,-.194],[.142,.055],[0,.055]]}
    };
    const vesselShapes=new Map();
    function vessel(root,type,liquid,{glow=false,level=1,stopper=lightWood,body=null}={}){
      if(!vesselShapes.has(type)){const v=vessels[type];vesselShapes.set(type,{glass:turned(v.glass),fill:v.fill&&turned(v.fill),cork:v.cork})}
      const {glass:shell,fill,cork}=vesselShapes.get(type);
      own(root,shell,body??glass());
      if(fill&&liquid!==null&&liquid!==undefined){
        const hex=color(liquid).getHex(),mat=glow?glowGemMat("vessel-"+hex,hex,hex,.75,1):stuff(hex,"smooth",.12);
        const node=own(root,fill,mat);node.scale.y=level;node.position.y=(1-level)*vessels[type].fill[0][1];node.name="Líquido";
      }
      if(cork&&stopper){const [r,y,h]=cork;peg(root,stopper,[0,y,0],r,h);peg(root,stopper,[0,y+h*.42,0],r*1.28,h*.36)}
    }
    function label(root,y=-.09,r=.134,w=.15,h=.10){
      const strip=new THREE.CylinderGeometry(r,r,h,10,1,true,Math.PI-w/r/2,w/r);
      const paper=finish.tag(kinds.get("rotulo")??new THREE.MeshStandardMaterial({color:0xf1e8d2,roughness:.9,side:THREE.DoubleSide}),"plain");kinds.set("rotulo",paper);
      own(root,strip,paper,[0,y,0]);
      for(let i=0;i<3;i++)slab(root,dark,[-.006+i*.004,y+.024-i*.022,-r-.0012],[.082-i*.016,.0065,.0022]);
    }

    function ingot(root,hex,rough=.40){
      const mat=alloyMat("ingot-"+hex,hex,.78,rough),groove=alloyMat("ingot-dark-"+hex,mix(hex,0x15181c,.46).getHex(),.62,.5);
      const wide=.235,deep=.105,top=.80,h=.120,points=[];
      const at=(y,k)=>[[-wide*k,y,-deep*k],[wide*k,y,-deep*k],[wide*k,y,deep*k],[-wide*k,y,deep*k]];
      const rings=[at(-h/2,.955),at(-h/2+.012,1),at(h/2-.014,top+.02),at(h/2,top-.035)],index=[];
      for(const layer of rings)points.push(...layer.flat());
      for(let r=0;r<3;r++)for(let i=0;i<4;i++){const a=r*4+i,b=r*4+(i+1)%4;index.push(a,a+4,b,b,a+4,b+4)}
      index.push(0,1,2,0,2,3,12,14,13,12,15,14);
      const raw=new THREE.BufferGeometry();raw.setAttribute("position",new THREE.Float32BufferAttribute(points,3));raw.setIndex(index);
      const geometry=raw.toNonIndexed();geometry.computeVertexNormals();
      own(root,geometry,mat);
      // cunho rebaixado no topo e marca de fundição
      slab(root,groove,[0,h/2-.001,0],[wide*1.12,.006,deep*.86]);
      slab(root,mat,[0,h/2+.001,0],[wide*1.02,.007,deep*.70]);
      for(const x of [-.05,0,.05])slab(root,groove,[x,h/2+.004,0],[.018,.005,.050],[0,.5,0]);
      root.rotation.set(-.46,.50,.06);
    }
    function heap(root,hex,sparkle){
      const china=stuff(0xe9e6dd,"smooth",.34),rim=stuff(0xb9b3a4,"smooth",.4);
      own(root,turned([[0,-.155],[.085,-.155],[.092,-.142],[.080,-.128],[.150,-.075],[.190,.005],[.196,.020],[.184,.022],[.140,-.060],[0,-.085]],26),china);
      hoop(root,rim,[0,.018,0],.190,[Math.PI/2,0,0],.5);
      const base=color(hex),rows=[];
      for(let r=0;r<=7;r++){const t=r/7;rows.push([.166*t,.115*Math.cos(t*Math.PI/2)**1.25-.004])}
      const cone=turned(rows.reverse(),24),p=cone.getAttribute("position"),tones=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),n=Math.sin(x*91+z*47)*Math.cos(z*83-x*39);p.setY(i,p.getY(i)+n*.007*(1-Math.hypot(x,z)/.18));
        const c=base.clone().multiplyScalar(.90+n*.11);tones.push(c.r,c.g,c.b);
      }
      cone.setAttribute("color",new THREE.Float32BufferAttribute(tones,3));cone.computeVertexNormals();
      own(root,cone,plant);
      for(let i=0;i<14;i++){const a=i*2.4,r=.03+i*.0095;ball(root,stuff(tone(hex,i%2?.80:1.08),sparkle?"smooth":"stone",sparkle?.16:.85),[Math.cos(a)*r,.112*Math.cos(Math.min(1,r/.166)*Math.PI/2)**1.25+.004,Math.sin(a)*r],[.011+i%3*.004,.009+i%3*.003,.011+i%2*.004],[i,i*2,0])}
      stem(root,china,[.09,.03,-.05],[.215,.215,-.10],.019);ball(root,china,[.222,.226,-.102],[.027,.027,.027]);
    }

    function bowl(root,hex,toppings){
      const clay=stuff(0x3e4a50,"stone",.5),lip=stuff(0x6c7b80,"smooth",.4);
      own(root,turned([[0,-.150],[.090,-.150],[.098,-.138],[.092,-.122],[.165,-.065],[.212,.030],[.218,.046],[.206,.048],[.158,-.030],[0,-.050]],28),clay);
      hoop(root,lip,[0,.044,0],.212,[Math.PI/2,0,0],.45);
      own(root,turned([[.202,.026],[.150,.038],[.070,.042],[0,.043]],26),stuff(hex,"smooth",.28));
      toppings.forEach(([tone,x,z,r,flat=.7],i)=>ball(root,stuff(tone,"plain",.55),[x,.046+r*.25,z],[r,r*flat,r*.88],[i*.3,i*1.3,0]));
    }
    function fruit(root,tone,spots,leafy){
      const skin=stuff(tone,"smooth",.24),shade=stuff(mix(tone,0x1b1020,.30).getHex(),"smooth",.3),green=stuff(0x4d8a48,"plain",.6);
      spots.forEach(([x,y,z,r],i)=>{
        ball(root,i%3===2?shade:skin,[x,y,z],[r,r*.97,r]);
        ball(root,stuff(0x2f2a22,"plain",.8),[x+r*.12,y+r*.92,z],[r*.16,r*.10,r*.16]);
        if(leafy)stem(root,stuff(0x5e7a35,"plain",.7),[x+r*.1,y+r*.9,z],[.01,.205,0],.0058);
      });
      for(const s of [-1,1])leaf(root,green,[s*.012,.196,0],.13,.045,[.25,s*.6,s*.95]);
    }
    let leafShape=null;
    function leaf(root,mat,at,length,width,turn){
      leafShape??=plate([[0,0],[-.5,.22,-.42,.72,0,1],[.42,.72,.5,.22,0,0]],.06,.03,4);
      const node=own(root,leafShape,mat,at,[width,length,width*.8],turn);
      return node;
    }
    function loaf(root,hex,cuts){
      const crumb=stuff(mix(hex,0xfff0cf,.62).getHex(),"hide",.9),dusk=mix(hex,0x5b2a10,.45),pale=mix(hex,0xffe3ae,.35),rows=[];
      for(let i=0;i<=16;i++){const t=i/16,r=Math.sin(Math.PI*(.04+t*.92))**.42;rows.push([-.27+t*.54,.012*Math.sin(t*Math.PI),.125*r,.130*r])}
      own(root,hull(rows,(t,up,c,a,row)=>{c.copy(color(hex)).lerp(dusk,Math.max(0,up)*.66+.10*Math.sin(row*1.7+a*3)).lerp(pale,Math.max(0,-up)*.8)},22),crust,[0,-.02,0],[1,.92,1]);
      for(let i=0;i<cuts;i++){const x=(i-(cuts-1)/2)*.115;ball(root,crumb,[x,.088-Math.abs(x)*.10,0],[.020,.016,.088],[0,.52,0])}
      root.rotation.set(.20,.36,.05);
    }

    function medallion(root,ground,accent,draw,glow=0){
      const gold=alloyMat("medalha",0xd9ab52,.80,.26),field=stuff(ground,"smooth",.35);
      mesh(root,rod,gold,[0,0,0],[.205,.040,.205],[Math.PI/2,0,0]);
      mesh(root,rod,field,[0,0,-.006],[.170,.044,.170],[Math.PI/2,0,0]);
      hoop(root,gold,[0,0,-.026],.182,[0,0,0],.7);
      for(let i=0;i<12;i++){const a=i*tau/12;ball(root,gold,[Math.cos(a)*.188,Math.sin(a)*.188,-.022],[.011,.011,.008])}
      hoop(root,gold,[0,.226,0],.030,[0,Math.PI/2,0],1.4);
      const mark=glow?glowGemMat("medalha-"+accent,accent,accent,glow,1):alloyMat("medalha-marca-"+accent,accent,.45,.30);
      draw(mark,gold);
      if(glow)glowHalo(root,root,accent,[0,0,-.08],.46,.34);
    }
    const sigils={
      light_sigil:root=>medallion(root,0x3b2f5a,0xffe49a,mark=>{
        ball(root,mark,[0,0,-.034],[.044,.044,.018]);
        for(let i=0;i<8;i++){const a=i*tau/8;slab(root,mark,[Math.cos(a)*.092,Math.sin(a)*.092,-.032],[i%2?.045:.066,.016,.012],[0,0,a])}
      },.8),
      druid_sigil:root=>medallion(root,0x24432f,0x9adf86,mark=>{
        for(let i=0;i<5;i++){const a=(i-2)*.52;leaf(root,mark,[Math.sin(a)*.012,-.052,-.032],.150-Math.abs(i-2)*.018,.050,[0,0,-a])}
        stem(root,mark,[0,-.115,-.034],[0,-.04,-.034],.010);
      }),
      alchemy_sigil:root=>medallion(root,0x173f49,0x9ee6e0,mark=>{
        for(let i=0;i<3;i++){const a=i*tau/3+Math.PI/2,b=(i+1)*tau/3+Math.PI/2;stem(root,mark,[Math.cos(a)*.105,Math.sin(a)*.105,-.034],[Math.cos(b)*.105,Math.sin(b)*.105,-.034],.0085)}
        hoop(root,mark,[0,0,-.034],.052,[0,0,0],1);ball(root,mark,[0,0,-.034],[.017,.017,.012]);
      }),
      village_sigil:root=>medallion(root,0x6b3a2c,0xf3cf8a,mark=>{
        slab(root,mark,[0,-.034,-.032],[.125,.080,.014]);
        for(const s of [-1,1])slab(root,mark,[s*.038,.040,-.033],[.105,.022,.016],[0,0,-s*.72]);
        slab(root,dark,[0,-.046,-.042],[.030,.056,.008]);slab(root,mark,[.052,.060,-.032],[.018,.040,.012]);
      }),
      canopy_sigil:root=>medallion(root,0x2f4a2a,0xe7c86a,mark=>{
        stem(root,mark,[0,-.115,-.034],[0,-.005,-.034],.013);
        for(const [x,y,r] of [[0,.062,.052],[-.052,.022,.040],[.052,.022,.040],[0,.012,.044]])ball(root,mark,[x,y,-.030],[r,r*.86,.018]);
      }),
      elemental_core(root){
        const hex=color(itemColor("elemental_core")).getHex(),frame=alloyMat("nucleo-aro",0x8a7349,.80,.30);
        ball(root,glowGemMat("nucleo",hex,hex,.95,1),[0,0,0],[.118,.118,.118]);
        for(const turn of [[Math.PI/2,0,0],[.52,.52,0],[-.52,-.52,0]])hoop(root,frame,[0,0,0],.178,turn,.9);
        for(const [x,y,z] of [[.178,0,0],[-.178,0,0],[0,.178,0],[0,-.178,0],[0,0,.178],[0,0,-.178]])ball(root,frame,[x,y,z],[.022,.022,.022]);
        glowHalo(root,root,hex,[0,0,-.05],.62,.55);
      }
    };

    const foods={
      cheese(root,hex){
        const wedge=plate([[-.20,-.085],[.215,-.085],[.215,.095],[-.20,.045]],.20,.010),rind=stuff(0xd08a2a,"hide",.6),hole=stuff(mix(hex,0x9a5e14,.55).getHex(),"smooth",.6);
        own(root,wedge,stuff(hex,"skin",.5));
        slab(root,rind,[.221,.005,0],[.014,.190,.214]);
        for(const s of [-1,1])for(const [x,y,r] of [[-.09,-.03,.022],[.03,.03,.030],[.12,-.035,.024],[.155,.052,.016],[-.02,-.055,.014]])ball(root,hole,[x,y,s*.1065],[r,r*.88,.008]);
        for(const [x,z,r] of [[.02,.04,.022],[.12,-.03,.028],[-.09,-.02,.016]])ball(root,hole,[x,.075+x*.12,z],[r,.008,r*.9]);
        root.rotation.set(-.34,.62,.04);
      },
      cake(root,hex,id){
        const sponge=stuff(id==="cacao_cake"?0x7a4a2c:0xd9a45e,"hide",.85),cream=stuff(hex,"smooth",.40),tartShell=stuff(0xc98f4d,"hide",.8);
        if(id==="cacao_cake"){
          mesh(root,rod,stuff(0xefe6d6,"smooth",.3),[0,-.150,0],[.235,.016,.235]);
          for(const y of [-.105,-.030])mesh(root,rod,sponge,[0,y,0],[.195,.062,.195]);
          mesh(root,rod,cream,[0,-.068,0],[.198,.016,.198]);
        }else{
          own(root,turned([[0,-.150],[.150,-.150],[.205,-.020],[.215,-.012],[.200,.008],[.185,-.010],[0,-.020]],26),tartShell);
          for(let i=0;i<20;i++){const a=i*tau/20;ball(root,tartShell,[Math.cos(a)*.207,-.006,Math.sin(a)*.207],[.021,.017,.021])}
        }
        const top=id==="cacao_cake"?.012:-.004;
        own(root,turned([[.196,top-.012],[.190,top+.012],[.150,top+.020],[0,top+.022]],26),cream);
        const berry=id==="cacao_cake"?0xb92f3c:id==="cherry_crumble"?0x9c1f33:0xc43248;
        for(let i=0;i<8;i++){const a=i*tau/8;ball(root,stuff(berry,"smooth",.18),[Math.cos(a)*.135,top+.040,Math.sin(a)*.135],[.028,.027,.028]);if(id==="cacao_cake")ball(root,edge,[Math.cos(a+.39)*.150,top+.026,Math.sin(a+.39)*.150],[.022,.018,.022])}
        ball(root,stuff(berry,"smooth",.18),[0,top+.045,0],[.036,.034,.036]);leaf(root,stuff(0x4d8a48,"plain",.6),[.02,top+.062,0],.075,.03,[1.2,.4,.3]);
        if(id==="cherry_crumble")for(let i=0;i<26;i++){const a=i*2.4,r=.018+i*.0062;ball(root,stuff(i%2?0xe0b071:0xc08a4a,"hide",.9),[Math.cos(a)*r,top+.026,Math.sin(a)*r],[.014,.011,.013],[i,i,0])}
      },
      jar(root,hex,id){
        vessel(root,"jar",hex);
        const lid=id==="honey"?lightWood:stuff(0xc85a4a,"cloth",.8);
        mesh(root,rod,lid,[0,.156,0],[.136,.046,.136]);
        if(id==="honey"){stem(root,wood,[.03,.10,0],[.165,.345,-.03],.010);for(let i=0;i<4;i++)ball(root,lightWood,[.150+i*.010,.300+i*.020,-.026],[.032-Math.abs(i-1.5)*.005,.010,.032-Math.abs(i-1.5)*.005],[0,0,-.45])}
        else{hoop(root,thread,[0,.128,0],.138,[Math.PI/2,0,0],.8);label(root,-.07,.161,.17,.10)}
      },
      board(root,hex,id){
        const plank=wood,rim=lightWood,herb=stuff(0x5ca856,"plain",.6);
        const base=own(root,plate([[-.26,-.15],[-.30,-.15,-.30,.15,-.26,.15],[.20,.15],[.24,.15,.24,.05,.27,.045],[.35,.045],[.38,.04,.38,-.04,.35,-.045],[.27,-.045],[.24,-.05,.24,-.15,.20,-.15]],.028,.008),plank,[0,-.095,0],[1,1,1],[Math.PI/2,0,0]);base.name="Tábua";
        if(id==="baked_potato"){
          ball(root,stuff(0x9a6a3c,"hide",.85),[-.02,-.010,0],[.175,.078,.108]);ball(root,stuff(0xf6df9c,"skin",.6),[-.02,.040,0],[.120,.036,.045]);
          slab(root,stuff(0xffe58a,"smooth",.25),[-.02,.076,0],[.048,.024,.040],[0,.4,.05]);
        }else{
          const rows=Array.from({length:11},(_,i)=>{const t=i/10,r=Math.sin(Math.PI*(.10+t*.80))**.5;return [-.185+t*.35,0,.050*r,.095*r]}),deep=mix(hex,0x3c1c0c,.5);
          own(root,hull(rows,(t,up,c,a,row)=>{c.copy(color(hex)).lerp(deep,Math.max(0,up)*.35);if(id==="grilled_game"&&row%2)c.lerp(deep,.55);if(id!=="grilled_game"&&row%3===0)c.lerp(color(0xfff1dc),.35)},16),id==="grilled_game"?crust:flesh,[0,-.022,0],[1,1,1],[0,.18,0]);
          for(let i=0;i<3;i++)own(root,turned([[0,-.006],[.040,-.006],[.040,.006],[0,.006]],16),stuff(i%2?0xe4e06a:0xf2ec9a,"smooth",.3),[.120-i*.030,-.058+i*.018,.105-i*.012],[1,1,1],[.5,i*.3,.2]);
        }
        for(let i=0;i<5;i++)leaf(root,herb,[-.10+i*.045,.030+(i%2)*.012,-.03+(i%3)*.03],.060,.022,[1.1,i*1.3,.3]);
        root.rotation.set(-.52,.30,0);void rim;
      },
      mushroom(root,hex){
        const stalk=stuff(0xefe4cf,"skin",.8),cap=color(hex),dusk=mix(hex,0x4a2413,.35);
        for(const [x,z,s] of [[0,0,1],[.125,.05,.58],[-.115,.045,.44]]){
          own(root,turned([[0,-.23],[.058,-.23],[.045,-.17],[.036,-.06],[.040,.02],[0,.03]],16),stalk,[x,-.23*(1-s)*.98,z],[s,s,s]);
          const g=turned([[0,.155],[.060,.150],[.130,.115],[.176,.050],[.182,.020],[.168,.008],[.060,.018],[0,.020]].reverse(),22),p=g.getAttribute("position"),tones=[];
          for(let i=0;i<p.count;i++){const under=p.getY(i)<.022,c=under?color(0xe8d6b6):cap.clone().lerp(dusk,1-p.getY(i)/.155);tones.push(c.r,c.g,c.b)}
          g.setAttribute("color",new THREE.Float32BufferAttribute(tones,3));own(root,g,satin,[x,-.23*(1-s)*.98,z],[s,s,s]);
          for(let i=0;i<7;i++){const a=i*2.4,r=.03+i*.017;ball(root,stuff(0xf4ead6,"plain",.7),[x+Math.cos(a)*r*s,-.23*(1-s)*.98+s*(.152-r*r*3.4),z+Math.sin(a)*r*s],[.013*s,.006*s,.013*s])}
        }
      },
      feather(root,hex){
        const vane=color(hex),dusk=mix(hex,0x39404a,.42),rows=[];
        for(let i=0;i<=18;i++){const t=i/18,w=.074*Math.sin(Math.PI*Math.min(1,t*1.04+.03))**.55*(1-t*.30);rows.push([-.15+t*.44,.055*Math.sin(t*2.1),Math.max(.003,w),.007])}
        own(root,hull(rows,(t,up,c,a,row)=>c.copy(vane).lerp(dusk,(row%4===0?.30:0)+Math.max(0,t-.72)*1.5+Math.abs(up)*.10),14),feathery);
        const quill=stuff(0xf3ead6,"smooth",.4);
        for(let i=0;i<9;i++){const t=i/9,u=(i+1)/9,at=v=>[-.28+v*.56,.055*Math.sin(Math.max(0,(v*.56-.13)/.44)*2.1),0];stem(root,quill,at(t),at(u),.0085*(1-t*.7))}
        for(const s of [-1,1])for(let i=0;i<4;i++)stem(root,stuff(0xffffff,"feather",.9),[-.155+i*.012,0,0],[-.190+i*.014,s*(.035+i*.008),.01],.0035);
        root.rotation.set(.12,-.25,.92);
      },
      hide(root,hex){
        const outside=color(hex),inside=mix(hex,0xf0d9b8,.52),rows=[];
        for(let i=0;i<=6;i++)rows.push([-.215+i*.0717,0,.092,.092]);
        own(root,hull(rows,(t,up,c,a,row)=>c.copy(outside).multiplyScalar(.90+.12*Math.sin(row*2.3+a*4)),20),crust);
        const spiral=stuff(inside.getHex(),"hide",.9);
        for(const s of [-1,1])for(let i=0;i<20;i++){const a=i*.62,r=.082-i*.0038,b=a+.62,q=r-.0038;stem(root,i%2?spiral:stuff(outside.clone().multiplyScalar(.7).getHex(),"hide",.9),[s*.218,Math.cos(a)*r,Math.sin(a)*r],[s*.218,Math.cos(b)*q,Math.sin(b)*q],.0072)}
        const flap=own(root,hull([[-.20,-.090,.010,.10],[0,-.094,.011,.12],[.20,-.090,.010,.09]],(t,u,c)=>c.copy(inside),14),crust,[0,-.004,.055]);flap.name="Aba";
        for(const x of [-.115,.115]){hoop(root,leather,[x,0,0],.098,[0,Math.PI/2,0],.9);ball(root,leather,[x,.040,-.095],[.018,.018,.014])}
        root.rotation.set(.20,.34,.16);
      },
      yarn(root,hex){
        const base=stuff(hex,"wool",.95),shade=stuff(mix(hex,0x3a3640,.22).getHex(),"wool",.95);
        ball(root,base,[0,0,0],[.172,.166,.172]);
        for(let i=0;i<11;i++)mesh(root,ring,i%2?shade:base,[0,0,0],[.169-Math.abs(i%5-2)*.006,.169-Math.abs(i%5-2)*.006,.118],[i*.71,i*1.13,i*.4]);
        let from=[.12,-.115,-.02];for(let i=0;i<9;i++){const to=[.12+Math.sin(i*.8)*.05+i*.018,-.165-Math.abs(Math.sin(i))*.008,-.02-i*.012];stem(root,base,from,to,.0085);from=to}
      },
      lure(root,hex,id){
        const body=color(hex),rows=[];
        if(id==="bait"){
          const worm=stuff(hex,"skin",.4),band=stuff(mix(hex,0x8c3f33,.4).getHex(),"skin",.35);let from=[-.19,.06,0];
          for(let i=0;i<16;i++){const t=(i+1)/16,to=[-.19+t*.38,.06+Math.sin(t*8.4)*.072,Math.cos(t*6)*.030];stem(root,i%4===1?band:worm,from,to,.024-t*.007);ball(root,worm,to,[.024-t*.007,.024-t*.007,.024-t*.007]);from=to}
        }else{
          for(let i=0;i<=10;i++){const t=i/10;rows.push([-.16+t*.30,0,.058*Math.sin(Math.PI*(.07+t*.86))**.7,.040*Math.sin(Math.PI*(.07+t*.86))**.7])}
          own(root,hull(rows,(t,up,c)=>c.copy(body).lerp(color(up>0?0x23333c:0xffffff),Math.abs(up)*.42),14),satin);
          for(const s of [-1,1]){ball(root,stuff(0xf6e7a0,"smooth",.2),[-.108,.014,s*.030],[.013,.013,.008]);ball(root,dark,[-.110,.014,s*.036],[.007,.007,.005])}
          mesh(root,new THREE.CircleGeometry(1,10),stuff(0xd9e6ea,"metal",.2,.8),[-.178,-.030,0],[.034,.046,1],[.5,-1.2,.5]);
          for(let i=0;i<5;i++)stem(root,stuff(i%2?0xe8c06a:hex,"feather",.8),[.135,0,0],[.225,(i-2)*.024,(i%2-.5)*.03],.0055);
        }
        const from=id==="bait"?[.02,.02,0]:[.02,-.050,0];hoop(root,metal,[from[0],from[1]-.020,0],.014,[0,0,0],1.2);
        const hook=[[0,-.03],[0,-.13],[.022,-.170],[.062,-.170],[.080,-.130],[.074,-.100]];
        for(let i=1;i<hook.length;i++)stem(root,metal,[from[0]+hook[i-1][0],from[1]+hook[i-1][1],0],[from[0]+hook[i][0],from[1]+hook[i][1],0],.0062);
      },
      junk(root){
        const boot=stuff(0x5b4a3c,"leather",.7),sole=stuff(0x2b2724,"leather",.8);
        slab(root,boot,[-.075,.055,0],[.145,.250,.145]);ball(root,boot,[.050,-.075,0],[.155,.075,.078]);slab(root,sole,[.022,-.150,0],[.330,.036,.158]);slab(root,sole,[-.085,-.175,0],[.110,.036,.150]);
        slab(root,stuff(0x7b6855,"leather",.8),[-.075,.178,0],[.160,.034,.160]);
        for(let i=0;i<3;i++)slab(root,thread,[.004+i*.012,.080-i*.046,0],[.010,.010,.110],[.25*(i%2?1:-1),0,-.5]);
        stem(root,stuff(0x4f7a48,"plain",.7),[-.12,.20,.02],[.02,.02,.09],.010);stem(root,stuff(0x4f7a48,"plain",.7),[.02,.02,.09],[.10,-.12,.085],.008);
        root.rotation.set(.08,-.4,-.10);
      },
      sprig(root,hex,id){
        const green=stuff(hex,"plain",.62),shade=stuff(mix(hex,0x17321c,.32).getHex(),"plain",.66),stalk=stuff(mix(hex,0x3b4a22,.35).getHex(),"plain",.7);
        for(let i=-1;i<=1;i++){
          const tip=[i*.135,.235-Math.abs(i)*.040,i*.035],root0=[i*.018,-.235,0];stem(root,stalk,root0,tip,.0085);
          for(let j=0;j<(id==="samphire"?5:4);j++){
            const t=.32+j*.16,x=root0[0]+(tip[0]-root0[0])*t,y=root0[1]+(tip[1]-root0[1])*t,z=tip[2]*t;
            for(const s of [-1,1]){
              if(id==="wild_rice")ball(root,j%2?green:stuff(0xd9bd73,"plain",.6),[x+s*.022,y+.030,z],[.012,.030,.012],[0,0,-s*.42]);
              else if(id==="samphire")stem(root,j%2?green:shade,[x,y,z],[x+s*.052,y+.072,z+.01],.0105-j*.001);
              else leaf(root,(i+j)%2?green:shade,[x,y,z],.112-j*.014,.040-j*.004,[.55,s*.5,-s*1.05]);
            }
          }
          if(id==="wild_mint")leaf(root,green,tip,.070,.028,[.2,0,-i*.3]);
        }
        hoop(root,thread,[0,-.165,0],.030,[Math.PI/2,0,0],1.6);
      },
      pod(root,hex,id){
        const rows=[],base=color(hex),dusk=mix(hex,0x2d150e,.42);
        for(let i=0;i<=16;i++){const t=i/16,r=Math.sin(Math.PI*(.05+t*.90))**(id==="cacao"?.62:.55)*(1-t*.16);rows.push([-.215+t*.42,0,.108*r,.100*r])}
        own(root,hull(rows,(t,up,c,a)=>c.copy(base).lerp(dusk,id==="cacao"?.5+.5*Math.cos(a*8):.25*(1-t)+(Math.sin(a*7+t*21)>.8?.35:0)),32),id==="cacao"?crust:satin);
        stem(root,wood,[-.21,0,0],[-.285,.030,0],.014);
        if(id==="prickly_fruit"){for(let i=0;i<34;i++){const t=.10+(i%12)/14,a=i*2.4,r=.104*Math.sin(Math.PI*(.05+t*.90))**.55*(1-t*.16);stem(root,stuff(0xf4e6c2,"smooth",.5),[-.215+t*.42,Math.cos(a)*r,Math.sin(a)*r*.93],[-.215+t*.42,Math.cos(a)*(r+.022),Math.sin(a)*(r+.021)],.0022)}ball(root,stuff(0xe8a83c,"plain",.6),[.206,0,0],[.018,.045,.045])}
        root.rotation.set(.10,-.32,-.88);
      },
      soap(root,hex){
        const block=stuff(hex,"smooth",.26),stamp=stuff(mix(hex,0x7b8d86,.35).getHex(),"smooth",.35);
        own(root,plate([[-.15,-.105],[-.19,-.105,-.19,-.105,-.19,-.065],[-.19,.065],[-.19,.105,-.19,.105,-.15,.105],[.15,.105],[.19,.105,.19,.105,.19,.065],[.19,-.065],[.19,-.105,.19,-.105,.15,-.105]],.062,.024),block,[0,0,0],[1,1,1],[Math.PI/2,0,0]);
        hoop(root,stamp,[0,.056,0],.062,[Math.PI/2,0,0],.6);for(const a of [0,1.05,2.09])slab(root,stamp,[0,.055,0],[.075,.004,.011],[0,a,0]);
        for(const [x,y,z,r] of [[.15,.085,.05,.034],[.19,.060,.01,.022],[.11,.080,.09,.024],[-.15,.075,-.06,.026],[.17,.120,.03,.016]])ball(root,glassMat("bolha",0xe9fbff,.34,.03,0x9fe6ee,.12),[x,y,z],[r,r,r]);
        root.rotation.set(-.55,.44,0);
      },
      charm(root,hex,id){
        const gold=alloyMat("corrente",0xdcb25c,.82,.24),gem=glowGemMat("joia-"+id,hex,hex,.85,1);
        for(let i=0;i<24;i++){const a=-2.55+i*5.1/23;ball(root,gold,[Math.sin(a)*.150,.135+Math.cos(a)*.135,0],[.0135,.0135,.0135])}
        hoop(root,gold,[0,-.055,0],.128,[0,0,0],1.1);hoop(root,gold,[0,-.055,0],.100,[0,0,0],.7);
        if(id==="lucky_charm"){for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;ball(root,gem,[Math.cos(a)*.044,-.055+Math.sin(a)*.044,-.008],[.040,.040,.018])}ball(root,gold,[0,-.055,-.022],[.016,.016,.010])}
        else if(id==="prism_pendant")mesh(root,new THREE.CylinderGeometry(1,1,1,3),gem,[0,-.055,-.004],[.082,.040,.082],[Math.PI/2,0,0]);
        else{const bolt=[[.022,.075],[-.034,-.004],[-.002,-.004],[-.022,-.082],[.036,.012],[.004,.012]];own(root,plate(bolt,.026,.004),gem,[0,-.055,-.006])}
        for(let i=0;i<4;i++){const a=i*Math.PI/2;ball(root,gold,[Math.cos(a)*.128,-.055+Math.sin(a)*.128,-.010],[.017,.017,.012])}
        glowHalo(root,root,color(hex).getHex(),[0,-.05,-.07],.46,.42);
      },
      pouch(root,hex){
        const hideMat=stuff(hex,"leather",.7),dusk=stuff(mix(hex,0x20120a,.36).getHex(),"leather",.75);
        own(root,turned([[0,-.190],[.110,-.186],[.170,-.140],[.186,-.050],[.160,.050],[.092,.112],[.082,.130],[.112,.176],[.120,.186]],20),hideMat);
        hoop(root,thread,[0,.122,0],.090,[Math.PI/2,0,0],1.5);
        for(const s of [-1,1]){stem(root,thread,[s*.02,.120,-.09],[s*.062,.030,-.155],.0085);ball(root,brass,[s*.064,.020,-.158],[.017,.022,.017])}
        slab(root,dusk,[0,-.070,-.172],[.150,.110,.036],[-.10,0,0]);slab(root,dusk,[0,-.020,-.190],[.160,.040,.022],[-.10,0,0]);ball(root,brass,[0,-.032,-.206],[.014,.014,.010]);
      },
      nugget(root,hex){
        const gold=alloyMat("pepita",hex,.86,.24),shape=new THREE.IcosahedronGeometry(1,1),p=shape.getAttribute("position");
        for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.20*Math.sin(x*4.1+y*3.3)*Math.cos(z*3.7-y*2.1);p.setXYZ(i,x*n,y*n,z*n)}
        shape.computeVertexNormals();
        for(const [x,y,z,s,r] of [[-.055,-.040,0,.128,.3],[.100,-.065,.030,.092,1.6],[.020,.075,.020,.082,2.4]])own(root,shape,gold,[x,y,z],[s*1.12,s*.86,s],[r,r*1.7,r*.6]);
      }
    };

    // Frutas e raízes colhidas, com casca lisa e folhas.
    function grown(hex,profile,shade,segments=20){
      const base=color(hex),rows=profile.map(([y,r])=>[y,0,Math.max(.002,r),Math.max(.002,r)]);
      const geometry=hull(rows,(t,up,c,a,row)=>{c.copy(base);shade?.(c,t,a,row)},segments);
      geometry.rotateZ(Math.PI/2);return geometry;
    }
    const smoothProfile=(points,n=18)=>{
      const curve=new THREE.CatmullRomCurve3(points.map(([y,r])=>new THREE.Vector3(r,y,0)));
      return curve.getPoints(n).map(p=>[p.y,p.x]);
    };
    const greenery=()=>stuff(0x4d8a3f,"plain",.6);
    function cluster(root,hex,spots,r,small){
      spots.forEach(([x,y,z],i)=>{ball(root,stuff(tone(hex,.86+.22*Math.abs(Math.sin(i*2.7))),"smooth",.20),[x,y,z],[r,r,r]);if(small)ball(root,stuff(0x2a2030,"plain",.7),[x,y+r*.94,z-r*.2],[r*.16,r*.08,r*.16])});
    }
    const produce={
      strawberry(root,hex){
        own(root,grown(hex,smoothProfile([[-.215,.004],[-.190,.050],[-.100,.118],[.010,.152],[.090,.135],[.125,.070],[.130,.004]]),(c,t)=>c.lerp(color(0xf6c9a0),Math.max(0,t-.86)*3)),satin);
        for(let i=0;i<44;i++){const y=-.180+(i/44)*.275,r=y<.01?.152*Math.sin(Math.min(1,(y+.225)/.235)*Math.PI/2)**.85:.152-(y-.01)*.36,a=i*2.4;ball(root,stuff(0xf6dc7a,"smooth",.3),[Math.cos(a)*r,y,Math.sin(a)*r],[.0078,.012,.0078],[0,-a,0])}
        for(let i=0;i<7;i++){const a=i*tau/7;leaf(root,greenery(),[0,.126,0],.135,.046,[Math.PI/2+.30,0,a])}
        stem(root,greenery(),[0,.125,0],[.025,.215,.01],.010);
      },
      dragon_fruit(root,hex){
        own(root,grown(hex,smoothProfile([[-.200,.010],[-.180,.075],[-.080,.148],[.040,.152],[.140,.100],[.195,.030],[.205,.004]])),satin);
        for(let i=0;i<22;i++){const t=i/22,y=-.150+t*.32,r=.146*Math.cos((y-.0)/.26),a=i*2.4;leaf(root,i%3?greenery():stuff(tone(hex,.9),"smooth",.4),[Math.cos(a)*r,y,Math.sin(a)*r],.105,.036,[Math.sin(a)*.75,0,-Math.cos(a)*.75])}
        for(let i=0;i<5;i++){const a=i*tau/5;leaf(root,greenery(),[0,.185,0],.120,.030,[Math.sin(a)*.45,0,-Math.cos(a)*.45])}
      },
      blackberry(root,hex){
        const spots=[];for(let i=0;i<44;i++){const y=1-(i+.5)*2/44,r=Math.sqrt(1-y*y),a=i*2.4;spots.push([Math.cos(a)*r*.108,y*.142-.02,Math.sin(a)*r*.108])}
        cluster(root,hex,spots,.034);for(let i=0;i<6;i++){const a=i*tau/6;leaf(root,greenery(),[0,.118,0],.105,.036,[Math.PI/2+.35,0,a])}stem(root,greenery(),[0,.12,0],[.02,.225,0],.009);
      },
      jabuticaba(root,hex){
        stem(root,wood,[-.215,.105,.03],[.215,.150,.03],.027);
        cluster(root,tone(hex,.62),[[-.125,.020,-.02],[.010,.035,-.03],[.130,.055,-.015],[-.060,-.090,-.01],[.075,-.075,-.02]],.073,true);
      },
      acerola(root,hex){
        for(const [x,y,s] of [[-.095,-.080,1],[.100,-.060,.94]]){
          own(root,grown(hex,smoothProfile([[-.092,.012],[-.075,.066],[0,.096],[.060,.082],[.078,.030],[.070,.004]]),(c,t,a)=>c.multiplyScalar(.94+.06*Math.cos(a*3))),satin,[x,y,0],[s,s,s]);
          stem(root,greenery(),[x,y+.068*s,0],[.010,.200,0],.0075);
        }
        leaf(root,greenery(),[.010,.195,0],.150,.055,[.2,0,-1.0]);leaf(root,greenery(),[.010,.195,0],.130,.050,[.2,0,1.05]);
      },
      lime(root,hex){
        own(root,grown(hex,smoothProfile([[-.185,.004],[-.165,.030],[-.120,.100],[0,.146],[.115,.104],[.158,.034],[.172,.004]]),(c,t,a,row)=>c.multiplyScalar(.95+.07*Math.sin(row*9.1+a*7))),crust);
        ball(root,greenery(),[0,.165,0],[.022,.012,.022]);leaf(root,greenery(),[.01,.165,0],.140,.055,[.35,0,-.95]);
      },
      pomegranate(root,hex){
        own(root,grown(hex,smoothProfile([[-.165,.012],[-.150,.080],[-.040,.160],[.060,.152],[.120,.085],[.140,.040],[.172,.046]]),(c,t,a)=>c.lerp(color(0xe9b25c),Math.max(0,Math.sin(a*2+t*4))*.24)),satin);
        for(let i=0;i<6;i++){const a=i*tau/6;leaf(root,stuff(tone(hex,.78),"smooth",.5),[Math.cos(a)*.036,.160,Math.sin(a)*.036],.066,.032,[Math.sin(a)*.42,0,-Math.cos(a)*.42])}
      },
      grapes(root,hex){
        const spots=[];[[.115,7,.082],[.045,6,.076],[-.030,5,.060],[-.100,3,.040],[-.165,1,0]].forEach(([y,n,r],row)=>{for(let i=0;i<n;i++){const a=i*tau/n+row*.6;spots.push([Math.cos(a)*r,y,Math.sin(a)*r])}});
        cluster(root,hex,spots,.050);stem(root,wood,[0,.120,0],[.010,.255,0],.012);
        for(const s of [-1,1])leaf(root,greenery(),[.006,.195,0],.150,.075,[.35,s*.4,s*1.15]);
      },
      starfruit(root,hex){
        const g=grown(hex,smoothProfile([[-.205,.006],[-.170,.060],[-.060,.135],[.060,.138],[.165,.070],[.200,.008]]),(c,t,a)=>c.lerp(color(0x9fb83a),Math.max(0,Math.cos(a*5))*.45),40),p=g.getAttribute("position");
        for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=.66+.40*Math.pow(.5+.5*Math.cos(a*5),1.5);p.setX(i,x*k);p.setZ(i,z*k)}
        g.computeVertexNormals();own(root,g,satin);stem(root,wood,[0,.195,0],[.010,.245,0],.010);root.rotation.set(-.30,.2,-.55);
      },
      potato(root,hex){
        const g=grown(hex,smoothProfile([[-.205,.010],[-.185,.070],[-.070,.118],[.050,.110],[.165,.085],[.205,.010]]),(c,t,a,row)=>c.multiplyScalar(.90+.12*Math.sin(row*2.1+a*3))),p=g.getAttribute("position");
        for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*1.12+Math.sin(y*11)*.016)}
        g.computeVertexNormals();own(root,g,crust);for(let i=0;i<8;i++){const a=i*2.4,y=-.13+i*.036;ball(root,stuff(tone(hex,.62),"hide",.9),[Math.cos(a)*.118+Math.sin(y*11)*.016,y,Math.sin(a)*.104],[.013,.009,.013])}
        root.rotation.set(-.2,.3,1.15);
      },
      beet(root,hex){
        own(root,grown(hex,smoothProfile([[-.270,.003],[-.215,.014],[-.140,.070],[-.030,.142],[.060,.120],[.100,.050],[.105,.006]]),(c,t,a,row)=>c.multiplyScalar(row%3===0?.86:1)),satin);
        for(let i=0;i<5;i++){const x=(i-2)*.055,h=.255-Math.abs(i-2)*.020;stem(root,stuff(0xa8324f,"smooth",.4),[x*.25,.095,0],[x,h-.06,(i%2)*.03],.0085);leaf(root,i%2?greenery():stuff(0x5f9a48,"plain",.6),[x*.92,h-.085,(i%2)*.03],.150,.066,[.18,0,-x*3.4])}
      },
      carrot(root,hex){
        own(root,grown(hex,smoothProfile([[-.265,.004],[-.200,.026],[-.060,.060],[.070,.088],[.110,.072],[.118,.006]]),(c,t,a,row)=>c.multiplyScalar((row*7)%5===0?.80:1)),satin);
        for(let i=0;i<9;i++){const x=Math.sin(i*2.4)*.075,z=Math.cos(i*2.4)*.04,top=[x,.285-Math.abs(x)*.5,z];stem(root,greenery(),[x*.2,.108,z*.2],top,.0052);for(let j=0;j<3;j++)leaf(root,i%2?greenery():stuff(0x6aa845,"plain",.6),[x*(.5+j*.2),.17+j*.035,z*(.5+j*.2)],.052,.020,[.4,j*2,(j%2?-1:1)*.9])}
      },
      beans(root,hex){
        for(const [x,z,r] of [[-.085,0,.20],[.020,-.02,-.05],[.115,.01,-.26]]){
          const g=grown(hex,smoothProfile([[-.235,.004],[-.205,.018],[-.060,.034],[.120,.034],[.200,.018],[.230,.004]]),(c,t)=>c.multiplyScalar(.92+.12*Math.sin(t*26))),p=g.getAttribute("position");
          for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1+.20*Math.sin(y*36))+y*y*.9);p.setZ(i,p.getZ(i)*.68)}
          g.computeVertexNormals();own(root,g,satin,[x,0,z],[1,1,1],[0,0,r]);stem(root,greenery(),[x-Math.sin(r)*.22+.045,Math.cos(r)*.222,z],[x-Math.sin(r)*.25+.050,Math.cos(r)*.262,z],.0085);
        }
      }
    };

    function bucket(root,liquid,lava){
      const steel=alloyMat("balde",0xa9bac2,.70,.34),band=alloyMat("balde-aro",0x6f838d,.70,.40);
      own(root,turned([[0,-.170],[.118,-.170],[.126,-.160],[.166,.145],[.176,.152],[.176,.166],[.160,.166],[.156,.146],[.118,-.145],[0,-.148]],26),steel);
      for(const [y,r] of [[-.120,.134],[.075,.160]])hoop(root,band,[0,y,0],r,[Math.PI/2,0,0],.8);
      if(liquid!==null)own(root,turned([[.155,.134],[.080,.139],[0,.140]],24),lava?glowGemMat("balde-lava",liquid,0xff5a12,.9,1):stuff(liquid,"smooth",.08));
      for(const s of [-1,1]){ball(root,band,[s*.172,.118,0],[.020,.026,.026])}
      for(let i=0;i<12;i++){const a=i/12*Math.PI,b=(i+1)/12*Math.PI,at=t=>[Math.cos(t)*.176,.118+Math.sin(t)*.205,-Math.sin(t)*.075];stem(root,metal,at(a),at(b),.0075)}
      const grip=[Math.PI*.40,Math.PI*.60].map(t=>[Math.cos(t)*.176,.118+Math.sin(t)*.205,-Math.sin(t)*.075]);stem(root,wood,grip[0],grip[1],.016);
    }
    function crate(root,hex){
      const plank=lightWood,frame=wood,paint=stuff(hex,"wood",.7);
      slab(root,frame,[0,-.01,0],[.375,.285,.265]);
      for(const z of [-1,1])for(let i=0;i<4;i++)slab(root,i%2?plank:paint,[0,-.115+i*.070,z*.136],[.395,.060,.020]);
      for(const x of [-1,1]){for(let i=0;i<4;i++)slab(root,plank,[x*.192,-.115+i*.070,0],[.020,.060,.262]);for(const z of [-1,1]){slab(root,frame,[x*.186,-.01,z*.143],[.040,.310,.030]);for(const y of [-.135,.112])ball(root,brass,[x*.186,y,z*.161],[.010,.010,.007])}hoop(root,thread,[x*.208,.030,0],.044,[0,Math.PI/2,0],1.3)}
      for(let i=0;i<4;i++)slab(root,i%2?plank:frame,[0,.142,-.102+i*.068],[.400,.022,.060]);
      for(const z of [-1,1])slab(root,metal,[0,-.012,z*.150],[.085,.085,.010],[0,0,Math.PI/4]);
      for(const z of [-1,1])slab(root,paint,[0,-.012,z*.157],[.055,.055,.008],[0,0,Math.PI/4]);
      root.rotation.set(-.16,.42,0);
    }
    function shellPlate(root,hex){
      const light=stuff(tone(hex,1.12),"scale",.34),deep=stuff(tone(hex,.66),"scale",.42);
      for(let i=0;i<4;i++){
        const w=.205-Math.abs(i-1.2)*.022;
        ball(root,deep,[0,.140-i*.094,.012-i*.010],[w*1.02,.074,.074],[-.34,0,0]);
        ball(root,light,[0,.150-i*.094,-.004-i*.010],[w,.066,.072],[-.34,0,0]);
        for(const s of [-1,1])ball(root,deep,[s*w*.72,.134-i*.094,-.050-i*.008],[.022,.018,.014]);
      }
      stem(root,light,[0,.185,-.060],[0,-.175,-.092],.012);
      for(const s of [-1,1])mesh(root,new THREE.ConeGeometry(1,1,7),deep,[s*.150,-.205,.0],[.026,.080,.026],[Math.PI,0,s*-.25]);
      root.rotation.set(.08,-.38,.06);
    }
    function tile(root,hex){
      const glaze=stuff(hex,"stone",.34),rim=stuff(tone(hex,.72),"stone",.55);
      own(root,plate([[-.19,-.15],[-.19,-.19,-.19,-.19,-.15,-.19],[.15,-.19],[.19,-.19,.19,-.19,.19,-.15],[.19,.15],[.19,.19,.19,.19,.15,.19],[-.15,.19],[-.19,.19,-.19,.19,-.19,.15]],.050,.012),rim);
      slab(root,glaze,[0,0,-.030],[.315,.315,.026]);slab(root,rim,[0,0,-.046],[.205,.205,.010],[0,0,Math.PI/4]);slab(root,glaze,[0,0,-.051],[.165,.165,.012],[0,0,Math.PI/4]);
      for(const x of [-1,1])for(const y of [-1,1])ball(root,metal,[x*.158,y*.158,-.040],[.017,.017,.012]);
      root.rotation.set(.10,-.36,.08);
    }
    function gasTube(root,hex){
      const cap=alloyMat("gas-tampa",0xb98f49,.74,.32);
      own(root,turned([[0,-.185],[.104,-.185],[.112,-.172],[.112,.172],[.104,.185],[0,.185]],22),glass());
      const cloud=glowGemMat("gas-nuvem-"+hex,hex,hex,.55,.42);
      for(let i=0;i<9;i++){const a=i*2.4,y=-.130+i*.032;ball(root,cloud,[Math.cos(a)*.040,y,Math.sin(a)*.040],[.048+i%3*.010,.040+i%3*.008,.048+i%2*.010])}
      for(const s of [-1,1]){mesh(root,rod,cap,[0,s*.205,0],[.122,.050,.122]);hoop(root,brass,[0,s*.176,0],.119,[Math.PI/2,0,0],.9)}
      mesh(root,rod,dark,[0,.248,0],[.034,.044,.034]);hoop(root,cap,[0,.276,0],.044,[Math.PI/2,0,0],1.4);
    }
    function pedalDrive(root,hex){
      const steel=alloyMat("pedal-aco",0x8f9ea6,.74,.34),paint=stuff(hex,"smooth",.4);
      const teeth=22;
      mesh(root,rod,steel,[-.055,0,0],[.150,.022,.150],[Math.PI/2,0,0]);mesh(root,rod,paint,[-.055,0,0],[.108,.030,.108],[Math.PI/2,0,0]);
      for(let i=0;i<teeth;i++){const a=i*tau/teeth;slab(root,steel,[-.055+Math.cos(a)*.156,Math.sin(a)*.156,0],[.022,.017,.020],[0,0,a])}
      for(let i=0;i<5;i++){const a=i*tau/5;ball(root,brass,[-.055+Math.cos(a)*.068,Math.sin(a)*.068,-.018],[.013,.013,.008])}
      mesh(root,rod,steel,[.215,.090,0],[.062,.026,.062],[Math.PI/2,0,0]);
      for(let i=0;i<12;i++){const a=i*tau/12;slab(root,steel,[.215+Math.cos(a)*.066,.090+Math.sin(a)*.066,0],[.016,.012,.020],[0,0,a])}
      for(const s of [-1,1])for(let i=0;i<9;i++){const t=(i+.5)/9,x=-.055+t*.270+(s>0?-.055:.02)*(1-t),y=s*(.158-t*.092)+t*.090;slab(root,i%2?dark:steel,[x,y,0],[.030,.017,.026],[0,0,-s*.33+.33])}
      stem(root,steel,[-.055,0,-.060],[-.055,0,.060],.021);
      for(const s of [-1,1]){stem(root,steel,[-.055,0,s*.055],[-.055+s*.105,s*-.150,s*.055],.015);slab(root,stuff(0x2a2e30,"leather",.8),[-.055+s*.108,s*-.154,s*.098],[.098,.028,.072]);slab(root,brass,[-.055+s*.108,s*-.154,s*.098],[.070,.034,.012])}
      root.rotation.set(-.12,-.42,.04);
    }
    const labware={
      beaker(root,hex){
        own(root,turned([[0,-.190],[.130,-.190],[.142,-.176],[.142,.150],[.158,.172],[.150,.178],[.132,.150],[.130,-.170],[0,-.174]],26),glass());
        own(root,turned([[0,-.168],[.126,-.168],[.127,-.020],[0,-.020]],24),stuff(0x6fc6d9,"smooth",.08));
        for(let i=0;i<5;i++)slab(root,edge,[i%2?-.012:0,-.110+i*.052,-.1435],[i%2?.045:.075,.0060,.003]);
      },
      graduated_cylinder(root){
        mesh(root,rod,glass(),[0,-.255,0],[.105,.022,.105]);
        own(root,turned([[0,-.244],[.052,-.244],[.056,-.234],[.056,.245],[.072,.262],[.064,.268],[.048,.245],[.047,-.226],[0,-.228]],20),glass());
        own(root,turned([[0,-.224],[.045,-.224],[.045,.050],[0,.044]],18),stuff(0x6fc6d9,"smooth",.08));
        for(let i=0;i<9;i++)slab(root,edge,[i%2?-.006:0,-.190+i*.048,-.0575],[i%2?.026:.044,.0050,.003]);
      },
      test_tube(root,hex){
        const tube=turned([[.002,-.250],[.030,-.242],[.050,-.216],[.056,-.185],[.056,.200],[.068,.210],[.064,.218],[.047,.205],[.046,-.180],[.002,-.236]],18),g=new THREE.Group();g.rotation.z=-.30;root.add(g);
        own(g,tube,glass());own(g,turned([[.002,-.234],[.030,-.224],[.045,-.182],[.045,.010],[0,.012]],16),stuff(hex,"smooth",.1));peg(g,lightWood,[0,.236,0],.046,.055);
      }
    };
    labware.glass_myc_field_sample=labware.test_tube;

    const alias={raw_game:"game"},liquids=/water|acid|alkali|ammonia|ethanol|(^|_)oil|peroxide|indicator|solution|tetraammine|antidote|bath|nitrogen|mash|medium|resin|gel|mucus/;
    const powders=/sulfur|sulfate|fertilizer|lime|salt|pigment|nitrate|chloride|hydroxide|carbon|oxide|dust|abrasive|adsorbent|exchange|alginate|mix|precipitate|residue/;
    function build(root,id,liquid){
      if(typeof id!=="string")return false;
      const hex=color(itemColor(id)).getHex(),prey=/^(raw|cooked)_(.+)$/.exec(id);
      if(prey){
        const cooked=prey[1]==="cooked",kind=prey[2];
        if(kind==="shrimp")shrimp(root,cooked,hex);
        else if(fishShapes[kind])fish(root,kind,cooked,hex);
        else if(["chicken","game","rabbit","venison","beef","pork","mutton"].includes(alias[id]??kind))meat(root,alias[id]??kind,cooked,hex);
        else return false;
        return true;
      }
      if(sigils[id]){sigils[id](root);return true}
      if(produce[id]){produce[id](root,hex);return true}
      if(labware[id]){labware[id](root,hex);return true}
      if(globalThis.QuimiCraftVehicles?.itemData[id]&&id.startsWith("kit_")){crate(root,hex);return true}
      if(id==="pedal_drive"){pedalDrive(root,hex);return true}
      if(["chitin","sentinel_crust","furnace_carapace","geode_carapace","ember_scale"].includes(id)){shellPlate(root,hex);return true}
      if(["ceramic_plate","armor_plate","refractory_plate"].includes(id)){tile(root,hex);return true}
      if(/ingot$|plated_iron|tempered_alloy|sodium_metal/.test(id)&&id!=="corrupted_ingot"){ingot(root,hex,id==="sodium_metal"?.55:.40);return true}
      const food={cheese:"cheese",cacao_cake:"cake",berry_tart:"cake",cherry_crumble:"cake",honey:"jar",prickly_jam:"jar",alpine_compote:"jar",mint_fish:"board",fish_fillet:"board",grilled_game:"board",
        forest_mushroom:"mushroom",feather:"feather",hide:"hide",wool:"yarn",soot_silk:"yarn",bait:"lure",herb_bait:"lure",mineral_lure:"lure",fishing_junk:"junk",
        wild_mint:"sprig",samphire:"sprig",wild_rice:"sprig",cacao:"pod",prickly_fruit:"pod",soap:"soap",lucky_charm:"charm",prism_pendant:"charm",storm_focus:"charm",backpack_pouch:"pouch",gold_nugget:"nugget"}[id];
      if(food){foods[food](root,hex,id);return true}
      if(id==="bread"||id==="carrot_loaf"){loaf(root,hex,id==="bread"?4:3);return true}
      if(["berries","alpine_berries","wild_cherries","pine_nuts"].includes(id)){
        if(id==="pine_nuts")fruit(root,hex,[[-.07,-.06,0,.052],[.05,-.08,.03,.050],[.10,.01,-.02,.048],[-.02,.03,-.04,.054],[-.12,.03,.03,.046],[.03,.09,.02,.048]],false);
        else if(id==="wild_cherries")fruit(root,hex,[[-.105,-.075,0,.082],[.100,-.095,.020,.082],[.005,-.030,-.070,.078]],true);
        else fruit(root,hex,[[-.080,-.020,-.03,.066],[.055,-.010,-.05,.068],[-.015,-.100,-.02,.066],[.115,-.080,.02,.060],[-.125,-.095,.03,.058],[-.020,.065,.02,.062],[.060,.065,.05,.056]],false);
        return true;
      }
      const bowls={bog_risotto:[[0x8b5a3c,-.07,.03,.034],[0x8b5a3c,.08,-.04,.030],[0x5f8f49,.02,.09,.022,.3],[0xf3e7c6,.0,-.07,.024]],shellfish_broth:[[0xf0946a,-.07,.03,.036],[0xf6d9c0,.07,-.05,.034,.5],[0xf0946a,.05,.08,.030],[0x4f8f4a,-.02,-.09,.018,.3]],
        mushroom_rice:[[0xb98a5a,-.07,.03,.040,.5],[0xb98a5a,.08,-.03,.036,.5],[0xe9ddc6,.01,.08,.030],[0x5f8f49,.02,-.08,.018,.3]],veggie_stew:[[0xe58a35,-.07,.03,.034],[0x5f9a49,.08,-.04,.030],[0xd8503c,.03,.09,.028],[0xf0d27a,-.03,-.08,.028]],
        fish_stew:[[0xf4e3cc,-.06,.03,.044,.5],[0xe58a35,.09,-.03,.028],[0x5f9a49,.03,.09,.020,.3],[0xf4e3cc,.01,-.08,.036,.5]],grain_porridge:[[0xc98f4d,-.05,.05,.020],[0xc98f4d,.07,-.05,.018],[0x9c3348,.02,.03,.028],[0x9c3348,-.06,-.05,.024]],pine_porridge:[[0xb98546,-.06,.04,.022],[0xb98546,.07,-.04,.022],[0xb98546,.02,.09,.020],[0xf6efda,-.02,-.07,.026]]};
      if(bowls[id]){bowl(root,hex,bowls[id]);return true}
      if(/^(water_|lava_)?bucket$/.test(id)){const lava=id==="lava_bucket";bucket(root,liquid?.color??(lava?0xf58f3d:id==="water_bucket"?0x58b5d6:null),lava);return true}
      if(/bucket/.test(id))return false;
      if(id==="cup"||id==="water_cup"){vessel(root,"cup",liquid?.color??(id==="water_cup"?0x58b5d6:null));return true}
      if(id==="glass_bottle"){vessel(root,"bottle",null);return true}
      if(id==="flask"){vessel(root,"flask",null,{stopper:null});return true}
      if(id==="distillation_flask"){vessel(root,"round",0x9fd8e4,{level:.8,stopper:dark});stem(root,glass(),[.045,.150,0],[.235,.055,0],.019);return true}
      if(id==="potion_vial"||id==="sample_vial"){vessel(root,"vial",null);return true}
      if(id==="water_sample_bottle"){vessel(root,"bottle",0x6fb9c9,{level:.9});label(root,-.10,.133);return true}
      if(id==="chemical_bottle"){vessel(root,"bottle",0xc98a4a,{stopper:dark,body:glassMat("ambar",0xc07a34,.55,.08,0x40200a,.15)});label(root,-.10,.133);return true}
      if(id==="petrifying_vial"){vessel(root,"vial",0x9aa39a,{glow:false,stopper:dark});hoop(root,parts.stone,[0,-.07,0],.076,[Math.PI/2,0,0],1.4);return true}
      if(id==="sealed_sample"){vessel(root,"vial",hex,{stopper:brass});label(root,-.07,.0745,.09,.10);return true}
      if(["hazardous_container","sealed_gas_container","reinforced_acid_container","oxygen_refill"].includes(id)){
        const shell={hazardous_container:0xe0b32e,sealed_gas_container:0x7d95a0,reinforced_acid_container:0x4d5f66,oxygen_refill:0x4f9fc0}[id];
        vessel(root,"drum",null,{body:stuff(shell,id==="hazardous_container"?"smooth":"metal",.34,id==="hazardous_container"?.05:.6)});
        for(const y of [-.155,.110])hoop(root,metal,[0,y,0],.166,[Math.PI/2,0,0],1.1);
        mesh(root,rod,dark,[0,.212,0],[.060,.046,.060]);hoop(root,brass,[0,.246,0],.046,[Math.PI/2,0,0],1.5);
        slab(root,dark,[0,-.020,-.160],[.120,.105,.014]);slab(root,stuff(id==="oxygen_refill"?0xe9f6fb:0xffd34f,"smooth",.4),[0,-.020,-.168],[.070,.070,.010],[0,0,Math.PI/4]);slab(root,dark,[0,-.018,-.176],[.011,.040,.006]);
        return true;
      }
      const alchemy=globalThis.QuimiCraftAlchemy?.itemData[id];
      if(alchemy||id==="venom"||id==="medusa_tear"||id.startsWith("dragon_saliva_")){
        const tone=color(alchemy?.color??itemColor(id)).getHex(),shape=/sample/.test(id)?"vial":id.startsWith("dragon_saliva_")?"flask":"round";
        vessel(root,shape,tone,{glow:!/sample/.test(id)});
        if(shape==="round"){hoop(root,brass,[0,.075,0],.054,[Math.PI/2,0,0],1.7);for(let i=0;i<4;i++)ball(root,glassMat("bolha",0xe9fbff,.34,.03,0x9fe6ee,.12),[Math.cos(i*2)*.06,-.13+i*.028,Math.sin(i*2)*.06],[.012,.012,.012])}
        if(/sample/.test(id))label(root,-.09,.0745,.09,.09);
        else glowHalo(root,root,tone,[0,-.08,-.08],.42,.34);
        return true;
      }
      if(/^(hydrogen|oxygen|chlorine|carbon_dioxide|steam)$/.test(id)){gasTube(root,hex);return true}
      if(/crystal|quartz|_core|cell|filter|strip|badge|rod|kit|ampoule|graphite|osmotic|cartridge|flashlight/.test(id))return false;
      if(liquids.test(id)){
        const glowing=/glow|oscillating|nitrogen|acid/.test(id);
        vessel(root,/acid|alkali|ammonia|ethanol|indicator|solution/.test(id)?"flask":"bottle",hex,{glow:glowing,stopper:/acid|alkali|nitrogen/.test(id)?dark:lightWood});
        if(!/acid|alkali|ammonia|ethanol|indicator|solution/.test(id))label(root,-.10,.133);
        if(glowing)glowHalo(root,root,hex,[0,-.08,-.08],.42,.36);
        return true;
      }
      if(powders.test(id)){heap(root,hex,/salt|chloride|sulfate|nitrate|silver|abrasive/.test(id));return true}
      return false;
    }
    return {build,grown:id=>!!produce[id]};
  }
  return {create};
})();
