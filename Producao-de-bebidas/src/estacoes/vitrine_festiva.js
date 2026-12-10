
import * as T from '../../vendor/three.module.js';
import { grupo, aoAtualizar } from '../render/kit.js';

const Y=new T.Vector3(0,1,0);
const TAU=Math.PI*2;

export function montarVitrineFestiva(id, estado) {
  const g=grupo('Cenário festivo • '+id);
  const mats=new Map(), anim=[];
  function material(c,brilho=0) {
    const k=c+':'+brilho;
    if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.72,emissive:c,emissiveIntensity:brilho}));
    return mats.get(k);
  }
  const box=new T.BoxGeometry(1,1,1), ball=new T.SphereGeometry(1,13,9), circ=new T.CylinderGeometry(1,1,1,18);
  function mesh(p,n,geo,c,x,y,z,w=1,h=1,d=1,luz=0) {
    const o=new T.Mesh(geo,material(c,luz));o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;p.add(o);return o;
  }
  const b=(p,n,c,x,y,z,w,h,d)=>mesh(p,n,box,c,x,y,z,w,h,d);
  const e=(p,n,c,x,y,z,w,h,d,l=0)=>mesh(p,n,ball,c,x,y,z,w,h,d,l);
  const c=(p,n,cor,x,y,z,r,h,luz=0)=>mesh(p,n,circ,cor,x,y,z,r,h,r,luz);
  function sub(p,n,x,y,z){const o=grupo(n);o.position.set(x,y,z);p.add(o);return o;}
  function haste(p,n,cor,a,bb,r) {
    const A=new T.Vector3(...a),B=new T.Vector3(...bb),v=B.clone().sub(A),q=A.clone().lerp(B,.5);
    const o=c(p,n,cor,q.x,q.y,q.z,r,v.length());o.quaternion.setFromUnitVectors(Y,v.normalize());return o;
  }
  function forma(p,n,pontos,cor,x,y,z,esp=.018,furos=[]) {
    const make=ps=>ps.map(a=>new T.Vector2(...a));
    const s=new T.Shape(make(pontos));for(const f of furos)s.holes.push(new T.Path(make(f)));
    return mesh(p,n,new T.ExtrudeGeometry(s,{depth:esp,bevelEnabled:false}),cor,x,y,z);
  }
  function cordao(p,n,cor,pontos,r) {
    const curva=new T.CatmullRomCurve3(pontos.map(a=>new T.Vector3(...a)));
    mesh(p,n,new T.TubeGeometry(curva,22,r,5,false),cor,0,0,0);return curva;
  }
  function base(cor,faixa) {
    c(g,'Borda do diorama',faixa,0,.05,0,2.36,.10).scale.z=2.02;
    c(g,'Superfície cenográfica',cor,0,.109,0,2.30,.026).scale.z=1.97;
  }
  function placaTexto(p,titulo,subtitulo,x,y,z,r=.64) {
    b(p,'Placa de madeira',0x43322e,x,y,z,r,.35,.08);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=272;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#251e24';ctx.fillRect(0,0,512,272);
    ctx.lineWidth=6;ctx.strokeStyle='#e6b977';ctx.strokeRect(14,14,484,244);
    ctx.font='bold 55px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff5dd';ctx.fillText(titulo,256,123,448);
    ctx.font='bold 27px Arial';ctx.fillStyle='#eed2a2';ctx.fillText(subtitulo,256,185,428);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(r-.025,.325),new T.MeshBasicMaterial({map:tex}));
    m.position.set(x,y,z+.041);p.add(m);
  }
  function bandeiras(p,y,z,cores,span=3.1){
    const cv=cordao(p,'Cordão de bandeirolas',0x805b43,[[-span/2,y,z],[-span/4,y-.18,z+.01],[0,y-.26,z+.02],[span/4,y-.18,z+.01],[span/2,y,z]],.012);
    for(let i=0;i<14;i++){
      const q=cv.getPoint((i+.5)/14);
      const f=forma(p,'Bandeirola',[[0,0],[.13,0],[.115,-.19],[.065,-.13],[.014,-.19]],cores[i%cores.length],q.x-.065,q.y,q.z-.006,.01);
      anim.push(t=>{f.rotation.x=.12*Math.sin(2.2*t+i*.58);});
    }
  }
  function pontosLuz(p,n,cor,lista,r=.022) {
    const itens=lista.map(([x,y,z])=>e(p,n,cor,x,y,z,r,r,r,.86));
    anim.push(t=>{for(let i=0;i<itens.length;i++)itens[i].scale.setScalar(r*(.88+.12*Math.sin(2.2*t+i*.7)));});
  }
  function halloween(){
    base(0x66546c,0x322736);
    // Portal arqueado, pedestais e módulo de vitrines.
    const arco=cordao(g,'Arco do pátio assombrado',0x423443,[[-1.42,.16,-.70],[-1.20,1.42,-.70],[-.63,1.96,-.71],[0,2.11,-.72],[.63,1.96,-.71],[1.20,1.42,-.70],[1.42,.16,-.70]],.115);
    for(const x of [-1.42,1.42]){
      b(g,'Base de pedra do portal',0x554754,x,.235,-.70,.37,.21,.34);
      b(g,'Capitel escuro',0x4c3a46,x*.83,1.39,-.70,.28,.10,.27);
    }
    pontosLuz(g,'Fio de luz violeta',0xf28af2,Array.from({length:17},(_,i)=>arco.getPoint((i+2)/20).add(new T.Vector3(0,0,.12)).toArray()));
    placaTexto(g,'HALLOWEEN','PÁTIO DAS ABÓBORAS',0,1.55,-.65,1.22);
    const pumpkin=(x,z,r,rot)=>{
      const p=sub(g,'Abóbora esculpida',x,.125,z);
      const o=e(p,'Casca da abóbora',0xf97f27,0,r*.79,0,r,r*.79,r);
      for(let i=0;i<10;i++){
        const a=i*TAU/10;
        e(p,'Gomo baixo da abóbora',i%2?0xe8721f:0xfa8a26,Math.sin(a)*r*.72,r*.79,Math.cos(a)*r*.72,r*.32,r*.71,r*.32);
      }
      const stem=c(p,'Cabinho verde da abóbora',0x53714a,0,r*1.68,0,r*.14,r*.25);stem.rotation.z=.24;
      const visor=sub(p,'Rosto iluminado',0,r*.76,r*.94);visor.scale.setScalar(r);
      for(const q of [-.35,.35]) {
        forma(visor,'Olho recortado',[[q-.19,.04],[q+.19,.04],[q,.43]],0x351b24,0,0,.065,.012);
        forma(visor,'Brilho no olho',[[q-.12,.08],[q+.12,.08],[q,.30]],0xffb637,0,0,.078,.008);
      }
      forma(visor,'Boca recortada',[[-.42,-.14],[-.18,-.22],[-.03,-.15],[.11,-.23],[.42,-.14],[.29,-.37],[0,-.45],[-.29,-.37]],0x502335,0,0,.06,.015);
      visor.children.filter(o=>o.name==='Brilho no olho').forEach(o=>{o.material=material(0xffb637,1.0);});
      p.rotation.y=rot;
      anim.push(t=>{material(0xffb637,1).emissiveIntensity=.68+.29*Math.sin(t*3.1)+.13*Math.sin(t*8.9);});
    };
    pumpkin(-1.49,.48,.31,.25);pumpkin(-.91,.74,.20,-.12);
    pumpkin(1.29,.37,.37,-.18);pumpkin(1.73,.64,.22,-.35);
    const bat=[[-.31,.055],[-.21,-.01],[-.12,.01],[-.066,-.08],[0,-.028],[.066,-.08],[.12,.01],[.21,-.01],[.31,.055],[.14,.055],[.05,.072],[.03,.027],[-.03,.027],[-.05,.072],[-.14,.055]];
    for(const [i,x] of [-.79,.75].entries()){
      const morcego=forma(g,'Morcego pendurado no arco',bat,0x32223a,x,1.58+i*.14,-.46,.015);
      haste(g,'Suporte para morcego',0x484052,[x,1.87+i*.14,-.64],[x,1.61+i*.14,-.46],.006);
      anim.push(t=>{morcego.rotation.y=.15*Math.sin(t*1.5+i);});
    }
    for(let i=0;i<6;i++){const o=b(g,'Pedra do caminho',0x8a7789,(i%2-.5)*.38,.141,1.39-i*.32,.35,.037,.237);o.rotation.y=.14*Math.sin(i*2);}
  }
  function pascoa(){
    base(0x83a169,0x627e52);
    for(const x of [-1.35,1.35]){
      b(g,'Poste da feira de Páscoa',0xe3c9ad,x,1.05,-.81,.093,1.85,.093);
      b(g,'Base do poste',0x9d8773,x,.20,-.81,.25,.15,.25);
    }
    bandeiras(g,1.92,-.80,[0xf5cb68,0xe89ab2,0x86bfb7,0xc4a4df],2.7);
    placaTexto(g,'PÁSCOA','JARDIM DA COLHEITA',0,1.22,-.79,1.15);
    const cesta=sub(g,'Cesta trançada grande',-.67,.126,.19);
    const perf=[[0,0],[.42,0],[.45,.04],[.57,.37],[.57,.42],[.525,.42],[.51,.33],[.407,.055],[0,.055]].map(a=>new T.Vector2(...a));
    mesh(cesta,'Cesto oco',new T.LatheGeometry(perf,30),0xba8955,0,0,0);
    for(let j=0;j<7;j++){
      const a=mesh(cesta,'Faixa de trama da cesta',new T.TorusGeometry(.44+j*.018,.009,6,28),j%2?0xe3ae70:0x8e613d,0,.071+j*.047,0);a.rotation.x=Math.PI/2;
    }
    mesh(cesta,'Alça arqueada de vime',new T.TorusGeometry(.535,.03,8,28,Math.PI),0xc49562,0,.37,0);
    const cores=[0xe89db2,0xf5d478,0x98b5ea,0xa4c9a1,0xcbabdc];
    function ovo(x,y,z,r,i){
      const item=sub(g,'Ovo decorado '+(i+1),x,y,z);
      e(item,'Casca pintada',cores[i%cores.length],0,0,0,r*.76,r,r*.76);
      for(const r2 of [-.27,.22]){
        const a=mesh(item,'Faixa do ovo',new T.TorusGeometry(r*.76*Math.sqrt(1-r2*r2),r*.033,5,19),0xfff0db,0,r*r2,0);a.rotation.x=Math.PI/2;
      }
      item.rotation.z=.36*Math.sin(i*3.7);
    }
    [[-.66,.51,.13,.16],[-.93,.46,.21,.148],[-.43,.48,.13,.155],[-.72,.47,.45,.14],[-1.39,.254,.78,.135],[1.14,.243,1.07,.122],[.36,.221,1.10,.10],[1.61,.23,.50,.11]].forEach((o,i)=>ovo(...o,i));
    const co=sub(g,'Coelho de madeira pintada',.95,.125,.27);
    e(co,'Corpo do coelho',0xe2d5c6,0,.27,0,.26,.29,.20);
    e(co,'Cabeça do coelho',0xf0e4d5,0,.59,.042,.192,.172,.155);
    for(const s of [-1,1]){
      const o=e(co,'Orelha',0xeadcca,s*.102,.847,.015,.060,.192,.047);o.rotation.z=s*-.18;
      const inner=e(co,'Interior rosa da orelha',0xd99cab,s*.103,.851,.056,.033,.132,.017);inner.rotation.z=s*-.18;
      e(co,'Pata dianteira',0xe8dbcc,s*.133,.14,.117,.087,.116,.079);
      e(co,'Olho',0x51443d,s*.064,.623,.178,.017,.023,.011);
    }
    e(co,'Nariz',0xbb7c87,0,.57,.191,.025,.017,.010);
    for(const [i,x] of [-1.7,-1.3,-.22,.17,1.28,1.56].entries()){
      const flor=sub(g,'Flor do jardim',x,.122,-.35+.2*Math.sin(i));
      const h=.20+i%3*.07;haste(flor,'Haste da flor',0x4d754b,[0,0,0],[0,h,0],.011);
      for(let k=0;k<5;k++){const a=k*TAU/5;e(flor,'Pétala',cores[i%5],Math.sin(a)*.038,h,Math.cos(a)*.038,.034,.016,.029);}
      e(flor,'Miolo da flor',0xf7ba49,0,h+.006,0,.027,.022,.027);
      anim.push(t=>{flor.rotation.z=.075*Math.sin(t*2+i);});
    }
  }
  function carnaval(){
    base(0x645159,0x472c44);
    b(g,'Tablado do bloco',0x854b51,0,.27,-.40,3.10,.29,1.34);
    b(g,'Arremate do tablado',0xf2b352,0,.418,-.40,3.12,.043,1.36);
    const pal=[0xe7b13c,0xe36485,0x52c2a2,0x7365c2];
    for(let i=0;i<17;i++) b(g,'Franja do palanque',pal[i%4],-1.44+i*.18,.264,.278,.147,.154,.035);
    for(const x of [-1.50,1.50]){
      b(g,'Pilar do bloco',0xa87252,x,1.19,-.96,.077,1.48,.077);
      e(g,'Ponteira dourada do pilar',0xf4c45c,x,1.95,-.96,.064,.071,.064);
    }
    bandeiras(g,1.95,-.96,pal,3);
    const mask=sub(g,'Máscara do bloco',0,1.12,-.62);
    const outline=[[-.63,.08],[-.47,.29],[-.19,.15],[0,.03],[.19,.15],[.47,.29],[.63,.08],[.47,-.22],[.20,-.24],[0,-.12],[-.20,-.24],[-.47,-.22]];
    const eyes=[-.29,.29].map(x=>[[x-.135,.016],[x,.11],[x+.135,.016],[x+.055,-.046],[x-.057,-.053]]);
    forma(mask,'Máscara dourada com recortes vazados',outline,0xffbe53,0,0,0,.068,eyes);
    haste(g,'Suporte traseiro da máscara',0x704854,[0,.44,-.61],[0,1.04,-.61],.038);
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const pena=e(mask,'Pluma colorida da máscara',pal[i],side*(.44+i*.088),.24+i*.095,-.035,.075,.26,.049);
      pena.rotation.z=-side*(.50-i*.135);
    }
    for(const [i,x] of [-1.11,.98,1.27].entries()){
      const r=i===2?.14:.20,h=i===0?.48:.35,z=i===0?.70:.65+i*.08;
      c(g,'Tambor de samba',pal[i],x,.127+h/2,z,r,h);
      for(const y of [.145,.108+h])c(g,'Aro de couro do tambor',0xf3ddd0,x,y,z,r*1.06,.028);
      for(let j=0;j<7;j++){const a=TAU*j/7;
        haste(g,'Tirante do tambor',0xf9d081,[x+Math.cos(a)*r,.16,z+Math.sin(a)*r],[x+Math.cos(a+.35)*r,.112+h,z+Math.sin(a+.35)*r],.008);
      }
    }
    const papel=new T.InstancedMesh(new T.PlaneGeometry(.035,.064),new T.MeshBasicMaterial({side:T.DoubleSide}),37);papel.name='Confetes do bloco';g.add(papel);
    papel.frustumCulled=false;const o=new T.Object3D(),cor=new T.Color();
    for(let i=0;i<papel.count;i++)papel.setColorAt(i,cor.setHex(pal[i%4]));
    papel.instanceMatrix.setUsage(T.DynamicDrawUsage);
    anim.push((t,leve)=>{papel.visible=!leve;if(leve)return;for(let i=0;i<papel.count;i++){
      const fase=((i*.317+t*.35)%1);o.position.set(Math.sin(i*6.7)*1.69+Math.sin(t*2+i)*.09,1.94-1.70*fase,Math.cos(i*4.2)*.65+.29);
      o.rotation.set(i+t*1.74,i*.51+t,t*2.2+i);o.updateMatrix();papel.setMatrixAt(i,o.matrix);
    }papel.instanceMatrix.needsUpdate=true;});
  }
  function anoNovo(){
    base(0x334553,0x203546);
    b(g,'Estrado do brinde',0x445569,0,.222,-.46,2.7,.195,1.12);
    b(g,'Contorno dourado do estrado',0xd7a952,0,.317,-.46,2.75,.034,1.16);
    for(const x of [-1.16,1.16]){
      b(g,'Pilar do mirante',0x657988,x,.98,-.88,.13,1.30,.13);
      c(g,'Lanterna do mirante',0xf7d388,x,1.67,-.88,.074,.16,.84);
      c(g,'Tampa de lanterna',0x4d5863,x,1.77,-.88,.094,.046);
    }
    placaTexto(g,'NOVA SAFRA','BRINDE À VIRADA',0,1.22,-.85,1.23);
    const cv=cordao(g,'Guirlanda dourada',0xb39462,[[-1.16,1.63,-.78],[-.55,1.51,-.78],[0,1.49,-.78],[.55,1.51,-.78],[1.16,1.63,-.78]],.012);
    pontosLuz(g,'Luzes de Ano Novo',0xffd981,Array.from({length:15},(_,i)=>cv.getPoint(i/14).toArray()),.023);
    for(const x of [-.47,.47])b(g,'Base de mesa do brinde',0x77594f,x,.519,.50,.13,.79,.48);
    b(g,'Tampo de mesa do brinde',0xa78265,0,.94,.50,1.47,.08,.70);
    const glass=new T.LatheGeometry([[0,0],[.093,0],[.095,.015],[.018,.023],[.014,.161],[.066,.176],[.091,.24],[.081,.31],[.076,.31],[.085,.24],[.058,.183],[0,.177]].map(a=>new T.Vector2(...a)),24);
    const matGlass=new T.MeshStandardMaterial({color:0xf1f8fa,roughness:.18,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
    for(let i=0;i<4;i++){
      const x=-.49+i*.33,q=new T.Mesh(glass,matGlass);q.name='Taça de espumante';q.position.set(x,.98,.58+i%2*.057);g.add(q);
      c(g,'Espumante dourado na taça',0xcaa056,x,1.21,.58+i%2*.057,.065,.047);
    }
    const garrafa=new T.LatheGeometry([[0,0],[.09,0],[.105,.021],[.103,.214],[.087,.253],[.047,.301],[.038,.382],[.04,.397],[0,.397]].map(a=>new T.Vector2(...a)),24);
    mesh(g,'Garrafa verde do brinde',garrafa,0x446447,0,.98,.313);
    c(g,'Lacre dourado',0xe8cb84,0,1.34,.313,.043,.072);
    const pts=new Float32Array(3*50);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage));
    const fogos=new T.Points(geo,new T.PointsMaterial({color:0xffd177,size:.048,transparent:true,opacity:.93,depthWrite:false,toneMapped:false}));
    fogos.name='Fogos cenográficos de Ano Novo';fogos.frustumCulled=false;g.add(fogos);
    anim.push((t,leve)=>{
      fogos.visible=!leve;if(leve)return;
      for(let i=0;i<50;i++){
        const lado=i<25?-1:1,p=i%25,a=p*TAU/25;
        const u=(t*.32+(lado>0?.53:0))%1;
        const r=(.10+.50*u)*(p%2?.64:1);
        pts[i*3]=lado*1.01+Math.cos(a)*r;
        pts[i*3+1]=2.02+Math.sin(a)*r-.22*u*u;
        pts[i*3+2]=-.72+.14*Math.sin(a*3)*r;
      }
      geo.attributes.position.needsUpdate=true;
    });
  }

  ({halloween,pascoa,carnaval,'ano-novo':anoNovo})[id]?.();
  let quadro=-1;
  function atualizar(a={}){
    const t=estado.animar===false?.73:a.t??0,leve=a.efeitos==='baixo';
    const n=Math.floor(t*(leve?12:24))*2+Number(leve);
    if(n===quadro)return;quadro=n;
    for(const fn of anim)fn(t,leve);
  }
  aoAtualizar(g,atualizar);
  atualizar({t:.15});
  return g;
}

