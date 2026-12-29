
"use strict";

globalThis.QuimiCraftNPCLooks=(()=>{
  const palettes={
    field:[0x6d8656,0xb66c43,0x858149,0x477b83,0xa68052],
    forest:[0x537758,0x795647,0x496956,0x876d39,0x6a5a76],
    snow:[0x436379,0x76668c,0xb16b48,0x617b8f,0x83605c],
    coast:[0x3d8387,0xc78152,0x6e8da9,0x875773,0x7d915c],
    dry:[0x9c6940,0x85764f,0x6f8279,0xc8825b,0x8b5b64],
    volcanic:[0x6a5362,0x995e49,0x5b7070,0xa3794e,0x746176]
  };
  const bodies=[[.87,1.0,.89],[.99,1,1],[1.14,.98,1.08],[1.25,.94,1.16],[.94,1.075,.97]];
  const faces=[[.92,1.04,1.03],[1.08,.96,.96],[.98,1.08,1.12],[1.05,1.01,1.03],[.94,.94,1.01]];
  function hash(seed,value){
    let n=(2166136261^seed)>>>0;
    for(const c of String(value))n=Math.imul(n^c.charCodeAt(0),16777619);
    return n>>>0;
  }
  function describe(seed,id,opts={}){
    const marker=hash(seed,id);
    let state=marker;
    const next=()=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296;
    };
    const choose=list=>list[Math.floor(next()*list.length)];
    let [width,height,depth]=choose(bodies);
    const [faceW,faceH,faceD]=choose(faces);
    const child=opts.age==="child";
    if(child){width*=.94;depth*=.94}
    const tone=choose(palettes[opts.culture]||palettes.field);
    const coat=opts.uniform?opts.color:tone;
    const attire=child?choose(["hoodie","overalls","vest"]):opts.uniform?"uniform":
      opts.culture==="snow"?choose(["coat","coat","vest"]):opts.culture==="dry"?choose(["tunic","scarf","vest"]):
      choose(["vest","overalls","tunic","coat","scarf"]);
    const scale=opts.scale??(child?.59+next()*.10:.88+next()*.21);
    return {marker,child,scale,width,height,depth,coat,attire,faceW:faceW*(child?1.03:1),faceH:faceH*(child?1.04:1),faceD,
      eye:choose([0x4d3028,0x98642d,0x476953,0x435888,0x594826]),spacing:1+(next()-.5)*.19,
      nose:.79+next()*.42,hair:choose(["crop","parted","curls","braid","bob","bun","waves","shaved"]),
      brows:(next()-.5)*.32,beard:!child&&!opts.uniform&&next()<.22?choose(["stubble","short","goatee"]):"",
      freckles:next()<.38,shoe:choose([0x443330,0x5b4335,0x3c5055,0x4d455f]),detail:next()};
  }
  function create(T,paint,beam){
    const material=new Map();
    function mat(color){
      if(!material.has(color))material.set(color,QuimiCraftFinish.tag(new T.MeshLambertMaterial({color}),"cloth"));
      return material.get(color);
    }
    const box=(parent,color,xyz,size,rotation)=>paint(parent,mat(color),xyz,size,rotation);
    // Tom vizinho de um material, com o mesmo acabamento (pele continua pele, couro continua couro).
    const tones=new T.Color();
    function tinted(source,light,sat=0){
      const color=tones.copy(source.color).offsetHSL(0,sat,light).getHex(),finish=source.userData.finish??"cloth",key=finish+color;
      if(!material.has(key))material.set(key,QuimiCraftFinish.tag(new T.MeshLambertMaterial({color}),finish));
      return material.get(key);
    }
    const i2=side=>side>0;
    function hair(head,p,hair,cap){
      if(p.hair==="shaved")return;
      const crown=cap?.257:.236,side=p.marker%2===0?-1:1;
      paint(head,hair,[0,crown,.024],[.454,cap?.071:.106,.453]);
      // mechas em blocos: quebram a tampa lisa sem tirar o corte quadrado
      const lock=tinted(hair,.045),deep=tinted(hair,-.035);
      if(!cap)for(let i=0;i<5;i++)paint(head,i%2?lock:deep,[(i-2)*.088,crown+.050+(i%2)*.008,.030+(i%3-1)*.018],[.070,.026,.400-(i%2)*.05],[0,(i-2)*.03,0]);
      for(const sx of [-1,1])paint(head,i2(sx)?lock:hair,[sx*.219,cap?.128:.150,.050],[.026,cap?.130:.150,.330]);
      paint(head,deep,[0,.085,.232],[.420,.260,.036]);
      for(let i=0;i<4;i++)paint(head,i%2?lock:hair,[(i-1.5)*.102,.020-(i%2)*.022,.244],[.082,.160,.026]);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.104;
        const bang=p.hair==="parted"||p.hair==="waves"||p.hair==="bob";
        if(p.hair==="curls"){
          paint(head,hair,[x,crown+.045,-.091-Math.abs(x)*.41],[.12,.103,.20],[.18,0,x*.7]);
        }else if(bang)paint(head,hair,[x,.206-Math.abs(x)*.12,-.207],[.12,.076+i*.016,.07],[0,0,side*.26]);
      }
      if(p.hair==="bob"||p.hair==="braid"||p.hair==="waves")for(const sx of [-1,1]){
        paint(head,hair,[sx*.201,.023,.083],[.085,.322,.324],[.14,0,sx*.053]);
      }
      if((p.hair==="braid"||p.hair==="bun")&&!cap){
        paint(head,hair,[side*.139,.162,.253],[.16,.158,.131]);
        if(p.hair==="braid")for(let i=0;i<4;i++){
          paint(head,hair,[side*(.171+i*.019),.100-i*.087,.262+i*.019],[.095-i*.01,.101,.098],[.12,0,side*-.19]);
        }
      }
    }
    function face(head,p,skin,tone,hairMat,brightEye,{cap=false,hideHair=false}={}){
      head.scale.set(p.faceW,p.faceH,p.faceD);
      paint(head,skin,[0,0,0],[.423,.434,.426]);
      paint(head,skin,[0,-.176,-.043],[.327,.131,.327],[.02,0,0]);
      for(const side of [-1,1]){
        const x=side*.096*p.spacing;
        paint(head,tone,[side*.225,-.012,.017],[.065,.12,.106],[0,0,side*.13]);
        brightEye(head,x,.05,-.218,p.child?.061:.051,mat(p.eye));
        paint(head,hairMat,[x,.121,-.223],[.096,.022,.020],[0,0,side*p.brows]);
        paint(head,hairMat,[x+side*.030,.127,-.222],[.040,.014,.018],[0,0,side*(p.brows-.16)]);
        paint(head,tinted(skin,-.055,.02),[x,.092,-.2175],[.108,.018,.018]);
        paint(head,tinted(skin,-.040,.02),[x,.006,-.2165],[.088,.012,.012]);
        paint(head,tinted(skin,-.075,.05),[side*.2585,-.012,.004],[.012,.066,.052],[0,0,side*.13]);
        paint(head,tinted(skin,.018,.05),[side*.150,-.062,-.2125],[.074,.046,.010]);
        paint(head,tinted(skin,-.028,.01),[side*.198,-.105,-.150],[.032,.120,.120]);
        if(p.child)paint(head,tinted(tone,-.02,.16),[side*.141,-.059,-.215],[.072,.029,.022],[0,0,side*.12]);
        if(p.freckles)for(let i=0;i<3;i++)box(head,0x885e47,[side*(.073+i*.026),-.039+(i%2)*.014,-.218],[.010,.010,.012]);
      }
      paint(head,tone,[0,-.018,-.223],[.068*p.nose,p.child?.065:.087,.057*p.nose]);
      paint(head,tinted(skin,-.060,.03),[0,-.064,-.222],[.056*p.nose,.012,.036]);
      paint(head,mat(0x5d332f),[0,-.115,-.211],[p.child?.070:.094,.013,.025],[0,0,(p.detail-.5)*.12]);
      paint(head,tinted(skin,-.035,.10),[0,-.131,-.2105],[p.child?.050:.070,.018,.022],[0,0,(p.detail-.5)*.12]);
      paint(head,tinted(skin,-.030,.02),[0,-.168,-.2095],[.060,.010,.012]);
      if(p.beard)paint(head,hairMat,[0,-.161,-.183],[p.beard==="goatee"?.122:.291,p.beard==="stubble"?.061:.108,.113]);
      if(!hideHair)hair(head,p,hairMat,cap);
    }
    function rangerHelmet(head,metal,lining,trim){
      const helmet=new T.Group();
      helmet.name="Capacete da Guardiã Íris";head.add(helmet);
      const rings=[[.165,.279,.276],[.224,.279,.282],[.284,.250,.253],[.336,.200,.203],
        [.377,.140,.146],[.397,.062,.072],[.402,.004,.004]];
      const positions=[],indices=[],segments=40;
      for(const [row,[y,rx,rz]] of rings.entries())for(let i=0;i<segments;i++){
        const a=i*Math.PI*2/segments,back=Math.cos(a),side=Math.sin(a),taper=[.49,.51,.62,.81,1,1,1][row];
        const nape=Math.max(0,back)**.82*[.217,.153,.084,.033,0,0,0][row];
        positions.push(Math.sign(side)*Math.abs(side)**taper*rx,y-nape,.023+Math.sign(back)*Math.abs(back)**taper*rz);
        if(row<rings.length-1){
          const p=row*segments+i,q=row*segments+(i+1)%segments;
          indices.push(p,q,p+segments,q,q+segments,p+segments);
        }
      }
      const shell=new T.BufferGeometry();
      shell.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      shell.setIndex(indices);shell.computeVertexNormals();
      const crown=new T.Mesh(shell,metal);
      crown.name="Copa e proteção contínua da nuca";crown.userData.ownGeometry=true;helmet.add(crown);
      const bottom=index=>positions.slice(index*3,index*3+3);
      for(let i=0;i<segments;i++){
        beam(helmet,lining,bottom(i),bottom((i+1)%segments),.026,.022);
      }
      paint(helmet,lining,[0,.150,-.234],[.392,.040,.123],[.12,0,0]);
      for(const side of [-1,1]){
        paint(helmet,lining,[side*.246,.044,.078],[.033,.158,.118],[.17,0,0]);
        paint(helmet,trim,[side*.241,.131,.118],[.026,.032,.028]);
        paint(helmet,trim,[side*.113,.011,.291],[.029,.030,.022]);
      }
    }
    function dress(group,rig,p,cloth,accent,accessory){
      if(p.attire==="uniform")return;
      const contrast=new T.Color(p.coat).offsetHSL(.033,.11,p.detail>.5?.13:-.12);
      const panel=mat(contrast.getHex()),strap=mat(p.detail>.48?0x82533d:0x454a55);
      if(p.attire==="overalls"){
        paint(group,panel,[0,1.027,-.179],[.38,.36,.054]);
        for(const side of [-1,1]){
          beam(group,strap,[side*.15,1.012,-.218],[side*.19,1.452,-.181],.051,.025);
          paint(group,accent,[side*.14,1.116,-.219],[.053,.058,.028]);
        }
      }else if(p.attire==="scarf"||p.attire==="hoodie"){
        paint(group,accent,[0,1.47,0],[.456,.136,.396]);
        paint(group,panel,[p.detail>.5?.125:-.125,1.267,-.183],[.124,.32,.042],[0,0,p.detail>.5?.18:-.18]);
        if(p.attire==="hoodie")paint(group,panel,[0,1.433,.207],[.354,.248,.142]);
      }else{
        paint(group,panel,[0,.925,-.172],[.502,.14,.039]);
        for(const side of [-1,1]){
          paint(group,panel,[side*.166,1.191,-.177],[.194,.461,.045],[0,0,side*.035]);
          const pockets=p.attire==="vest"||p.attire==="coat";
          if(pockets)paint(group,accent,[side*.157,1.029,-.196],[.116,.075,.025]);
        }
      }
      if(p.child){
        paint(group,panel,[0,1.135,.239],[.395,.43,.187]);
        paint(group,accent,[0,1.234,.335],[.29,.152,.038]);
      }else if(accessory!=="book"&&p.detail>.55)paint(group,strap,[.225,.835,.132],[.159,.185,.192]);
      for(const leg of rig.legs){
        const foot=leg.userData.lower?.children.at(-1);
        if(foot)foot.material=mat(p.shoe);
      }
    }
    // Costura, punhos, dedos e solado. Só blocos: a silhueta quadrada continua a mesma.
    function tailor(group,rig,p,{cloth,skin,tone,pants,boot,metal,robe=false,uniform=false}){
      const seam=tinted(cloth,-.075,.02),fold=tinted(cloth,.055),lining=tinted(cloth,-.14,.03),sole=mat(0x1c1a1b),stitch=tinted(cloth,.16,-.08);
      const w=p.child?.50:.58;
      if(!robe){
        // gola, carcela com botões, bolso, barra e costuras laterais
        for(const side of [-1,1]){
          paint(group,fold,[side*.088,1.466,-.158],[.128,.072,.046],[.12,0,side*.40]);
          paint(group,seam,[side*(w*.5-.012),1.10,0],[.030,.60,.336]);
          paint(group,seam,[side*.262,1.522,0],[.150,.034,.300],[0,0,side*-.10]);
        }
        paint(group,fold,[0,1.480,.128],[.300,.080,.070]);
        paint(group,seam,[0,1.15,-.1635],[.052,.56,.012]);
        for(let i=0;i<4;i++)paint(group,metal,[0,1.35-i*.118,-.172],[.022,.022,.012],[0,0,Math.PI/4]);
        if(uniform){
          paint(group,seam,[.158,1.262,-.1665],[.136,.128,.016]);
          paint(group,fold,[.158,1.318,-.172],[.142,.036,.018]);
          paint(group,metal,[.158,1.310,-.184],[.018,.018,.008]);
        }
        paint(group,lining,[0,.795,0],[w*.985,.045,.330]);
        paint(group,seam,[0,1.12,.1635],[.018,.60,.012]);
        paint(group,seam,[0,1.345,.1640],[w*.86,.016,.012]);
        for(const x of [-.20,-.10,.10,.20])paint(group,lining,[x,.832,-.176],[.024,.090,.062]);
      }
      for(const arm of rig.arms){
        const lower=arm.userData.lower,hand=lower?.children.find(node=>node.isMesh&&node.material===tone);
        if(!hand)continue;
        const side=arm.userData.side||1,t=hand.scale.x/.9,y=hand.position.y,z=hand.position.z;
        // punho dobrado e cotovelo
        paint(lower,fold,[0,y+.118,0],[t*.97,.058,t*.97]);
        paint(lower,seam,[0,y+.084,0],[t*.93,.014,t*.93]);
        if(!robe)paint(lower,seam,[side*t*.45,-.012,0],[.018,.118,t*.62]);
        paint(arm,seam,[0,-.040,0],[t*1.035,.018,t*1.035]);
        for(const at of [-.105,-.165])paint(arm,seam,[0,at,-t*.505],[t*.62,.012,.012],[0,0,side*.16]);
        // palma curta, quatro dedos e polegar no volume da mão antiga
        hand.scale.y=.096;hand.position.y=y+.040;
        const width=t*.9/4;
        for(let i=0;i<4;i++){
          const length=[.074,.086,.082,.066][i];
          paint(lower,i%2?tone:skin,[(i-1.5)*width,y-.008-length*.5,z-.006],[width*.90,length,t*.50],[.16,0,0]);
        }
        paint(lower,skin,[-side*t*.47,y+.020,z-t*.26],[width*.92,.098,width*1.12],[.30,0,-side*.30]);
        paint(lower,tinted(tone,.07),[0,y+.052,z-t*.462],[t*.70,.020,.012]);
      }
      for(const leg of rig.legs){
        const lower=leg.userData.lower,foot=lower?.children.find(node=>node.isMesh&&node.position.z<-.02);
        if(!foot)continue;
        const {x,y,z}=foot.position,fw=foot.scale.x,fd=foot.scale.z,t=fw/1.14,leather=foot.material,shine=tinted(leather,.06),crease=tinted(pants,-.05),knee=tinted(pants,.035);
        paint(lower,sole,[x,y-.043,z],[fw*1.07,.026,fd*1.05]);
        paint(lower,sole,[x,y-.040,z+fd*.40],[fw*1.05,.034,fd*.22]);
        paint(lower,shine,[x,y+.008,z-fd*.36],[fw*1.03,.074,fd*.31]);
        paint(lower,leather,[x,y+.092,z+t*.27],[t*1.04,.115,t*1.04]);
        paint(lower,shine,[x,y+.146,z+t*.27],[t*1.09,.022,t*1.09]);
        for(let i=0;i<3;i++)paint(lower,stitch,[x,y+.052+i*.030,z-t*(.32-i*.035)],[t*.46,.010,.018],[.35,0,i%2?.10:-.10]);
        paint(leg,crease,[0,-.030,0],[t*1.03,.018,t*1.03]);
        paint(leg,crease,[Math.sign(leg.position.x)*t*.50,-.185,0],[.014,.300,t*.10]);
        paint(lower,knee,[0,-.018,-t*.445],[t*.66,.120,.022]);
        for(const at of [-.115,-.150])paint(lower,crease,[0,at,-t*.448],[t*.56,.010,.012],[0,0,at*.9]);
      }
      if(!p.child&&!robe)for(const side of [-1,1])paint(group,tinted(pants,-.05),[side*.262,.745,-.02],[.020,.100,.120]);
    }
    return {face,dress,tailor,rangerHelmet};
  }
  return {describe,create};
})();

