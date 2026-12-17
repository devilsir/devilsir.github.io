// Texturas repetíveis do campo. Os mesmos mapas atendem todas as parcelas e zonas rurais.
import * as THREE from '../../vendor/three.module.js';

const mapas = new Map();
const TAM = 256, TAU = 2 * Math.PI;
const mistura = (a,b,t) => a + (b-a)*t;
function hash(x,y,s) {
  let n = Math.imul(x+3871,2246822519)^Math.imul(y+523,3266489917)^Math.imul(s,2654435761);
  n = Math.imul(n^(n>>>15),2246822519);
  return ((n^(n>>>13))>>>0)/4294967295;
}
function ruido(u,v,nx,ny,s) {
  const x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y);
  const f=x-i,g=y-j, a=f*f*(3-2*f),b=g*g*(3-2*g);
  const h=(dx,dy)=>hash((i+dx)%nx,(j+dy)%ny,s);
  return mistura(mistura(h(0,0),h(1,0),a),mistura(h(0,1),h(1,1),a),b)-.5;
}
const CORES = { soloCampo:[225,218,205], gramaCampo:[104,135,73], saibroCampo:[191,165,129], madeiraCerca:[178,157,130], madeiraPoste:[174,149,118], madeiraTopoRural:[188,157,119], copaCampo:[224,230,210] };
export function texturaCampo(id) {
  if (!Object.hasOwn(CORES,id) || typeof document==='undefined') return null;
  if (mapas.has(id)) return mapas.get(id);
  const c=document.createElement('canvas');
  c.width=c.height=TAM;
  const ctx=c.getContext('2d');
  if (!ctx) return null;
  const plano=ctx.createImageData(TAM,TAM);
  const base=CORES[id], grama=id==='gramaCampo', terra=id==='soloCampo', madeira=id.startsWith('madeira'), poste=id==='madeiraPoste', topo=id==='madeiraTopoRural';
  for(let y=0;y<TAM;y++) for(let x=0;x<TAM;x++) {
    const u=x/TAM,v=y/TAM, i=(x+y*TAM)*4;
    const grosso=ruido(u,v,5,5,11), medio=ruido(u,v,19,17,12), fino=ruido(u,v,64,68,13);
    let d=grosso*(grama?17:27)+medio*(grama?28:36)+fino*(grama?34:28)+(hash(x,y,14)-.5)*17;
    if (topo) {
      const rx=u-.47, ry=(v-.49)*1.12, r=Math.hypot(rx,ry), a=Math.atan2(ry,rx);
      const onda=TAU*(r*15+.19*Math.sin(3*a)+ruido(u,v,7,9,52)*.37);
      d=7*Math.sin(onda)-20*Math.pow(.5+.5*Math.cos(onda),12)+10*medio+14*fino;
      if (r<.045) d-=10*(1-r/.045);
    } else if (madeira) {
      const a=poste?v:u, b=poste?u:v;
      const fibra=Math.sin(TAU*(b*31+.28*Math.sin(a*TAU)+ruido(a,b,3,8,29)*1.25));
      const longa=ruido(a,b,3,57,61), fibraFina=ruido(a,b,5,112,65);
      d=9*fibra+35*ruido(a,b,4,36,26)+longa*21+fibraFina*21+medio*10+fino*7;
      const fenda=Math.max(0,Math.sin(TAU*(b*12+.12*Math.cos(a*TAU)))-.91);
      d-=fenda*116;
    } else if(terra) {
      const miolo=ruido(u,v,32,36,17);
      d += miolo*22 - 38*Math.max(0,Math.abs(miolo)-.31);
    }
    plano.data[i]=base[0]+d+grosso*(grama?4:5);
    plano.data[i+1]=base[1]+d*(grama?.91:.95);
    plano.data[i+2]=base[2]+d*(grama?.68:.86);
    plano.data[i+3]=255;
  }
  ctx.putImageData(plano,0,0);
  const contorno = (x,y,r,desenhar) => {
    for (const dx of (x<r?[0,TAM]:x>TAM-r?[0,-TAM]:[0]))
      for (const dy of (y<r?[0,TAM]:y>TAM-r?[0,-TAM]:[0])) desenhar(x+dx,y+dy);
  };
  if (grama) {
    // Blades form tussocks, with a contact shadow and both young and dry tips.
    const tufos=['#4b663588','#73944d91','#98a85b89','#bec37987','#b9a77591'];
    for(let i=0;i<570;i++){
      const x=hash(i,1,45)*TAM,y=hash(i,2,45)*TAM,r=1+hash(i,3,45)*2;
      contorno(x,y,9,(px,py)=>{
        ctx.fillStyle='#34492733';ctx.beginPath();ctx.ellipse(px,py,r,.51*r,.2,0,TAU);ctx.fill();
        for(let b=0;b<4;b++){
          const v=(hash(i,b+4,45)-.5)*r*2.6,h=1.2+hash(i,b+9,45)*r*2;
          ctx.strokeStyle=tufos[(i+b)%tufos.length];ctx.lineWidth=.57;
          ctx.beginPath();ctx.moveTo(px+v*.24,py);ctx.quadraticCurveTo(px+v*.55,py-h*.70,px+v,py-h);ctx.stroke();
        }
      });
    }
    const tons=['#c7c37f45','#527d3f6e','#b7ba6741','#4058305b','#e5c67b4a'];
    for (let i=0;i<1900;i++) {
      const x=hash(i,1,34)*TAM,y=hash(i,2,34)*TAM,h=1.3+hash(i,3,34)*4.3;
      const incl=(hash(i,5,34)-.52)*h*1.7;
      ctx.strokeStyle=tons[i%tons.length]; ctx.lineWidth=i%6===0?1.35:.68;
      contorno(x,y,8,(px,py)=>{
        ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+incl*.2,py-h*.63,px+incl,py-h);ctx.stroke();
      });
    }
  } else if (id==='copaCampo') {
    const cores=['#c3ce9a60','#6b804650','#ecedbd73','#99b16d66','#e5ebb6a0'];
    for (let i=0;i<1050;i++) {
      const x=hash(i,1,41)*TAM,y=hash(i,2,41)*TAM,r=1.1+hash(i,3,41)*2.8;
      contorno(x,y,6,(px,py)=>{
        ctx.fillStyle=cores[i%cores.length];ctx.beginPath();ctx.ellipse(px,py,r,r*.55,i*1.76,0,TAU);ctx.fill();
      });
    }
  } else if (topo) {
    for(let i=0;i<9;i++){
      const a=hash(i,3,45)*TAU, r=9+hash(i,5,41)*32;
      const x=124+Math.cos(a)*r,y=127+Math.sin(a)*r, d=5+hash(i,9,45)*22;
      ctx.strokeStyle='#63463288';ctx.lineWidth=.8;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+.07)*d,y+Math.sin(a+.07)*d);ctx.stroke();
    }
  } else if (madeira) {
    for(let i=0;i<4;i++){
      const x=hash(i,1,7)*TAM,y=hash(i,2,7)*TAM,r=4+hash(i,3,7)*7;
      contorno(x,y,r*2,(px,py)=>{
        for(let k=0;k<3;k++){
          ctx.beginPath();ctx.ellipse(px,py,r*(1+k*.24),r*(.33+k*.12),poste?Math.PI/2:.06,0,TAU);
          ctx.strokeStyle=k===0?'#34271999':'#5f442559';ctx.lineWidth=k===0?1.3:.7;ctx.stroke();
        }
      });
    }
  } else {
    const tons=terra?['#b8986f55','#f4deab77','#654d3c55','#e7cf9b6f']:['#ebd8b38b','#5f4b3944','#a48e7266','#e7d6b188'];
    if(terra){
      for(let i=0;i<270;i++){
        const x=hash(i,1,71)*TAM,y=hash(i,2,71)*TAM,r=1+hash(i,3,71)*3.7,a=hash(i,4,71)*TAU;
        contorno(x,y,9,(px,py)=>{
          ctx.beginPath();
          for(let k=0;k<=6;k++){
            const t=a+k*TAU/6, aR=r*(.63+.37*hash(i,k,76));
            const vx=px+Math.cos(t)*aR, vy=py+Math.sin(t)*aR*.59;
            if(k===0)ctx.moveTo(vx,vy);else ctx.lineTo(vx,vy);
          }
          ctx.closePath();
          const top=ctx.createLinearGradient(px,py-r*.62,px,py+r*.62);
          top.addColorStop(0,'#fff0bf46');top.addColorStop(.53,'#93775235');top.addColorStop(1,'#49322870');
          ctx.fillStyle=top;ctx.fill();
        });
      }
      for(let i=0;i<43;i++){
        const x=hash(i,1,81)*TAM,y=hash(i,2,81)*TAM,dx=(hash(i,3,81)-.5)*9,dy=(hash(i,4,81)-.5)*8;
        contorno(x,y,10,(px,py)=>{
          ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+dx*.28,py+dy*.64);ctx.lineTo(px+dx,py+dy);
          ctx.strokeStyle=i%3===0?'#6d573657':'#b9956059';ctx.lineWidth=i%3===0?.73:1;ctx.stroke();
        });
      }
    }
    for(let i=0;i<590;i++) {
      const x=hash(i,1,31)*TAM,y=hash(i,2,31)*TAM,r=.45+Math.pow(hash(i,3,31),2)*2.5;
      contorno(x,y,5,(px,py)=>{
        ctx.fillStyle='#31281a40';ctx.beginPath();ctx.ellipse(px+.45,py+.48,r,r*.56,i*.57,0,TAU);ctx.fill();
        ctx.fillStyle=tons[i%4];ctx.beginPath();ctx.ellipse(px,py,r,r*.47,i*.57,0,TAU);ctx.fill();
      });
    }
  }
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=4;
  mapas.set(id,t);
  return t;
}

// Broad, continuous variation breaks the repeated squares on large terrain slabs.
// Distorts the map phase on a broad scale without an extra texture read.
export function variarMapaCampo(mat, id) {
  if(!mat.map || !['soloCampo','gramaCampo','saibroCampo'].includes(id)) return mat;
  const grama=id==='gramaCampo';
  mat.customProgramCacheKey=()=> 'campo-macro-v1-'+id;
  mat.onBeforeCompile=(shader)=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        vec2 qCampo = vMapUv;
        float tCampo = sin(dot(qCampo,vec2(.79,.51))) * sin(dot(qCampo,vec2(.38,-1.11)));
        float mCampo = .5 + .5 * sin(dot(qCampo,vec2(.24,.17)) + tCampo * 1.23);
        qCampo += vec2(.19*tCampo,.23*(mCampo-.5));
        vec4 mapaCampo = texture2D(map,qCampo);
        vec3 tomCampo = mix(vec3(${grama?".69,.79,.70":".78,.73,.67"}),vec3(1.04,1.04,.98),mCampo);
        diffuseColor *= vec4(mapaCampo.rgb * tomCampo,mapaCampo.a);
      #endif
    `);
  };
  return mat;
}
