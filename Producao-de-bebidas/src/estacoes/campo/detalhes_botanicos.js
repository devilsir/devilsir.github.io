import * as THREE from '../../../vendor/three.module.js';

// UV da própria lâmina: encaixa nervura e gradiente na malha sem peças extras.
export function folhaComUV(g, palmada=false) {
  const pos=g.getAttribute('position');
  g.computeBoundingBox();
  const b=g.boundingBox, u=new Float32Array(pos.count*2);
  const w=Math.max(-b.min.x,b.max.x)*2 || 1;
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), z=pos.getZ(i);
    u[i*2]=.5+x/w;
    u[i*2+1]=palmada ? .342+z/(b.max.z||1)*.61 : (z-b.min.z)/(b.max.z-b.min.z||1);
  }
  g.setAttribute('uv',new THREE.BufferAttribute(u,2));
  return g;
}

export function troncoAfila(curva, passos, raio, lados, final=.63) {
  const g=new THREE.TubeGeometry(curva,passos,raio,lados,false);
  const p=g.getAttribute('position'), centro=new THREE.Vector3();
  for(let i=0;i<=passos;i++){
    const t=i/passos;
    curva.getPointAt(t,centro);
    for(let j=0;j<=lados;j++){
      const k=i*(lados+1)+j;
      const a=Math.PI*2*j/lados;
      const base=Math.pow(1-t,6);
      const fator=1-(1-final)*t+base*(.22+.19*Math.pow(.5+.5*Math.cos(a*3+t*2),3))
        +.045*Math.cos(a*4+t*3)+.027*Math.sin(a*2-t*4);
      p.setXYZ(k,centro.x+(p.getX(k)-centro.x)*fator,centro.y+(p.getY(k)-centro.y)*fator,centro.z+(p.getZ(k)-centro.z)*fator);
    }
  }
  g.computeVertexNormals();
  return g;
}

export function bagaNatural(r,w,h,{lobos=0,achatamento=0,irregular=.03,umbigo=0,ombro=0}={}) {
  const g = new THREE.SphereGeometry(r,w,h), p=g.getAttribute('position');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=y/r,ang=Math.atan2(z,x);
    const varia=1+ombro*u*(1-u*u)+irregular*Math.sin(ang*5+u*2)*(1-u*u)+(lobos ? .165*Math.cos(ang*lobos)*(1-u*u) : 0);
    p.setXYZ(i,x*varia,y*(1-achatamento)-Math.sign(y)*r*(achatamento*.5*Math.pow(Math.abs(u),12)+umbigo*Math.pow(Math.abs(u),22)),z*varia);
  }
  g.computeVertexNormals();
  return g;
}
