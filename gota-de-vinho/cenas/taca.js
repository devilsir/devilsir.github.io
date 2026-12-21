import {T,V,S,mix,mesh,shader,uniform,rng} from './base.js';
import {room,cellar} from './atelier.js';
const tableY=Math.fround(-2.52);
const light=cellar+`
uniform float rotationY;
vec3 sun=vec3(1.,.68,.34);
vec3 white=vec3(1.,.92,.74);
float panel(float x,float width){return 1.-smoothstep(width*.85,width,abs(x));}
vec3 studio(vec3 N, vec3 V){
  vec3 r=reflect(-V,N);
  float a=atan(r.x,r.z)+rotationY;
  float h=r.y;
  float f=bell(h-.08,.86);
  vec3 c=white*(panel(a+1.83,.045)*.96+panel(a+1.69,.015)*.65+panel(a+1.8,.18)*.16)*f;
  c+=sun*(panel(a-1.4,.17)*.35+panel(a-1.62,.03)*1.1+bell(a-2.27,.075)*1.4)*bell(h-.18,.65);
  c+=white*bell(a-1.98,.05)*bell(h-.34,.13)*2.4;
  c+=sun*(.75*bell(a-2.5,.45)+.23*bell(a+.63,.1))*f;
  c+=white*bell(h-.95,.04)*(.28+.26*sin(a*5.));
  return c;
}
`;
function lathe(profile,n=128){return new T.LatheGeometry(new T.SplineCurve(profile.map(([r,y])=>new T.Vector2(r,y))).getPoints(profile.length*5),n)}
const wall=`
void main(){
  vec3 N=normalize(n),V=normalize(v);
  float mu=abs(dot(N,V)),edge=pow(1.-mu,3.);
  vec2 uv=screenUV();
  float upper=smoothstep(-.96,-.22,p.y);
  vec3 studioLight=studio(N,V);
  vec3 c=vec3(.035,.007,.02)+studioLight*(.54+edge);
  c+=sun*edge*(.4+.42*N.x)+white*(.55*bell(mu-.17,.028)+.42*bell(mu,.055));
  c+=studioLight*.32*(1.-upper);
  if(low<.5)c+=.19*cellar(uv+N.xy*.15)*(1.-mu);
  float a=clamp(.04+edge*.8+max(c.x,c.z)*.94+.14*(1.-upper),.04,.96);
  gl_FragColor=vec4(c/(.46+.54*a),a);
}
`;
const liquid=`
void main(){
  vec3 N=normalize(n),V=normalize(v);
  float f=abs(dot(N,V));
  float x=N.x;
  float d=-p.y;
  vec2 q=screenUV();
  vec3 transmitted=cellar(q-vec2(x*.42,-d*.24));
  float glow=.88*bell(x+.56,.38)*bell(d-.43,.4)+.56*bell(x-.88,.25);
  vec3 col=vec3(.105,.002,.033)+vec3(.51,.002,.053)*glow;
  col+=vec3(1.,.014,.03)*transmitted.r*(.16+glow);
  col+=vec3(.96,.087,.035)*bell(f-.33,.18)*(.32+.5*glow);
  col+=vec3(1.,.28,.062)*(bell(f-.185,.04)*.87+bell(d-1.012,.055)*.56);
  col+=vec3(.44,.005,.035)*bell(d-.042,.028);
  col+=studio(N,V)*.085;
  gl_FragColor=vec4(grain(col),1.);
}
`;
const ripple=`
uniform float hit;
float heightAt(float r){
  float h=max(hit,0.),wave=r-.42*h;
  float peak=.14*bell(wave,.085)-.099*bell(wave+.12,.09)+.049*bell(wave+.25,.08);
  return .018*exp((r-1.358)*35.)+smoothstep(0.,.53,h)*(peak*exp(-h*.6)+.15*bell(r,.09)*bell(h-1.2,.49)-.19*bell(r,.14)*bell(h-.57,.3));
}
`.replace('uniform float hit;',`uniform float hit;`);
const surfaceVert=`
float sq(float x){return x*x;}float bell(float x,float w){return exp(-sq(x/w));}
`+ripple+`
varying vec3 p,n,v;
void main(){
 p=position;float r=length(p.xz);
 p.y=heightAt(r);
 float slope=(heightAt(r+.002)-heightAt(max(.0,r-.002)))/.004;
 n=normalMatrix*normalize(vec3(-slope*p.x/max(.001,r),1.,-slope*p.z/max(.001,r)));
 vec4 mv=modelViewMatrix*vec4(p,1.);
 v=-mv.xyz;gl_Position=projectionMatrix*mv;
}`;
const surface=`
void main(){
 vec3 V=normalize(v),N=normalize(n);
 float flow=sin(p.x*8.+t*1.4)+sin(p.z*10.-t*1.67);
 N=normalize(N+vec3(.009*flow,0.,.007*cos(p.x*6.+t*1.28)));
 vec3 r=reflect(-V,N);
 float f=abs(dot(V,N));
 float d=length(p.xz);
 float phi=atan(r.x,max(.29,-r.z))+rotationY;
 float k=bell(phi-.31,.28);
 float under=smoothstep(.42,.85,f);
 vec3 reflected=cellar(vec2(.59+phi*.67,.45+r.y*.54));
 // A luz da janela se dispersa na lâmina de vinho à medida que o olhar mergulha.
 vec2 layers=vec2(3.*p.x+1.6*p.z,3.*p.z)+vec2(.17*t,-.33*t);
 float lace=noise(layers*2.9)+.37*noise(layers*7.+t*.39);
 reflected=mix(reflected,vec3(.66,.18,.02)*(.31+lace),under);
 k*=1.-under;
 vec3 col=mix(vec3(.116,.002,.033),vec3(.51,.004,.039),smoothstep(-.55,1.4,p.z));
 col+=vec3(.37,.022,.006)*bell(p.x+.75,.49);
 col+=reflected*vec3(.83,.69,.7)*(.27+.63*pow(1.-f,3.));
 col+=sun*k*(.19+.8*bell(r.y-.35,.11))*bell(p.z+.28,1.05);
 col+=sun*(.88*bell(d-1.341,.007)+.25*bell(d-1.317,.013));
 col+=vec3(.9,.1,.02)*bell(d-1.28,.055);
 col+=white*(1.-under)*bell(phi-.28,.061)*bell(r.y-.46,.04)*1.54;
 gl_FragColor=vec4(grain(col),1.);
}`;
const dropShader=`
void main(){
  vec3 V=normalize(v),N=normalize(n);
  float f=abs(dot(N,V));
  vec3 R=reflect(-V,N);
  vec3 b=cellar(vec2(.71,.6)-N.xy*.39);
  vec3 c=vec3(.22,.002,.024)+vec3(.98,.048,.018)*b.r*bell(N.y+.3,.69);
  c+=vec3(.96,.095,.02)*bell(f-.52,.22);
  c+=sun*bell(f-.22,.065)*(.72+.23*N.x)+white*pow(1.-f,6.);
  c+=studio(N,V)*.97+vec3(1.,.4,.09)*bell(N.x+.49,.22)*bell(N.y+.5,.12);
  c+=white*pow(max(0.,dot(R,normalize(vec3(.67,.72,.2)))),38.)*3.;
  gl_FragColor=vec4(grain(c),1.);
}`;
export async function create(root,base){
  const env=await room(root,base,'vinho',tableY);
  const u={...base,...env.uniforms,rotationY:uniform(0),hit:uniform(-1)};
  const mat=(frag,props={})=>shader(u,light+frag,props);
  const bowl=[[.06,-1.216],[.13,-1.162],[.28,-1.126],[.56,-1.064],[.88,-.934],[1.15,-.747],[1.317,-.508],[1.39,-.25],[1.388,0],[1.33,.44],[1.20,.97],[1.135,1.24]];
  const glass=lathe(bowl);
  const back=mesh(root,glass,mat(wall,{transparent:true,side:T.BackSide,depthWrite:false}),1);
  mesh(root,glass,mat(wall,{transparent:true,depthWrite:false}),3);
  // A pequena coroa de apoio é plana. Interpolá-la com spline faria
  // parte do cristal atravessar a madeira.
  const sole=[[.001,.035],[.36,.026],[.59,.013],[.68,0],[.742,0],[.777,.009],[.794,.026],[.797,.044],[.788,.058],[.748,.073],[.66,.078],[.51,.088],[.34,.108],[.222,.138],[.157,.171],[.111,.213],[.082,.258],[.063,.314],[.058,.38]];
  const stem=new T.LatheGeometry([
    ...sole.map(([r,y])=>new T.Vector2(r,tableY+y)),
    ...[[.053,-1.78],[.052,-1.53],[.059,-1.34],[.068,-1.267],[.092,-1.211],[.13,-1.162],[.21,-1.13]].map(v=>new T.Vector2(...v))
  ],128);
  const support=mesh(root,stem,mat(wall.replace('c+=studioLight*.32*(1.-upper);',`
    c+=studioLight*.32*(1.-upper);
    float r=length(p.xz);
    c+=white*(.38*bell(r-.769,.011)+.32*bell(r-.712,.014)+.21*bell(r-.791,.007))*(.68+.32*sin(7.*p.x));
    c+=sun*.22*bell(p.y+2.445,.009)*bell(r-.71,.12);
  `),{transparent:true,side:T.DoubleSide}),2);
  support.name='Pé e haste da taça';
  const lip=mesh(root,new T.TorusGeometry(1.135,.014,16,180),mat(`
    void main(){vec3 N=normalize(n),V=normalize(v);float h=abs(dot(N,V));
    gl_FragColor=vec4(vec3(.19,.068,.04)+sun*(.13+.63*abs(N.x)+.39*sin(20.*p.x))+white*(bell(h-.62,.24)+.4*bell(h,.16))+studio(N,V),.89);}`,{transparent:true}),4);
  lip.rotation.x=Math.PI/2;lip.position.y=1.24;
  mesh(root,lathe([[.001,-1.06],[.32,-1.044],[.55,-.996],[.87,-.878],[1.13,-.697],[1.282,-.476],[1.35,-.25],[1.356,0]]),mat(liquid));
  const surfaceGeo=new T.RingGeometry(.00001,1.356,132,112);surfaceGeo.rotateX(-Math.PI/2);
  mesh(root,surfaceGeo,mat(surface,{vertexShader:surfaceVert,side:T.DoubleSide})).material.userData.skin=true;
  const drop=mesh(root,lathe([[.001,-.14],[.065,-.124],[.117,-.079],[.136,-.009],[.125,.059],[.084,.121],[.044,.18],[.013,.247],[.001,.268]],72),mat(dropShader));
  const spray=[],rand=rng(3853);
  for(let i=0;i<18;i++){
    const obj=mesh(root,new T.SphereGeometry(1,12,8),drop.material);
    spray.push({obj,a:rand()*6.28,r:rand()*.39+.23,s:.006+rand()*.015,h:.12+rand()*.27});
  }
  // Coroa do impacto com rebordo irregular e parede delgada.
  const crownGeo=new T.CylinderGeometry(1,1,1,76,9,true);
  const crown=mesh(root,crownGeo,mat(dropShader,{side:T.DoubleSide}),2);
  const rim=crownGeo.attributes.position,initial=rim.array.slice();


  return (t,aspect,low,orbit,clock)=>{
    const portrait=1-S(1,1.025,aspect);
    const focus=S(0,5.2,t),close=S(2.4,10,t),dive=S(10.05,14.35,t);
    const fall=Math.pow(Math.min(t/9,1),1.86),hit=t-9;
    u.hit.value=hit;
    const backToGlass=clock>50;
    const initialY=1.75+.254*portrait;
    const y=backToGlass?initialY+3.87*(1-S(69.1,72,clock)):initialY-(initialY-.14)*fall-Math.max(hit,0)*.52;
    if(backToGlass)u.hit.value=.38+(clock-63.32)*.86;
    drop.position.y=y;drop.visible=y>-.29&&(!backToGlass||clock>69.1);
    const wobble=(backToGlass?0:Math.sin(t*3.7)*Math.sin(Math.PI*fall))*.065;
    drop.scale.y=backToGlass?1.13:1.13-.21*fall-.4*S(9,9.48,t)+wobble;
    drop.scale.x=drop.scale.z=1+.34*S(9,9.48,t)-wobble*.5;
    const progress=S(.036,.93,hit);
    crown.visible=!backToGlass&&progress>0&&progress<1;
    if(crown.visible){
      const impulse=Math.sin(progress*Math.PI)*(1.14-.44*progress);
      for(let i=0;i<rim.count;i++){
        const x=initial[i*3],z=initial[i*3+2],a=Math.atan2(x,z),q=initial[i*3+1]+.5;
        const teeth=.52+.21*Math.cos(8*a+progress)+.16*Math.cos(13*a-progress*2)+.11*Math.sin(5*a);
        const rad=.073+progress*.218+q*q*.066*impulse;
        rim.setXYZ(i,x*rad,-.025+impulse*q*(.107+.103*teeth*q*q),z*rad);
      }
      rim.needsUpdate=true;crownGeo.computeVertexNormals();
    }
    spray.forEach(({obj,a,r,s,h},i)=>{
      const f=(hit-.17)/1.47;obj.visible=!backToGlass&&f>0&&f<1&&(!low||i%2===0);
      if(obj.visible){
        obj.position.set(Math.cos(a)*(.085+f*r),4*h*f*(1-f),Math.sin(a)*(.085+f*r));
        obj.scale.set(s,s*(1.46-f*.48),s);
      }
    });
    const openD=mix(11.72+1.05*(1-S(405,540,innerHeight))+2.3*(1-S(1.,1.55,aspect)),21.4,portrait);
    const dist=mix(mix(mix(openD,5.4,focus),1.62,close),.16,dive);
    const shift=(1-focus)*(1-portrait)*.206;
    const yaw=-.12*(1-focus)+.34*focus-.18*close+.34*dive+.075*Math.sin(t*.93)*focus;
    u.rotationY.value=yaw+orbit.x;back.visible=!low;
    env.update(yaw,focus*.68+.32*close,low,orbit.x);
    const aim=mix(-.24,backToGlass?.035:Math.max(.022,y-.021),focus)*(1-dive);
    const pitch=.174+.126*(1-focus)-(backToGlass?.015:.097)*focus+.29*close+.47*dive;
    const glide=.029*Math.sin(.8*t)*focus*(1-dive);
    return {target:V(glide,aim,0),dist,pitch,yaw,shift,
      lift:(.164*portrait-.028*(1-S(570,675,innerHeight)))*(1-focus),tableY,
      points:[[drop.visible?'Gota':'Ondas',V(0,Math.max(y,.005),0)],['Superfície',V(.56,0,.19)],['Cristal',V(-1.12,1.24,0)]]};
  };
}
