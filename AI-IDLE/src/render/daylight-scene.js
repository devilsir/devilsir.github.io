import * as THREE from 'three';

export function createSkyCycle(){
  const uniforms={sunDir:{value:new THREE.Vector3(1,.5,0).normalize()},day:{value:1},twilight:{value:0},cloud:{value:0},wind:{value:0},time:{value:0},flash:{value:0},zenith:{value:new THREE.Color(0x3a79c4)},horizon:{value:new THREE.Color(0xb5dbec)}};
  const material=new THREE.ShaderMaterial({uniforms,side:THREE.BackSide,depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:'varying vec3 dir; void main(){dir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      varying vec3 dir; uniform vec3 sunDir,zenith,horizon; uniform float day,twilight,cloud,wind,time,flash;
      float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float cloudNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+vec2(1)),f.x),f.y);}
      void main(){
        vec3 d=normalize(dir);
        float up=max(0.,d.y),sunDot=max(0.,dot(d,sunDir)),moonDot=max(0.,dot(d,-sunDir));
        vec3 c=mix(horizon,zenith,pow(smoothstep(-.04,.82,d.y),.62));
        c+=vec3(.9,.29,.045)*twilight*pow(sunDot,5.)*(1.-smoothstep(.05,.85,up))*.48;
        float disk=smoothstep(.99962,.99981,sunDot),halo=pow(sunDot,64.)*.34+pow(sunDot,8.)*.12;
        c+=vec3(1.,.8,.47)*(disk*1.65+halo)*smoothstep(-.08,.02,d.y)*(1.-cloud*.86)*smoothstep(-.08,.10,sunDir.y);
        float moon=smoothstep(.99945,.99972,moonDot),moonHalo=pow(moonDot,120.)*.11;
        c+=vec3(.68,.79,1.)*(moon*.85+moonHalo)*(1.-day)*(1.-cloud*.8)*smoothstep(-.01,.06,d.y);
        vec2 sc=vec2(atan(d.z,d.x)*92.,asin(clamp(d.y,-1.,1.))*92.);vec2 sp=fract(sc)-.5;float sg=noise(floor(sc));
        float star=(1.-smoothstep(.04,.13,length(sp)))*step(.992,sg)*(1.-day)*(1.-cloud*.94)*smoothstep(.025,.20,up);
        c+=vec3(.64,.75,1.)*star*.85;
        vec2 cp=d.xz/(max(.10,d.y)+.26)*2.1+vec2(time*.004*(.25+wind),time*.001);
        float n=cloudNoise(cp)*.63+cloudNoise(cp*2.2+8.)*.37;
        float mask=smoothstep(1.-cloud*.88,1.13-cloud*.88,n)*smoothstep(0.,.10,d.y);
        vec3 cloudColor=mix(vec3(.035,.05,.095),vec3(.58,.65,.72),day);cloudColor=mix(cloudColor,vec3(.4,.22,.15),twilight*.4);
        c=mix(c,cloudColor,mask*min(.92,cloud+.18));
        c=mix(c,vec3(.83,.91,1.),flash*.28);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(150,28,18),material);
  mesh.frustumCulled=false;mesh.renderOrder=-1000;mesh.raycast=()=>{};
  const lightningMaterial=new THREE.LineBasicMaterial({color:0xc8e5ff,transparent:true,blending:THREE.AdditiveBlending,opacity:0,depthWrite:false,toneMapped:false});
  const bolt=new THREE.LineSegments(new THREE.BufferGeometry(),lightningMaterial);bolt.visible=false;bolt.frustumCulled=false;bolt.renderOrder=9;bolt.raycast=()=>{};
  const dayTop=new THREE.Color(0x3979c6),nightTop=new THREE.Color(0x050d25),dayHorizon=new THREE.Color(0xc2e0ef),nightHorizon=new THREE.Color(0x172640),duskHorizon=new THREE.Color(0xe28b58),grey=new THREE.Color(0x50627a);
  return {mesh,bolt,uniforms,material,lightningMaterial,
    set(light,weather,time,flash,camera,visible,direction=light.direction){
      mesh.visible=visible;if(camera)mesh.position.copy(camera.position);
      uniforms.sunDir.value.set(...direction);uniforms.day.value=light.daylight;uniforms.twilight.value=light.twilight;uniforms.cloud.value=weather.cloud;
      uniforms.wind.value=weather.wind;uniforms.time.value=time;uniforms.flash.value=flash;
      uniforms.zenith.value.copy(nightTop).lerp(dayTop,light.daylight).lerp(grey,weather.cloud*.44);
      uniforms.horizon.value.copy(nightHorizon).lerp(dayHorizon,light.daylight).lerp(duskHorizon,light.twilight*.78).lerp(grey,weather.cloud*.45);
    },
    strike(x,z,y=0,seed=0){
      const rnd=(()=>{let v=(seed|0)||1234567;return()=>{v=(Math.imul(v,1664525)+1013904223)|0;return(v>>>0)/4294967296;};})();
      const pts=[],root=[x+(rnd()-.5)*6,y+24,z+(rnd()-.5)*6];let a=root;
      const segment=(p,q)=>pts.push(...p,...q);
      for(let i=1;i<=9;i++){const t=i/9,b=[root[0]+(x-root[0])*t+(i===9?0:(rnd()-.5)*3),y+24*(1-t),root[2]+(z-root[2])*t+(i===9?0:(rnd()-.5)*3)];segment(a,b);if(i===3||i===5){let c=b;for(let j=0;j<3;j++){const d=[c[0]+(rnd()-.5)*3,c[1]-1.8-rnd()*2,c[2]+(rnd()-.5)*3];segment(c,d);c=d;}}a=b;}
      bolt.geometry.dispose();bolt.geometry=new THREE.BufferGeometry();bolt.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));bolt.visible=true;
    },
    fade(f,visible){bolt.visible=visible&&f>.04;lightningMaterial.opacity=Math.min(1,f*1.35);}
  };
}
