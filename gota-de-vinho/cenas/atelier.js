import {T,V,uniform,mesh,shader,plane,dust,rng} from './base.js';
export const palettes={vinho:[1,.69,.46],hidromel:[1,.71,.35],cachaca:[.76,.95,.66],leite:[.66,.86,1],kombucha:[.53,.91,.74],queijo:[1,.79,.52],pao:[1,.66,.37]};
export function studio(root,base){
 const cache=new Map();
 const material=(color,kind=0)=>{
   const k=color.join('/')+kind;
   if(cache.has(k))return cache.get(k);
   const m=shader({...base,pig:uniform(V(...color))},`
   uniform vec3 pig;uniform float product;
   const float style=${kind.toFixed(1)};
   float fnoise(vec3 x){return noise(x.xy+x.z*vec2(.43,.8))*.53+noise(x.yz*2.11+x.x*.8)*.32+noise(x.xz*5.13+x.y)*.15;}
   void main(){
     vec3 N=normalize(n),V=normalize(v);if(!gl_FrontFacing)N=-N;
     vec3 R=reflect(-V,N);
     float caustic=.5+.5*cos(6.*R.x+1.1*sin(.61*t)+3.*R.z);
     float glancing=1.-sat(dot(N,V));
     float edge=pow(1.-sat(dot(N,V)),2.5);
     float key=max(0.,dot(N,normalize(vec3(.58+.19*sin(.55*t),.78,.31+.17*cos(.52*t)))));
     float light=.26+.72*key+.21*max(0.,dot(N,vec3(-.9,.5,0.)));
     float a=atan(R.x,R.z);float h=R.y;
     float window=bell(a-1.49,.18)*bell(h-.19,.69)+.42*bell(a+1.1,.27)*bell(h,.57);
     float gloss=1.4*bell(a-1.31,.032)*bell(h-.35,.6)+.85*bell(a+1.57,.044)*bell(h,.7)+bell(h-.88,.035)*(.55+.32*sin(a*3.));
     vec3 sun=vec3(1.,.81,.57);
     float rim=pow(max(0.,dot(N,normalize(vec3(.84,.57,-.3)))),4.);
     float grainy=fnoise(p*12.)-.5;
     vec3 c=pig*light+sun*(.29*rim+.16*edge+.15*window);
     float alpha=1.;
     if(style==1.){ // vidro, filetes de luz nas bordas
       c=pig*(.14+.95*edge)+sun*window+vec3(1.,.96,.83)*(gloss+.45*bell(edge-.55,.06));
       float inner=bell(edge-.28,.048)*(.5+.5*R.x);
       float strip=bell(a-1.74,.024)*bell(h-.34,.69);
       c+=vec3(.88,.94,1.)*(.43*inner+.89*strip)+sun*.11*caustic;
       alpha=sat(.057+edge*.78+window*.55+.82*gloss+.21*bell(edge-.55,.06)+.46*inner+.88*strip);
     }else if(style==2.){ // xarope ou chá
       float flow=.5+.5*sin(9.*p.y+4.*a+t*1.67+noise(4.*p.xy+t*.23));
       c=pig*(.39+.59*key+.27*flow+.52*edge)+sun*(.49*window+.33*rim)+vec3(1.,.88,.58)*(.7*gloss+.31*edge);
       c+=pig*bell(h+.53,.09)*.44;
       if(product==2.){
         c=mix(vec3(.165,.114,.042),vec3(.98,.84,.56),.33+.39*caustic+.45*key);
         c+=sun*(.52*gloss+.32*edge+.26*window);
         alpha=.62+.36*edge;
       }
       if(product==1.||product==4.)c*=.79+.21*caustic+.12*sin(3.*p.y+1.1*t);
     }else if(style==3.){ // madeira
       float veins=sin(118.*p.y+9.*noise(p.xy*4.)+5.*p.z);
       c*=.91+.1*veins+grainy*.28;
     }else if(style==4.){ // cobre
       c=pig*(.45+.58*cos(4.*a+.3)+light*.52+grainy*.22)+sun*(window+.72*gloss+.51*edge);
     }else if(style==5.){ // crosta tostada
       vec3 crust=p*vec3(1.4,1.,1.2);
       float ripple=fnoise(crust*8.);
       float fine=fnoise(crust*34.);
       float pits=smoothstep(.71,.91,fine)*(.6+.4*ripple);
       float flour=smoothstep(.53,.78,.45*ripple+.27*fine+.28*fnoise(p*3.8)+.105*grainy);
       float cuts=abs(fract((p.x-.29*p.z)*1.61+.06*grainy+.026*(fine-.5))-.5);
       float mask=smoothstep(.41,.74,p.y)*(1.-smoothstep(.45,.81,abs(p.z)));
       float toasted=smoothstep(.25,.77,.68*ripple+.32*fine+.23*grainy);
       float shade=light*(.63+.37*smoothstep(-.56,.07,p.y))+.081;
       c=mix(vec3(.43,.122,.026),vec3(1.,.595,.17),toasted)*shade;
       c=mix(c,vec3(1.,.885,.72)*shade,.88*flour);
       c=mix(c,vec3(.32,.082,.014)*shade,(1.-smoothstep(.075,.145,cuts))*mask);
       c+=sun*mask*bell(cuts-.134,.047)*(.29+.22*grainy)+c*(.58*(fine-.5)-.42*pits)+.17*rim*sun;
     }else if(style==6.){ // massa do queijo
       vec2 uv=vec2(p.x*1.13,p.z)*3.35;
       vec2 cell=floor(uv);vec2 r=fract(uv)-.3-.4*vec2(hash(cell),hash(cell+4.));
       float d=length(r)-.045-.093*hash(cell+1.);
       float cavity=1.-smoothstep(-.038,.025,d);
       vec3 face=(c+pig*.36)*(.98+.11*grainy+.047*(noise(p.xz*103.)-.5));
       c=face*(1.-cavity*(.45+.27*r.y))+.21*sun*bell(d,.017)*max(0.,-r.y*7.+.29);
       c*=.76+.24*smoothstep(.01,.19,p.z);
     }else if(style==7.){
       c*=.84+.3*fnoise(3.*p)+.17*grainy;
       c+=sun*(.12*gloss+.085*window);
     }else if(style==8.){
       c=pig*(.64+.26*key+.11*rim+.05*grainy-.19*bell(p.y+1.23,.21));
       c+=sun*(.19*gloss+.12*window+.15*edge)+vec3(.09,.11,.12)*bell(R.x+.78,.19);
     }else if(style==9.){
       c=pig*(light+.22+.26*grainy)+sun*(.48*rim+.16*gloss+.24*edge);
       c+=vec3(.14,.12,.093)*bell(edge-.52,.11);
     }else if(style==10.){
       float pulp=fnoise(9.*p+.07*sin(t*.69));
       float fiber=noise(p.xz*vec2(31.,69.)+pulp);
       float border=smoothstep(.68,.91,length(p.xz));
       float glossWet=bell(R.x-.35,.32)*bell(R.z-.48,.19);
       c=pig*(.54+.18*key+.29*pulp+.09*fiber)*(1.-.41*border);
       c+=sun*(.117*gloss+.13*window+.07*edge+.18*glossWet);
       c+=vec3(.14,.085,.018)*bell(length(p.xz)-.81,.023);
       c-=vec3(.18,.19,.13)*(1.-smoothstep(.15,.4,pulp));
     }else if(style==13.){
       float k=dot(R,normalize(vec3(.54,.8,.31)));
       c=pig*(.39+.55*key+.25*glancing);
       c+=mix(pig,sun,.26)*(.61*bell(1.-glancing,.21)+.27*bell(1.-glancing-.41,.075));
       c+=vec3(1.,.95,.86)*(.86*bell(k-1.,.035)+.18*bell(k-1.,.22));
     }else if(style==12.){
       float gel=smoothstep(58.9,61.1,t);
       float body=fnoise(p*6.+.075*sin(1.1*t+6.*p));
       float protein=smoothstep(.28,.77,body*.65+fnoise(19.*p)*.35);
       c=pig*(.55+.33*key+.27*body+.14*grainy+.11*protein)+sun*(.13*rim+.085*window+.16*edge);
       c+=sun*.29*(1.-gel)*protein;
       alpha=(.19+.81*gel+(.48*protein+.24*edge)*(1.-gel))*smoothstep(58.2,59.8,t);
     }else if(style==11.){
       // Granulação interna e envelope com duas faixas de luz.
       float f=1.-glancing;
       vec2 uv=p.xy+.31*p.zy+.006*vec2(cos(t*.91+p.x*13.),sin(p.y*17.-t*.81));
       float cyt=noise(uv*19.)*.65+noise(uv*48.)*.35;
       float fleck=smoothstep(.71,.89,noise(uv*68.));
       c=pig*(.36+key*.31+.38*cyt+.22*grainy+.19*rim);
       c+=mix(pig,sun,.35)*(.49*bell(f-.34,.105)+.29*bell(f-.13,.041)+.46*fleck);
       c*=1.-.34*bell(f-.46,.045);
       c+=sun*(.17*window+.1*gloss+.22*bell(f-.05,.047));
     }
     gl_FragColor=vec4(grain(c),alpha);
   }`,{transparent:kind===1,depthWrite:kind!==1,side:kind===2?T.DoubleSide:T.FrontSide});
   cache.set(k,m);return m;
 };
 const add=(parent,geo,mat,x=0,y=0,z=0,order=0)=>{
   const obj=mesh(parent,geo,mat,order);obj.position.set(x,y,z);return obj;
 };
 const ballGeo=new T.SphereGeometry(1,36,24),tiny=new T.SphereGeometry(1,12,8);
 function ball(parent,mat,x,y,z,rx,ry=rx,rz=rx){
   const o=add(parent,rx<=.105?tiny:ballGeo,mat,x,y,z);o.scale.set(rx,ry,rz);return o;
 }
 function cyl(parent,mat,r,h,x=0,y=0,z=0,rt=r){
   return add(parent,new T.CylinderGeometry(rt,r,h,72),mat,x,y,z);
 }
 function rim(parent,mat,r,thick,x,y,z){
   const o=add(parent,new T.TorusGeometry(r,thick,10,84),mat,x,y,z,3);o.rotation.x=Math.PI/2;return o;
 }
 function lathe(parent,mat,pts,order=0){
   return add(parent,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),96),mat,0,0,0,order);
 }
 function tube(parent,mat,pts,r){
   return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),42,r,10),mat);
 }
 return {material,add,ball,cyl,rim,lathe,tube};
}
// A janela vista diretamente e através do vidro usa a mesma projeção.
export const cellar=`
 uniform sampler2D texRoom;
 uniform float pan,focus;uniform vec3 tint;
 vec3 cellar(vec2 uv){
   vec2 q=(uv-.5)*min(vec2(1.),vec2(aspect/1.778,1.778/aspect));
   vec2 uv2=q*(1.-focus*.34)+vec2(.52+.18*pan+max(.0,1.-aspect)*.28,.46+.18*focus);
   vec3 c=texture2D(texRoom,uv2).rgb;
   float l=dot(c,vec3(.53,.36,.11));
   return mix(c,vec3(l)*tint,.84)*.82;
 }`;
export async function room(root,base,product,tableY=-1.35){
 const tex=await new T.TextureLoader().loadAsync(new URL('../cantina.webp',import.meta.url).href);
 tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
 const pan=uniform(0),focus=uniform(0),tint=uniform(V(...palettes[product]));
 const uniforms={texRoom:uniform(tex),pan,focus,tint};
 plane(root,{...base,...uniforms},cellar+`
 void main(){
   vec2 uv=screenUV(),q=(uv-.5)*min(vec2(1.),vec2(aspect/1.778,1.778/aspect));
   vec3 c=cellar(uv);
   c+=tint*.07*noise(q*3.+.09*t);
   c*=.43+.62*smoothstep(.18,.86,uv.x+.18*focus);
   gl_FragColor=vec4(grain(c),1.);
 }`);
 const motes=dust(root,base,970,8);
 const depthAxis=uniform(new T.Vector2(0,1));
 const floor=mesh(root,new T.PlaneGeometry(42,37),shader({...base,tint,depthAxis},`
 uniform vec3 tint;uniform float product;uniform vec2 depthAxis;
 void main(){
   vec2 uv=p.xy;
   float f=noise(uv*vec2(2.,54.)+.3*noise(uv*5.));
   float beam=uv.x+.23*uv.y+.13*sin(.61*t);
   float light=.13+.41*bell(beam-.95,.93)+.15*bell(beam+1.,2.);
   vec3 c=tint*vec3(.63,.44,.33)*light*(.55+f*.72+.16*noise(uv*28.));
   c+=tint*bell(uv.x-1.55,.45)*(.08+f*.21);
   c*=1.-.89*exp(-dot(uv,uv)*.72);
   c*=1.-.57*bell(uv.x+.44,.71)*bell(uv.y+.64,1.33);
   c+=tint*vec3(.39,.25,.14)*bell(length(uv*vec2(.84,1.))-.83,.12)*bell(uv.y+.66,.37)*(.77+.3*f);
   if(product==0.){
     // Sombra e luz refratada ficam ancoradas na base da taça, mesmo em órbita.
     float r=length(uv);
     c+=vec3(.26,.012,.014)*bell(uv.x+.78,.52)*bell(uv.y+.88,.55)*(.58+.48*f);
     c*=1.-.83*bell(r-.737,.064);
   }
   gl_FragColor=vec4(grain(c),1.-smoothstep(1.8,4.4,dot(uv,depthAxis)));
 }`,{transparent:true,depthWrite:false}),-5);
 floor.rotation.x=-Math.PI/2;floor.position.y=tableY;
 floor.name='Tampo de madeira';
 return {uniforms,update(yaw,f,low,orbit=0){
   // A madeira fica fixa. Só a faixa de desfoque ao fundo acompanha a inspeção.
   depthAxis.value.set(-Math.sin(orbit),Math.cos(orbit));
   pan.value=yaw+.62*Math.sin(orbit);
   focus.value=f;
   motes(low);
 }};
}
