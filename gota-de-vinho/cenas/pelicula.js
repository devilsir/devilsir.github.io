import {T,V,S,rng,uniform,mesh,shader} from './base.js';

// Os feixes e suas células usam a mesma curva. A posição é calculada pelo
// tempo do filme, inclusive quando o primeiro quadro solicitado está no fim.
export function pelicula(root,base,studio,moves){
 const rand=rng(170),dots=[],fibers=[],up=V(0,1,0),tangent=V();
 const group=new T.Group();root.add(group);
 const rod=studio.material([.17,.82,.67],11);
 const capsule=new T.CapsuleGeometry(.087,.296,8,18);
 const skin=shader({...base,fill:uniform(0)},`
 uniform float fill;
 void main(){
   vec2 q=p.xy;
   float r=length(q*vec2(.38,.55));
   float cloud=noise(4.7*q+.16*sin(t*.56));
   float edge=1.-smoothstep(.67,.99,r+.087*cloud);
   float coverage=smoothstep(.12,.82,fill-.4*r+.32*cloud);
   float strands=noise(vec2(41.,9.)*q+4.*cloud)*.33+noise(37.*q)*.22;
   vec3 c=mix(vec3(.4,.146,.027),vec3(.99,.753,.395),.36*cloud+strands);
   vec3 N=normalize(n),E=normalize(v);
   float highlight=bell(dot(reflect(-E,N),normalize(vec3(.4,.7,.4)))-1.,.13);
   c+=vec3(1.,.85,.58)*(.19*highlight+.15*cloud);
   gl_FragColor=vec4(grain(c),edge*coverage*.94*fill);
 }`,{side:T.DoubleSide,depthWrite:false});
 const geo=new T.PlaneGeometry(5.58,3.92,68,44),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getY(i);
   pos.setZ(i,.034*Math.sin(x*6.2+z*2.9)+.026*Math.cos(x*4-z*8));
 }
 geo.computeVertexNormals();
 const veil=mesh(group,geo,skin,-1);veil.rotation.x=-Math.PI/2;
 const tracks=[];
 for(let i=0;i<14;i++){
   const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),radius=1.46+.715*rand();
   const lane=(rand()-.5)*1.82;
   const knots=[];
   for(let k=0;k<=20;k++){
     const f=k/20,u=(2*f-1)*radius;
     const side=.236*Math.sin(f*8+i*2.46)+.097*Math.cos(f*15+i)+lane;
     knots.push(V((u*dx-side*dz)*1.13,.058*Math.sin(9*f+i)+.045*Math.sin(22*f+3*i),.77*(u*dz+side*dx)));
   }
   const curve=new T.CatmullRomCurve3(knots);
   const cell=mesh(group,capsule,rod);
   const fraction=uniform(0);
   const ink=shader({...base,fraction},`
     uniform float fraction,eyeD;
     void main(){
       float since=fraction-tex.x;
       if(since<0.)discard;
       vec3 N=normalize(n);
       float l=dot(N,normalize(vec3(.41,.89,.3)));
       float birth=bell(since,.046);
       float depth=smoothstep(.1,1.9,v.z-eyeD);
       vec3 c=vec3(.964,.721,.365)*(.77+.28*l)+vec3(.25,.28,.2)*birth;
       c+=vec3(.33,.31,.26)*bell(l-.76,.22);
       gl_FragColor=vec4(grain(c),(.9-.62*depth)*smoothstep(0.,.022,since));
     }`,{depthWrite:false});
   const strands=[];
   for(let j=-1;j<=1;j++){
     const branch=j===0?curve:new T.CatmullRomCurve3(knots.map((p,k)=>
       p.clone().add(V(.073*j*Math.sin(.68*k+i),j*.026*Math.cos(k),j*.095*Math.cos(.54*k+i)))));
     const o=mesh(group,new T.TubeGeometry(branch,100,j===0?.016:.008,5),ink,1);
     strands.push(o);
   }
   const start=50.35+i*.29,finish=58.96+i*.245;
   tracks.push({cell,strands,curve,start,finish,fraction});
   dots.push(cell);fibers.push(curve);
 }
 moves.push((t,low)=>{
   skin.uniforms.fill.value=S(54.6,62.9,t);
   veil.visible=t>54.6;veil.position.y=-.113+.032*Math.sin(t*.85);
   group.rotation.y=.13*Math.sin((t-55)*.57);
   group.rotation.x=.064*Math.cos(t*.67);
   tracks.forEach(({cell,strands,curve,start,finish,fraction},i)=>{
     const f=S(start,finish,t);
     fraction.value=f+.034*S(.88,1,f);
     curve.getPointAt(f,cell.position);
     cell.position.y+=.116+.038*Math.sin(1.54*t+i);
     curve.getTangentAt(f,tangent);
     tangent.y+=.15*Math.cos(t*.96+i);
     cell.quaternion.setFromUnitVectors(up,tangent.normalize());
     const depth=S(start-1.6,start+.26,t);
     cell.scale.setScalar(.74+.29*depth);
     cell.position.y+=(1-depth)*(.21+.37*Math.sin(i*1.2));
     for(let j=0;j<strands.length;j++){
       const o=strands[j];
       o.visible=f>0&&(!low||j===1||j===i%3);
       o.geometry.setDrawRange(0,Math.min(100,Math.ceil((f+.038)*100))*30);
     }
   });
 });
 return ()=>{
   const tip=dots[2].getWorldPosition(V());
   const behind=fibers[0].getPointAt(Math.max(0,tracks[0].fraction.value-.25));
   return [['Celulose',group.localToWorld(behind)],['Bactéria acética',tip]];
 };
}
