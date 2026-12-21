import {T,V,S,mix,rng} from './base.js';
import {surface,fallingDrop} from './superficie.js';
import {room,studio} from './atelier.js';
export async function create(root,base,product){
 const {update:env}=await room(root,base,product);
 const {material:mat,add,cyl,ball,rim,lathe,tube}=studio(root,base);
 const wood=mat([.73,.4,.14],3),amber=mat([1,.48,.024],2),gold=mat([1,.67,.23],4),glass=mat([.96,.93,.81],1);
 const milk=mat([1,.968,.849],8),wax=mat([.94,.55,.11],7),copper=mat([.76,.33,.13],4);
 const rand=rng(34),subject=new T.Group();root.add(subject);
 const moves=[];let target=V(0,.2,0),pins=[],pitch=.33,angle=-.12,open=8.7;
 const vessel=(pts,layer,tint)=>{
   lathe(subject,glass,pts,2);
   const [r,h]=pts.at(-1);
   rim(subject,glass,r,.027,0,h,0);
   rim(subject,glass,pts[1][0],.048,0,-1.29,0);
   lathe(subject,tint,layer);
   const [a,b]=layer.at(-1);
   moves.push(surface(subject,base,product,a,b));

 };
 function leaf(parent,x,y,z,s,rz){
   const geo=new T.SphereGeometry(1,28,14),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
     p.setXYZ(i,a*.39*(1-b*b*.69),b,c*.058+.23*b*b+.17*Math.abs(a));
   }
   geo.computeVertexNormals();
   const o=new T.Group();parent.add(o);o.position.set(x,y,z);
   add(o,geo,mat([.27,.48,.13],7));tube(o,mat([.75,.76,.28]),[[0,-1,.23],[0,0,.07],[0,1,.24]],.012);
   o.rotation.set(-1.12,.21,rz);o.scale.setScalar(s);return o;
 }
 if(product==='hidromel'){
   vessel([[0,-1.34],[.62,-1.34],[.68,-1.2],[.87,-.94],[.94,-.59],[.92,-.32],[.78,.17],[.76,.28]],
    [[0,-1.25],[.57,-1.25],[.62,-1.17],[.81,-.91],[.88,-.56],[.85,-.27],[.815,-.15]],amber);
   const dip=new T.Group();subject.add(dip);dip.position.set(.07,1.21,0);dip.rotation.z=-1.12;
   for(let i=-2;i<=2;i++)cyl(dip,wood,.35-i*i*.022,.107,0,i*.16,0);
   cyl(dip,wood,.096,1.92,0,1.02,0,.076);
   ball(dip,wood,0,1.99,0,.105,.15,.105);
   ball(dip,amber,0,0,0,.275,.408,.28);
   // Um único filete flexível une a colher ao menisco.
   const honeyGeo=new T.CylinderGeometry(1,1,1,18,48,1);
   const p=honeyGeo.attributes.position,rest=p.array.slice();
   const stream=add(subject,honeyGeo,amber,0,.408,0);
   for(let j=0;j<2;j++)rim(subject,gold,.769,.008,0,.21+j*.03,0);
   moves.push(t=>{
     dip.rotation.z=-1.12+.13*Math.sin(t*.72);
     dip.position.x=.069+.105*Math.sin(.88*t);
     dip.position.y=1.21+.068*Math.sin(1.12*t);
     for(let i=0;i<p.count;i++){
       const u=rest[i*3+1]+.5,age=t-(1-u)*.86;
       const x=u*(.069+.105*Math.sin(.88*age))+.021*Math.sin(age*3.7)*Math.sin(u*Math.PI);
       const r=.034+.1*u**9+.071*(1-u)**13+.021*Math.exp(-1*(((u+age*.66+9.05)%1-.5)/.116)**2);
       p.setXYZ(i,x+r*rest[i*3],-.59+(dip.position.y-.042)*u,r*rest[i*3+2]+.02*Math.sin(age*3.1)*u);
     }
     p.needsUpdate=true;honeyGeo.computeVertexNormals();
   });
   pins=[['Mel',V(.12,1.18,0)],['Mosto de mel',V(-.3,-.43,.65)]];target=V(.03,-.13,0);
 }else if(product==='cachaca'){
   vessel([[0,-1.345],[.65,-1.345],[.69,-1.23],[.834,1.03],[.833,1.07]],
    [[0,-1.08],[.625,-1.08],[.737,.5]],mat([.845,.718,.43],2));
   for(let i=0;i<3;i++)rim(subject,glass,.68,.023,0,-1.19+i*.059,0);
   const cane=new T.Group();subject.add(cane);cane.position.set(1.12,-1.102,.43);cane.rotation.set(-Math.PI/2,-.42,0,'YXZ');
   for(let i=0;i<2;i++){
     cyl(cane,mat([.64,.65,.18],7),.24,1.2,0,i*1.2,0);
     for(let j=0;j<3;j++)rim(cane,mat([.51,.34,.14],3),.239,.018,0,i*1.2+.5+.038*j,0);
   }
   cyl(cane,mat([.99,.92,.54],7),.234,.018,0,-.602,0);
   leaf(subject,-1.02,-1.25,.03,.82,1.1);
   moves.push(fallingDrop(subject,mat([.96,.86,.57],2),.50,false));
   target=V(0,.49,0);pins=[['Cana',V(1.15,-.89,.35)],['Cachaça',V(-.33,.06,.39)]];
 }else if(product==='leite'){
   const shape=[[0,-1.34],[.74,-1.34],[.85,-1.28],[.89,-1.13],[.89,.39],[.86,.55],[.74,.76],[.51,.94],[.476,1.05],[.476,1.38]];
   vessel(shape,shape.slice(0,-1).map(([a,b])=>[Math.max(0,a-.053),b+.05]),milk);
   rim(subject,glass,.49,.052,0,1.32,0);
   moves.push(fallingDrop(subject,milk,1.1,true));
   target=V(0,1.11,0);pins=[['Leite',V(-.35,-.24,.62)],['Lactose',V(.31,.85,.28)]];
 }else if(product==='kombucha'){
   const tea=mat([.93,.31,.041],2);
   vessel([[0,-1.34],[.916,-1.34],[1,-1.24],[1,.77],[.966,.87],[.84,.99],[.84,1.26]],
    [[0,-1.26],[.896,-1.26],[.946,-1.19],[.946,.47]],tea);
   for(let j=0;j<3;j++)rim(subject,glass,.854,.027,0,1.04+j*.085,0);
   const skin=new T.SphereGeometry(1,68,32),pos=skin.attributes.position;
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
     const h=.011*Math.cos(10*x+6*z)+.014*Math.sin(17*z-3*x)+.009*Math.cos(23*x-14*z);
     pos.setXYZ(i,x*(.924+h*.36),y*.062+h,z*(.924+h*.36));
   }
   skin.computeVertexNormals();
   const film=add(subject,skin,mat([.988,.79,.5],10),0,.50,0);
   const glints=mat([.97,.78,.51],1);
   // Pequenas bolsas sob a película acompanham a inclinação do disco.
   for(let i=0;i<44;i++){
     const a=rand()*Math.PI*2,r=.74+.16*rand(),size=.009+.039*rand()**2;
     const x=Math.cos(a)*r,z=Math.sin(a)*r;
     const pocket=ball(film,glints,x,.032,z,size,.73*size,size);
     pocket.renderOrder=2;
     moves.push(t=>{
       pocket.scale.y=size*(.81+.17*Math.sin(t*2.25+i));
       pocket.visible=base.low.value===0||i<21;
     });
   }
   for(let j=0;j<4;j++)leaf(subject,.96+.26*j,-1.29,.73-j*.33,.56,-.89+j*.48);
   moves.push(t=>{film.rotation.set(.017*Math.cos(t*1.3),t*.057,.027*Math.sin(t));film.position.y= .493+.008*Math.sin(t*.8)});
   target=V(0,.54,0);pins=[['Película',V(-.24,.56,.55)],['Chá',V(.37,-.55,.67)]];

 }else{
   cyl(subject,wood,1.92,.145,0,-1.26,0);
   rim(subject,wood,1.83,.036,0,-1.185,0);
   if(product==='queijo'){
     const wedge=new T.Group();subject.add(wedge);wedge.position.set(-1.48,-1.177,.11);wedge.rotation.y=-.21;
     function slice(r,h,mat,y,inside=0){
       const shape=new T.Shape();shape.moveTo(inside*Math.cos(.49),-inside*Math.sin(.49));
       shape.lineTo(r*Math.cos(.49),-r*Math.sin(.49));
       shape.absarc(0,0,r,-.49,.49,false);
       if(inside)shape.absarc(0,0,inside,.49,-.49,true);
       shape.closePath();
       const g=new T.ExtrudeGeometry(shape,{depth:h,steps:1,bevelThickness:.023,bevelSize:.024,bevelSegments:3,curveSegments:34});
       const part=add(wedge,g,mat,0,y,0);part.rotation.x=-Math.PI/2;
     }
     slice(2.63,1.1,mat([1,.83,.405],6),.065);
     slice(2.68,1.22,wax,.025,2.62);
     for(const y of [.025,1.184])slice(2.66,.047,wax,y);
     for(let i=0;i<14;i++)ball(subject,mat([1,.81,.46],7),rand()*1.7-.99,-1.132,.81+rand()*.45,.026+.059*rand(),.041,.043);
     pitch=.42;angle=-.28;target=V(.04,-.53,.86);
     pins=[['Massa do queijo',V(-.33,-.41,.91)],['Casca',V(1.19,-.64,.53)]];
     wedge.rotation.y=-.097;
   }else{
     const loafGeo=new T.SphereGeometry(1,112,72),p=loafGeo.attributes.position;
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       const f=1+.011*Math.sin(x*21+y*25+z*28)+.007*Math.cos(y*51+x*17)+.005*Math.sin(109*x+76*z-57*y);
       const cut=Math.abs(((x-.29*z)*1.61+3)%1-.5);
       const lift=.18*(1-S(.047,.15,cut))*S(.51,.77,y);
       p.setXYZ(i,x*f,Math.max(-.59,y*f-lift),z*f);
     }
     loafGeo.computeVertexNormals();
     const loaf=add(subject,loafGeo,mat([1,.52,.19],5),0,-.605,0);
     loaf.scale.set(1.6,.98,1.1);loaf.rotation.y=-.31;
     const ear=new T.Group();subject.add(ear);ear.position.set(.14,-1.095,1.34);ear.rotation.set(.12,0,-Math.PI/2);
     cyl(ear,wood,.016,2.27);
     for(let i=0;i<18;i++){
       const s=i%2?-1:1;
       const kernel=ball(ear,wax,s*.081,.069*i,0,.061,.146,.048);
       kernel.rotation.z=-s*.51;
       tube(ear,wax,[[s*.08,i*.069,0],[s*.17,i*.069+.15,0],[s*.22,i*.069+.37,0]],.006);
     }
     const flour=mat([.92,.822,.61],7);
     for(let i=0;i<36;i++)ball(subject,flour,rand()*1.65-.87,-1.176,1.08+rand()*.39,.009+rand()*.014);
     loaf.position.y=-1.18+loaf.scale.y*.59;
     pitch=.47;target=V(0,.219,.55);
     pins=[['Crosta',V(-.29,.2,.39)],['Trigo',V(.94,-1.04,1.42)]];
   }
 }
 const solid=product==='pao'||product==='queijo';
 if(solid){
   target.y+=.02;
   const shadow=add(subject,new T.PlaneGeometry(3.65,2.53),new T.ShaderMaterial({
     transparent:true,depthWrite:false,vertexShader:'varying vec2 uvS; void main(){uvS=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec2 uvS; void main(){gl_FragColor=vec4(.042,.009,.002,.81*(1.-smoothstep(.15,.5,length(uvS-.5))));}'
   }),0,-1.18,0,2);shadow.rotation.x=-Math.PI/2;
 }
 return(t,aspect,low,orbit,clock)=>{
   const portrait=1-S(.92,1.14,aspect),f=S(0,10,t),d=S(8.2,14.9,t);
   const sweep=product==='queijo'?-.73:product==='pao'?.94:.52;
   const turn=angle+sweep*S(0,13,t)-.095*Math.sin(t*.56);
   env(turn,f,low,orbit.x);moves.forEach(fn=>fn(clock>50?clock-72:t));
   const center=V(0,(solid?-.58:.01)-portrait*1.18,0).lerp(target,f);
   const extra=solid?2.05:4.22;
   const opening=open+(product==='cachaca'||product==='leite'?.76:0)*(1-portrait)+portrait*Math.max(extra,(solid?6.95:5.3)/aspect-open+1);
   center.y-=portrait*(1-f)*(solid?.22:.15);
   if(!solid)center.y+=(1-portrait)*(1-f)*(product==='kombucha'?.07:.29);
   const distance=mix(mix(opening,4.2,f),.72,d);
   return {target:center,dist:distance,pitch:pitch+.1*Math.sin(t*.53)+(solid?.23:.78)*f,yaw:turn,
    shift:(1-f)*(1-portrait)*.206,points:pins};
 };
}
