import * as THREE from '../../vendor/three.module.js';
import { climaDoDia } from '../sim/clima_cultivo.js';

const MAX_GOTAS=440;
const corCeuMolhado=new THREE.Color(0x636f87);
const corNuvemMolhada=new THREE.Color(0x6b778c);

export function montarClimaCultivo3D(campus,paisagem,{s,coberto=()=>false}={}) {
  const geo=new THREE.BufferGeometry();
  const posicao=new Float32Array(MAX_GOTAS*6), extremidade=new Float32Array(MAX_GOTAS*2);
  let chave=12531;
  const aleatorio=()=>((chave=Math.imul(chave,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<MAX_GOTAS;i++) {
    const x=aleatorio()*26,y=aleatorio(),z=aleatorio()*26;
    posicao.set([x,y,z,x,y,z],i*6);
    extremidade[2*i+1]=1;
  }
  geo.setAttribute('position',new THREE.BufferAttribute(posicao,3));
  geo.setAttribute('extremidade',new THREE.BufferAttribute(extremidade,1));
  const u={tempo:{value:0},forca:{value:0},vento:{value:0}};
  const mat=new THREE.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader: [
      'attribute float extremidade;',
      'uniform float tempo,forca,vento;',
      'varying float vOpacidade;',
      'void main(){',
      '  float vel=5.5+2.8*position.y+3.5*forca;',
      '  float queda=fract(position.y-tempo*vel/8.2);',
      '  vec2 deriva=vec2(vento*.034,vento*.012);',
      '  vec2 p=mod(position.xz+deriva*tempo-cameraPosition.xz+13.,26.)-13.;',
      '  float borda=1.-smoothstep(8.,12.5,length(p));',
      '  vOpacidade=borda * smoothstep(.0,.045,queda) * (1.-smoothstep(.86,1.,queda));',
      '  vOpacidade*=(.16+.64*forca)*(1.-extremidade*.62);',
      '  vec3 ponto=vec3(p.x+cameraPosition.x,max(.04,queda*8.2-extremidade*(.12+.23*forca)),p.y+cameraPosition.z);',
      '  ponto.xz+=deriva*extremidade*.044;',
      '  gl_Position=projectionMatrix*viewMatrix*vec4(ponto,1.);',
      '}',
    ].join('\n'),
    fragmentShader: [
      'varying float vOpacidade;',
      'void main(){',
      '  if(vOpacidade<.012) discard;',
      '  gl_FragColor=vec4(.71,.83,1.,vOpacidade);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  });
  const chuva=new THREE.LineSegments(geo,mat);
  chuva.name='Chuva da campanha';
  chuva.frustumCulled=false;
  chuva.visible=false;
  chuva.raycast=()=>{};
  chuva.userData.ignorarRaio=true;
  campus.add(chuva);
  const domo=paisagem.children.find(o=>o.geometry?.type==='SphereGeometry'&&o.material?.side===THREE.BackSide);
  const nuvens=paisagem.getObjectByName('Nuvens 3D');
  const sol=paisagem.children.find(o=>o.isGroup&&o.children.some(m=>m.geometry?.parameters?.radius===4.4));
  let dia,seed,hoje,alcanceAnterior=-1;
  const clima=()=>{
    if(dia!==s.dia||seed!==s.nome) {
      dia=s.dia;seed=s.nome;
      hoje=climaDoDia(dia,seed);
      u.forca.value=hoje.intensidade;
      u.vento.value=hoje.ventoKmh;

    }
    return hoje;
  };
  function sombrear(luzes) {
    // Aplicado diretamente depois de atualizarCeu, que sempre restaura as cores/níveis-base.
    const f=clima().intensidade;
    if(!f)return;
    domo?.material.color.lerp(corCeuMolhado,.88*f);
    if(nuvens) {
      nuvens.material.color.lerp(corNuvemMolhada,.72*f);
      nuvens.material.emissiveIntensity*=1-.61*f;
    }
    if(sol&&f>.51)sol.visible=false;
    const astro=luzes?.getObjectByName('Sol da vinícola');
    const ambiente=luzes?.getObjectByName('Luz ambiente da vinícola');
    if(astro)astro.intensity*=1-.79*f;
    if(ambiente)ambiente.intensity*=1-.18*f;
  }
  return { chuva, sombrear, tick(anim) {
    chuva.visible=!!clima().chuvaMm&&campus.visible&&!coberto(anim.camera.position);
    if(chuva.visible){
      u.tempo.value=anim.t;
      const nivel=anim.efeitos==='baixo'?.42:1;
      const qtd=2*Math.round(MAX_GOTAS*nivel*(.40+.60*hoje.intensidade));
      if(qtd!==alcanceAnterior){geo.setDrawRange(0,qtd);alcanceAnterior=qtd;}
    }
  },dispose() {
    chuva.removeFromParent();
    geo.dispose();
    mat.dispose();
  }};
}
