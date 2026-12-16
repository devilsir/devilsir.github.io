import * as T from '../../vendor/three.module.js';

const TAU=Math.PI*2;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const plain=(color,roughness=.72,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const half=(n,r)=>Math.max(.001,n/2-r);

function canvasCloth(color,{pattern='',fine=false}={}){
  const n=128,a=new Uint8Array(n*n*4);
  const base=new T.Color(color).getRGB({},T.SRGBColorSpace);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const salt=((Math.imul(x+107,61553)^Math.imul(y+53,79103))>>>0)%51;
    const weave=Math.cos(x*Math.PI/4)*Math.cos(y*Math.PI/4)*(fine?.024:.041);
    const fuzz=(salt-25)*.001+weave;
    const row=Math.floor(y/32),u=(x+row%2*16)%32-16,v=y%32-16;
    const dot=pattern==='dots'?T.MathUtils.smoothstep(6.5-Math.hypot(u,v),-1,1):0;
    const k=(x+y*n)*4;
    for(const [j,key] of ['r','g','b'].entries()){
      const shade=T.MathUtils.lerp(base[key],[.91,.86,.73][j],dot*.89);
      a[k+j]=Math.round(Math.max(0,Math.min(1,shade+fuzz))*255);
    }
    a[k+3]=255;
  }
  const tex=new T.DataTexture(a,n,n,T.RGBAFormat);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;
  tex.repeat.set(pattern==='dots'?1.25:2.5,pattern==='dots'?1.25:2.5);tex.needsUpdate=true;
  return new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:fine?.90:.77});
}
function makeKit(parent){
  function soft(w,h,d,r,mat,x=0,y=0,z=0){
    const geo=new T.BoxGeometry(w,h,d,7,7,6),pos=geo.attributes.position,norm=geo.attributes.normal;const delta=new T.Vector3();
    for(let i=0;i<pos.count;i++){
      const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i);
      const xx=Math.min(half(w,r),Math.max(-half(w,r),px)),yy=Math.min(half(h,r),Math.max(-half(h,r),py)),zz=Math.min(half(d,r),Math.max(-half(d,r),pz));
      delta.set(px-xx,py-yy,pz-zz).normalize();
      norm.setXYZ(i,delta.x,delta.y,delta.z);delta.multiplyScalar(r);
      pos.setXYZ(i,xx+delta.x,yy+delta.y,zz+delta.z);
    }
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function ball(x,y,z,a,b,c,m){
    const o=new T.Mesh(new T.SphereGeometry(1,18,12),m);o.position.set(x,y,z);o.scale.set(a,b,c);parent.add(o);return o;
  }
  function tube(points,r,m,closed=false,steps=44){
    const vectors=points.map(p=>p.isVector3?p:V(...p));
    const path=new T.CatmullRomCurve3(vectors,closed);
    const mesh=new T.Mesh(new T.TubeGeometry(path,steps,r,8,closed),m);parent.add(mesh);return path;
  }
  function stitch(path,n,color,{width=.013,height=.013,length=.022,start=0,end=1}={}){
    const batch=new T.InstancedMesh(new T.BoxGeometry(width,height,length),color,n),q=new T.Quaternion(),dir=V(0,0,1),scale=V(1,1,1);
    for(let i=0;i<n;i++){
      const t=start+(end-start)*(i+.5)/n;
      batch.setMatrixAt(i,new T.Matrix4().compose(path.getPointAt(t),q.setFromUnitVectors(dir,path.getTangentAt(t)),scale));
    }
    batch.computeBoundingBox();batch.computeBoundingSphere();parent.add(batch);
  }
  function relief(coords,depth,m,x=0,y=0,z=0){
    const s=new T.Shape();coords.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
    const o=new T.Mesh(new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2}),m);
    o.position.set(x,y,z);parent.add(o);return o;
  }
  function oval(rx,rz,y,angle=0,curl=0){
    return Array.from({length:40},(_,i)=>{const a=i/40*TAU;return [Math.cos(a)*rx,y+Math.sin(a+angle)*curl,Math.sin(a)*rz];});
  }
  return {soft,ball,tube,stitch,relief,oval};
}
function star(radius,inner=radius*.50){
  return Array.from({length:10},(_,i)=>{const a=i*Math.PI/5+Math.PI/2,r=i%2?inner:radius;return [Math.cos(a)*r,Math.sin(a)*r];});
}
function heart(radius){
  return Array.from({length:34},(_,i)=>{const a=i/34*TAU;return [
    Math.sin(a)**3*radius,
    (13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*radius*.063];});
}
function hat(group,variant){
  const {soft,ball,tube,stitch,relief,oval}=makeKit(group);
  const main=[0x6e9ebd,0x46738d,0x819957][variant];
  const base=canvasCloth(main,{fine:true}),edge=plain([0x506d86,0x435f72,0x607749][variant],.84);
  const ribbon=canvasCloth([0xb88a55,0xa1754d,0x856d9b][variant]);
  const thread=plain([0xcdb584,0xdaab74,0xb09aa8][variant],.89);
  const hardware=plain(0xcaa16d,.29,.61);
  const shape=[.94,.90,.97][variant],snap=variant===2?.087:.029;
  // Closed cloth surface with a recessed crown lining and a shaped brim.
  const coords=[
    [0,.432],[.21,.431],[.279,.42],[.33,.38],[.361,.302],[.374,.247],[.38,.215],
    [.457,.202],[.545,.188],[.631,.175],[.693,.168],[.722,.153],[.714,.128],
    [.683,.118],[.607,.111],[.513,.111],[.417,.116],[.365,.124],[.345,.153],
    [.327,.216],[.314,.280],[.284,.331],[.24,.361],[.185,.368],[0,.369]
  ];
  const cloth=new T.LatheGeometry([...coords].reverse().map(([r,y])=>new T.Vector2(r,y)),64);
  const p=cloth.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x);
    const tilt=variant===2?Math.max(0,y-.195)*.20:0;
    p.setXYZ(i,x*(1+tilt)-tilt*.43,y+(r/.722)**3*snap*(.48*Math.sin(a+.62)+.35*Math.cos(a*2)),z*shape);
  }
  cloth.computeVertexNormals();
  const model=new T.Mesh(cloth,base);model.name='felt-brim-and-lined-crown';group.add(model);
  const ribbonGeo=new T.LatheGeometry([[.385,.206],[.390,.211],[.389,.290],[.376,.302],[.369,.302],[.371,.208],[.385,.206]].map(a=>new T.Vector2(...a)),64);
  const belt=new T.Mesh(ribbonGeo,ribbon);belt.scale.z=shape;group.add(belt);
  for(const y of [.211,.292]){
    const rz=(y>.24?.383:.391)*shape;
    const line=tube(oval(y>.24?.384:.394,rz,y),.0054,thread,true,64);
    stitch(line,63,thread,{width:.008,height:.006,length:.012});
  }
  const pts=Array.from({length:40},(_,i)=>{
    const a=i/40*TAU,r=.704;
    return [Math.cos(a)*r,.148+(r/.722)**3*snap*(.48*Math.sin(a+.62)+.35*Math.cos(a*2)),Math.sin(a)*r*shape];
  });
  const brim=tube(pts,.0067,edge,true,70);
  stitch(brim,110,thread,{width:.006,height:.004,length:.013});
  const z=.397*shape;
  const buckle=tube([[-.075,.210,z],[-.075,.270,z],[-.06,.289,z],[.062,.289,z],[.077,.275,z],[.077,.212,z]],.012,hardware,true,32);
  tube([[-.004,.225,z+.007],[.006,.269,z+.009]],.0059,hardware,false,12);
  if(variant===2){
    const featherRoot=V(.298,.231,.230);
    const stem=new T.CatmullRomCurve3([featherRoot,V(.327,.340,.242),V(.397,.442,.261),V(.481,.500,.287),V(.533,.509,.301)]);
    const across=(t)=>{
      const d=stem.getTangent(t),l=V(-d.y,d.x,.06).normalize();
      return l;
    };
    const width=(t,side)=>{
      const tail=t<.15?.012+t*.15:Math.pow(Math.sin(((t-.12)/.88)*Math.PI),.82)*(.075+(side>0?.004:.02));
      const cut=Math.min(.78+Math.abs(Math.sin(t*39+side))*.22,1);
      const notch=t>.60&&t<.65&&side<0?.62:t>.77&&t<.81&&side>0?.75:1;
      return Math.max(.001,tail*cut*notch);
    };
    const palette=[new T.Color(0x667d59),new T.Color(0x9cac78),new T.Color(0xc3bd83)];
    const v=[],col=[],idx=[],n=42;
    const featherPoint=(t,q)=>{
      const center=stem.getPoint(t),sgn=q<0?-1:1;
      center.addScaledVector(across(t),q*width(t,sgn));center.z+=Math.sin(Math.abs(q)*Math.PI/2)*.019-.005*q;
      return center;
    };
    for(let j=0;j<=n;j++)for(let i=0;i<=8;i++){
      const t=j/n,q=i/4-1,pt=featherPoint(t,q);
      pt.toArray(v,v.length);
      const color=palette[q<0?0:1].clone().lerp(palette[2],.19+.24*t+.16*Math.abs(q)+.10*Math.sin(j*.75));
      color.toArray(col,col.length);
      if(j<n&&i<8){const k=j*9+i;idx.push(k,k+1,k+9,k+1,k+10,k+9);}
    }
    const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(v,3));
    fg.setAttribute('color',new T.Float32BufferAttribute(col,3));fg.setIndex(idx);fg.computeVertexNormals();
    const feather=new T.Mesh(fg,new T.MeshStandardMaterial({vertexColors:true,roughness:.80,side:T.DoubleSide}));feather.name='shaped-feather-with-separated-barbs';group.add(feather);
    const quill=plain(0xb6a977,.77);
    tube(Array.from({length:23},(_,i)=>stem.getPoint(i/22).add(V(0,0,.005))),.006,quill,false,34);
    for(const side of [-1,1])for(let j=0;j<11;j++){
      const t=.18+j*.064;
      tube([featherPoint(t,0).add(V(0,0,.005)),featherPoint(t+.018,side*.58).add(V(0,0,.004)),featherPoint(t+.038,side*.94).add(V(0,0,.002))],.0018,quill,false,10);
    }
    soft(.075,.106,.028,.012,ribbon,.300,.248,.256).rotation.z=-.35;
    for(const y of [.225,.264])ball(.309,y,.276,.008,.008,.005,hardware);
  }else{
    for(let j=0;j<3;j++)ball(.101+.033*j,.249,.382*shape-.009*j,.008,.008,.007,hardware);
  }
}
function backpack(group,variant){
  const {soft,ball,tube,stitch,relief}=makeKit(group);
  const gen=[
    [0xbb7082,0xe6c9b1,0x914e6a,0xf1ceb2,0xc9a36a],
    [0x6296b6,0xe1d4bd,0x43738f,0xd7e4de,0xc7a675],
    [0x899e58,0x9a86a7,0x586d51,0xc1b593,0xcfac62],
  ][variant];
  const main=canvasCloth(gen[0],{pattern:variant===1?'dots':''});
  const flap=canvasCloth(gen[0],{fine:true});
  const trim=canvasCloth(gen[1]),line=plain(gen[2],.88),thread=plain(gen[3],.84),brass=plain(gen[4],.28,.63);
  const rubber=plain(variant===1?0x4f6981:variant===2?0x444f47:0x764f58,.92);
  const body=soft(.86,.94,.46,.113,main,0,.49,0);
  body.name='backpack-main-sewn-body';
  soft(.801,.109,.508,.044,rubber,0,.079,.006);
  soft(.846,.352,.212,.082,flap,0,.877,.175);
  const seam=tube([[-.37,.927,.260],[-.355,.787,.269],[-.25,.727,.279],[0,.702,.282],[.25,.727,.279],[.355,.787,.269],[.37,.927,.260]],.014,line);
  stitch(seam,40,thread,{width:.007,height:.008,length:.016});
  const zipper=tube([[-.381,.254,.14],[-.417,.458,.118],[-.407,.725,.137],[-.318,.961,.128],[0,1.000,.139],[.318,.961,.128],[.407,.725,.137],[.417,.458,.118],[.381,.254,.14]],.010,line,false,72);
  stitch(zipper,64,brass,{width:.010,height:.009,length:.011,start:.08,end:.92});
  for(const sx of [-1,1]){
    soft(.225,.317,.318,.049,main,sx*.421,.319,.056);
    soft(.238,.074,.33,.036,trim,sx*.420,.489,.056);
    const draw=tube([[sx*.49,.400,.208],[sx*.489,.462,.206],[sx*.483,.480,.205]],.009,brass,false,20);
    const tab=soft(.044,.077,.027,.010,brass,sx*.491,.407,.219);tab.rotation.z=sx*.08;
    soft(.139,.131,.064,.022,line,sx*.257,.842,-.223);
    soft(.128,.156,.068,.020,line,sx*.258,.231,-.221);
    tube([[sx*.257,.880,-.241],[sx*.286,.957,-.304],[sx*.312,.682,-.417],[sx*.309,.417,-.429],[sx*.258,.244,-.225]],.046,trim,false,40);
    tube([[sx*.257,.884,-.267],[sx*.301,.931,-.343],[sx*.322,.665,-.449],[sx*.306,.424,-.453],[sx*.258,.252,-.261]],.011,line,false,42);
    soft(.122,.125,.046,.022,brass,sx*.307,.435,-.421);
    soft(.074,.074,.052,.018,line,sx*.307,.435,-.439);
  }
  const grip=tube([[-.142,.979,-.026],[-.137,1.095,-.035],[-.060,1.135,-.042],[.059,1.135,-.044],[.137,1.095,-.041],[.142,.979,-.024]],.028,trim);
  stitch(grip,27,thread,{width:.008,height:.007,length:.009,start:.17,end:.83});
  soft(.65,.351,.158,.082,trim,0,.356,.247);
  soft(.681,.163,.161,.069,flap,0,.515,.247);
  const pocket=tube([[-.275,.479,.328],[-.293,.347,.333],[-.232,.233,.334],[0,.214,.343],[.226,.230,.336],[.288,.351,.326],[.271,.478,.325]],.010,line);
  stitch(pocket,36,thread,{width:.007,height:.007,length:.012});
  if(variant===0){
    relief(heart(.155),.013,plain(0xce8396,.67),0,.338,.337);
    relief(heart(.058),.016,brass,0,.738,.298);
  }else if(variant===1){
    ball(-.066,.74,.301,.060,.039,.023,flap);ball(.066,.74,.301,.060,.039,.023,flap);
    ball(0,.739,.326,.030,.031,.022,brass);
    for(const x of [-.18,-.06,.06,.18])ball(x,.447,.339,.014,.015,.012,brass);
  }else{
    const rollColor=canvasCloth(0xa8b672,{fine:true});
    const roll=new T.Mesh(new T.CylinderGeometry(.102,.102,.758,25),rollColor);
    roll.rotation.z=Math.PI/2;roll.position.set(0,1.003,.146);group.add(roll);
    for(const dx of [-.380,.380]){
      const pts=Array.from({length:33},(_,i)=>{const q=i/32,r=.013+.074*q;return [dx,1.003+Math.cos(q*TAU*2.7)*r,.146+Math.sin(q*TAU*2.7)*r];});
      tube(pts,.005,line,false,36);
    }
    for(const dx of [-.27,.27]){
      tube([[dx,.868,.098],[dx,.942,.247],[dx,1.012,.249],[dx,1.095,.169],[dx,1.069,.059]],.018,trim);
      soft(.066,.10,.035,.013,brass,dx,.836,.248);
    }
    relief(star(.105),.016,brass,-.184,.347,.344);
  }
}
function cape(group,variant){
  const {tube,stitch,relief,ball}=makeKit(group);
  const colors=[
    [0xb45765,0x823d4f,0xd08b8f,0xe6a99e,0xd1a86a],
    [0x6c9bbd,0x476b91,0xe8e1cc,0xf1e9d6,0xc1a677],
    [0x628d60,0x415e51,0xa2ad74,0x9cba82,0xd9b568],
  ][variant];
  const outer=canvasCloth(colors[0],{fine:true}),inner=canvasCloth(colors[1],{fine:true});
  const hem=plain(colors[2],.81),thread=plain(colors[3],.87),metal=plain(colors[4],.28,.60);
  function shape(u,v,lining=false){
    const angle=.26+u*(TAU-.52),curve=Math.sin(Math.PI*v),
      flares=(1-v)**1.23,rx=.235+.242*flares,rz=.200+.252*flares;
    const waves=(.018+flares*.023)*Math.cos(8*angle+v*.7);
    const r=lining?-.018:0;
    return V(Math.sin(angle)*(rx+waves+r),
      .05+v*.858+.029*Math.cos(angle*4)*flares,
      Math.cos(angle)*(rz+waves+r)-.077*flaredRear(v));
  }
  function flaredRear(v){return (1-v)**2;}
  function panel(m,inside){
    const verts=[],uv=[],faces=[],rows=17,cols=44;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,p=shape(u,v,inside);
      verts.push(p.x,p.y,p.z);uv.push((u-.5)*1.27+.5,v);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=j*(cols+1)+i,b=a+cols+1;
      if(inside)faces.push(a,b,a+1,b,b+1,a+1);else faces.push(a,a+1,b,b,a+1,b+1);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();
    const o=new T.Mesh(g,m);group.add(o);
  }
  // The lining is an actual inner layer with its own seams; no baked colour fringe.
  outer.side=T.DoubleSide;inner.side=T.DoubleSide;
  panel(outer,false);panel(inner,true);
  for(const v of [0,1]){
    const pts=Array.from({length:48},(_,i)=>shape(i/47,v));
    const r=variant===1?.037:(v===1?.034:.017);
    const edge=tube(pts,r,hem,false,68);
    stitch(edge,70,thread,{width:.010,height:.009,length:.016,start:.012,end:.98});
    if(variant===1)for(let j=1;j<16;j++){
      const p=edge.getPointAt(j/16);ball(p.x,p.y+.005,p.z,.029,.025,.029,hem);
    }
  }
  for(const u of [0,1]){
    const pts=Array.from({length:16},(_,i)=>shape(u,i/15));
    const edge=tube(pts,variant===1?.023:.014,hem);
    stitch(edge,43,thread,{width:.008,height:.008,length:.012});
  }
  const collar=Array.from({length:36},(_,i)=>{
    const p=shape(i/35,.99);
    p.y+=.073*Math.sin(Math.PI*i/35);p.x*=.975;p.z*=.98;return p;
  });
  tube(collar,.030,hem,false,54);
  if(variant===0){
    for(const x of [-.081,.081]){
      ball(x,.838,.238,.055,.045,.030,metal);
      ball(x,.852,.263,.019,.017,.008,thread);
    }
    tube([[-.077,.829,.258],[0,.815,.270],[.076,.830,.262]],.012,metal,false,18);
  }else if(variant===1){
    ball(-.065,.841,.235,.074,.045,.035,outer);ball(.065,.841,.235,.074,.045,.035,outer);
    ball(0,.830,.263,.034,.039,.027,hem);
    for(const x of [-.044,.044]){
      const tie=relief([[-.031,.035],[.031,.035],[.043,-.17],[.0,-.137],[-.036,-.173]],.009,outer,x,.811,.245);
      tie.rotation.z=x*3;
    }
  }else{
    for(let i=0;i<7;i++){
      const angle=.37+i*.89,p=shape(i/6,.87);const leaf=new T.Group();leaf.position.copy(p);leaf.rotation.y=angle;group.add(leaf);
      const leafMat=canvasCloth(i%2?0x84a773:0x709960,{fine:true});
      const kit=makeKit(leaf);
      const panel=kit.relief([[0,.055],[-.058,-.020],[-.089,-.076],[0,-.172],[.079,-.086],[.062,-.033]],.011,leafMat);
      panel.rotation.x=-.38;
      kit.tube([[0,.044,.009],[0,-.045,.028],[0,-.130,.050]],.0065,thread,false,20);
    }
    relief(star(.069),.019,metal,0,.834,.261);
  }
}
function realBow(group,variant){
  const {soft,ball,tube,stitch,relief}=makeKit(group);
  const base=[0xcf8291,0x689ebb,0x76a98a][variant],
    shade=[0xaf6279,0x4e809d,0x527c68][variant],
    hem=[0xebabb0,0x9bbfce,0xabc69b][variant],
    threadRGB=[0xf0beb7,0xeee0c8,0xd4d7a7][variant];
  const cloth=canvasCloth(base,{pattern:variant===1?'dots':''}),
    solid=canvasCloth(base,{fine:true}), back=canvasCloth(shade,{fine:true}),
    piped=plain(hem,.82),thread=plain(threadRGB,.86),button=plain([0xc6925e,0xd9b477,0xd7af62][variant],.39,.42);
  const contour=(s,t,a)=>{
    const b=Math.sin(Math.PI*t)**.57,fall=(1-t)*b;
    const rY=(.060+.204*t)*b+(.044*Math.sin(t*Math.PI*2)**2)*b,
      rZ=(.028+.109*t)*b;
    const cx=s*(.046+t*.457),cy=.026+.092*Math.sin(t*Math.PI*.78);
    const folds=Math.sin(a*3+t*1.6)*(.041*fall);
    return V(cx,cy+Math.cos(a)*(rY+folds),Math.sin(a)*(rZ+folds*.7)+.014*Math.sin(t*Math.PI)*s);
  };
  for(const side of [-1,1]){
    const seg=30,rings=24,v=[],uv=[],indices=[];
    for(let i=0;i<=rings;i++){
      // Avoid a degenerate normal at the closed ends; the capped ellipse is sewn inside the knot.
      const t=.00065+.9987*i/rings;
      for(let j=0;j<=seg;j++){
        const a=j/seg*TAU,pt=contour(side,t,a);
        pt.toArray(v,v.length);uv.push(i/rings,j/seg);
        if(i<rings&&j<seg){
          const k=i*(seg+1)+j,next=k+seg+1;
          if(side<0)indices.push(k,k+1,next,k+1,next+1,next);
          else indices.push(k,next,k+1,k+1,next,next+1);
        }
      }
    }
    for(const [inside,row] of [[true,0],[false,rings]]){
      const center=contour(side,inside?0:1,0);
      const cap=v.length/3;
      center.toArray(v,v.length);uv.push(inside?0:1,.50);
      for(let j=0;j<seg;j++){
        const k=row*(seg+1)+j;
        if((side<0)===inside)indices.push(cap,k+1,k);
        else indices.push(cap,k,k+1);
      }
    }
    const positions=new T.Float32BufferAttribute(v,3),g=new T.BufferGeometry();
    g.setAttribute('position',positions);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    cloth.side=T.DoubleSide;
    const wing=new T.Mesh(g,cloth);wing.name='bow-pleated-wing-'+side;group.add(wing);
    const frontPts=Array.from({length:34},(_,i)=>{
      const t=.07+.905*i/33;
      const a=.47+.14*Math.cos(t*Math.PI);
      const p=contour(side,t,a);p.z+=.0026;p.y+=.003;
      return p;
    });
    const edge=tube(frontPts,.0052,piped,false,52);
    stitch(edge,29,thread,{width:.006,height:.004,length:.011,start:.11,end:.96});
    // Tails begin inside the centre knot and terminate in a double-fold swallowtail cut.
    const coords=[[0,.045],[-.054,-.026],[-.102,-.191],[-.082,-.320],[.005,-.280],[.085,-.311],[.101,-.205],[.085,-.063]];
    const tail=relief(coords,.027,back,side*.117,-.037,-.039);
    tail.rotation.z=side*.37;
    const tailseam=tail.geometry.attributes.position;
    for(let i=0;i<tailseam.count;i++){
      const y=tailseam.getY(i);
      tailseam.setZ(i,tailseam.getZ(i)+.042*Math.sin(y*12)-.018*y);
    }
    tailseam.needsUpdate=true;tail.geometry.computeVertexNormals();
    const distal=V(side*.181,-.216,-.036);
    if(variant===2){
      const center=contour(side,.596,Math.PI/2),coords=star(.057);
      const starPatch=relief(coords,.004,button,center.x,center.y,0);
      const verts=starPatch.geometry.attributes.position;
      for(let j=0;j<verts.count;j++){
        const x=center.x+verts.getX(j),y=center.y+verts.getY(j);
        const t=T.MathUtils.clamp((Math.abs(x)-.046)/.457,.04,.94);
        const upper=contour(side,t,0).y,lower=contour(side,t,Math.PI).y;
        const a=Math.acos(T.MathUtils.clamp(2*(y-lower)/Math.max(.001,upper-lower)-1,-.96,.96));
        verts.setZ(j,contour(side,t,a).z+.009+verts.getZ(j)*.7);
      }
      verts.needsUpdate=true;starPatch.geometry.computeVertexNormals();
      ball(distal.x,distal.y,distal.z+.032,.009,.014,.007,thread);
    }
  }
  // Wrap a shaped fabric band around both wing roots; the turn runs underneath.
  const knotMesh=new T.BufferGeometry(),knotV=[],knotUV=[],knotI=[],length=39,across=9;
  const knotColor=canvasCloth([0xd7939e,0x7fabc4,0x84b393][variant],{fine:true});
  knotColor.side=T.DoubleSide;
  const knotPoint=(u,v,padding=0)=>{
    const a=u*TAU,flame=Math.sin(a),round=Math.cos(a),
      quarter=1-Math.abs(v),cross=.073+.018*Math.sin(a+.58)+.007*Math.cos(a*3),
      fold=.008*Math.cos(v*11+a);
    return V(v*cross+.016*Math.cos(a)+.004*Math.cos(2*a),.018+round*(.091+quarter*.015)+fold,
      .008+flame*(.108+quarter*.013+padding)-.011*v*round);
  };
  for(let j=0;j<=length;j++)for(let k=0;k<=across;k++){
    const u=j/length,v=k/across*2-1;
    knotPoint(u,v).toArray(knotV,knotV.length);knotUV.push(k/across,j/length);
    if(j<length&&k<across){
      const a=j*(across+1)+k,b=a+across+1;knotI.push(a,b,a+1,a+1,b,b+1);
    }
  }
  // Close both ends with a stitched fabric face, not an open wrap.
  for(const side of [-1,1]){
    const column=side<0?0:across, center=knotV.length/3;
    knotV.push(side*.071,.017,.008);knotUV.push(side<0?0:1,.5);
    for(let j=0;j<length;j++){
      const a=j*(across+1)+column,b=a+across+1;
      if(side<0)knotI.push(center,a,b);else knotI.push(center,b,a);
    }
  }
  const filling=soft(.157,.182,.218,.056,knotColor,.004,.017,.008);
  filling.name='bow-closed-padded-core';
  knotMesh.setAttribute('position',new T.Float32BufferAttribute(knotV,3));
  knotMesh.setAttribute('uv',new T.Float32BufferAttribute(knotUV,2));knotMesh.setIndex(knotI);knotMesh.computeVertexNormals();
  const knot=new T.Mesh(knotMesh,knotColor);knot.name='sewn-central-knot';group.add(knot);
  for(const side of [-1,1]){
    const edge=tube(Array.from({length:32},(_,i)=>knotPoint(i/32,.87*side,.003)),.0047,piped,true,52);
    stitch(edge,32,thread,{width:.005,height:.004,length:.009});
    const crease=Array.from({length:12},(_,i)=>knotPoint(.105+i*.026,side*(.42+.044*Math.sin(.38*i)),.0045));
    tube(crease,.0033,plain(shade,.85),false,24);
  }
  // Small asymmetric overlap indicates where the strip closes on the backside.
  const overlap=soft(.127,.062,.023,.011,solid,-.018,-.007,-.107);
  overlap.rotation.z=-.093;
  if(variant===0){
    const clasp=relief(heart(.031),.008,button,.007,.023,.131);clasp.rotation.z=-.069;
    tube([[-.025,.026,.131],[-.007,.031,.138],[.023,.038,.129]],.0049,piped,false,19);
  }else if(variant===1){
    const enamel=plain(0xe5d6bd,.50,.14);
    ball(.009,.025,.131,.033,.028,.015,enamel);
    for(const x of [-.001,.018])ball(x,.026,.145,.0045,.0046,.004,button);
    tube([[-.002,.027,.151],[.009,.023,.155],[.019,.027,.150]],.0035,piped,false,12);
  }else{
    relief(star(.033),.008,button,.010,.025,.131);
  }
}
function bandana(group,variant){
  const {soft,ball,tube,stitch,relief}=makeKit(group);
  const forest=variant===2;
  const fabric=canvasCloth(forest?0x728e5a:0xa4649e,{fine:true}),
    inside=canvasCloth(forest?0x4e6b46:0x784870,{fine:true}),
    border=canvasCloth(forest?0x8a7698:0xc283b3,{fine:true}),
    stitching=plain(forest?0xd0beae:0xe0add0,.86),
    applique=canvasCloth(forest?0xc7a75f:0xcf89af,{fine:true});
  const pose=(u,v,lining=false)=>{
    const a=u*TAU,front=Math.pow(Math.max(0,Math.cos(a)),6),
      flare=1-v,n=lining?-.012:0;
    return V(Math.sin(a)*(.326+.037*flare+n),.41-(.100+.243*front)*flare+.027*Math.sin(a*2)*flare,
      Math.cos(a)*(.448+.028*flare+n)+Math.sin(a*3)*.015*flare);
  };
  function panel(m,inner){
    const seg=72,levels=12,vertices=[],uv=[],idx=[];
    for(let j=0;j<=levels;j++)for(let i=0;i<=seg;i++){
      const u=i/seg,v=j/levels,pt=pose(u,v,inner);pt.toArray(vertices,vertices.length);
      uv.push(u*2,v);
      if(i<seg&&j<levels){
        const base=j*(seg+1)+i,row=base+seg+1;
        if(inner)idx.push(base,row,base+1,row,row+1,base+1);
        else idx.push(base,base+1,row,row,base+1,row+1);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    m.side=T.DoubleSide;group.add(new T.Mesh(geo,m));
  }
  panel(fabric,false);panel(inside,true);
  for(const v of [0,1]){
    const pts=Array.from({length:52},(_,i)=>pose(i/52,v));
    const edge=tube(pts,v===0?.015:.018,border,true,78);
    stitch(edge,93,stitching,{width:.006,height:.004,length:.014});
  }
  // The rear knot and both separate tips are sewn into the band, not floating.
  const knot=soft(.117,.105,.091,.038,border,0,.34,-.450);
  knot.rotation.z=.11;
  for(const side of [-1,1]){
    const tail=relief([[0,.032],[-.038,.008],[-.047,-.081],[.010,-.177],[.044,-.099],[.044,.009]],.024,fabric,side*.041,.339,-.483);
    tail.rotation.x=.23;tail.rotation.y=side*.45;tail.rotation.z=side*.66;
    const s0=V(side*.043,.332,-.509),s1=V(side*.095,.285,-.531),s2=V(side*.125,.240,-.551);
    tube([s0,s1,s2],.0036,stitching,false,16);
  }
  function frontZ(x,y){
    let f=.58,angle=0;
    for(let i=0;i<5;i++){
      angle=Math.asin(T.MathUtils.clamp(x/(.326+.037*f),-.97,.97));
      const front=Math.pow(Math.max(0,Math.cos(angle)),6);
      f=T.MathUtils.clamp((.41-y)/(.100+.243*front-.027*Math.sin(angle*2)),0,1);
    }
    return pose(angle/TAU,1-f).z;
  }
  function clothPatch(coords,x,y,reliefHeight){
    const piece=relief(coords,.006,applique,x,y,0);
    const verts=piece.geometry.attributes.position;
    for(let i=0;i<verts.count;i++){
      const px=x+verts.getX(i),py=y+verts.getY(i);
      verts.setZ(i,frontZ(px,py)+reliefHeight+verts.getZ(i)*.78);
    }
    verts.needsUpdate=true;piece.geometry.computeVertexNormals();
    return piece;
  }
  if(!forest){
    const x=0,y=.223,r=.089;
    const points=heart(r);
    const emblem=clothPatch(points,x,y,.009);
    emblem.name='violet-bandana-sewn-heart';
    const outline=tube(points.map(([dx,dy])=>{
      const px=dx*.89+x,py=dy*.88+y;return [px,py,frontZ(px,py)+.022];
    }),.0033,stitching,true,48);
    stitch(outline,39,stitching,{width:.005,height:.004,length:.010});
    const marks=[[-.042,.028],[-.029,.043],[-.011,.044]].map(([dx,dy])=>[x+dx,y+dy,frontZ(x+dx,y+dy)+.025]);
    tube(marks,.0038,plain(0xe9b9ce,.84),false,18);
  }else{
    for(const [u,v,r] of [[.988,.43,.062],[.058,.50,.034],[.946,.49,.030]]){
      const anchor=pose(u,v);
      clothPatch(star(r),anchor.x,anchor.y,.009).name='forest-bandana-sewn-star';
    }
    for(const sg of [-1,1]){
      const a=pose(sg*.103,.53),b=pose(sg*.147,.48),d=pose(sg*.175,.51);
      const offset=p=>p.clone().add(V(sg*.010,.0,.009));
      tube([offset(a),offset(b),offset(d)],.004,stitching,false,17);
      for(const d0 of [.18,.42,.71]){
        const o=offset(a.clone().lerp(d,d0));
        ball(o.x,o.y+.014,o.z,.014,.025,.009,stitching).rotation.z=-sg*.55;
      }
    }
  }
}
function boundsFit(source,model,parts){
  source.updateMatrixWorld(true);parts.updateMatrixWorld(true);
  const desired=new T.Box3().setFromObject(source),actual=new T.Box3().setFromObject(parts);
  const size=desired.getSize(V(0,0,0)),center=desired.getCenter(V(0,0,0));
  const span=actual.getSize(V(0,0,0));
  const factor=size.clone().divide(span);
  if(!factor.toArray().every(n=>Number.isFinite(n)&&n>0))return null;
  parts.scale.copy(factor);parts.position.copy(center).sub(actual.getCenter(V(0,0,0)).multiply(factor));
  const trash=new Set();
  source.traverse(o=>{
    if(o.geometry)trash.add(o.geometry);
    for(const m of [].concat(o.material||[])){
      trash.add(m);for(const x of Object.values(m))if(x?.isTexture)trash.add(x);
    }
  });
  trash.forEach(r=>r.dispose?.());
  return model;
}
export function tailorAccessory(source,id){
  const family=id.replace(/-[23]$/,''),variant=id.endsWith('-3')?2:id.endsWith('-2')?1:0;
  if(!['hat','backpack','cape','bow','bandana'].includes(family)||(family==='bandana'&&variant===1))return null;
  const model=new T.Group(),parts=new T.Group();
  parts.name='tailored-'+id;model.add(parts);
  if(family==='hat')hat(parts,variant);
  else if(family==='backpack')backpack(parts,variant);
  else if(family==='cape')cape(parts,variant);
  else if(family==='bow')realBow(parts,variant);
  else bandana(parts,variant);
  model.userData.tailoredAccessory={family,variant};
  return boundsFit(source,model,parts);
}
