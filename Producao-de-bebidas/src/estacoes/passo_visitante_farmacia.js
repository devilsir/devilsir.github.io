// A rota principal evita mobiliário; este desvio curto trata apenas pessoas móveis.
const raio=.53, margem=.69, janela=.98, minimo=.0001;
const angulos=Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/6;return [Math.cos(a),Math.sin(a)];
});

function primeiroBloqueio(ax,az,bx,bz,pos,ocupantes){
  const dx=bx-ax,dz=bz-az,q=dx*dx+dz*dz;
  if(q<minimo**2)return null;
  let bloqueio=null,menor=Infinity;
  for(const outro of ocupantes){
    if(outro===pos||Math.abs(outro.y-pos.y)>.6)continue;
    const ox=outro.x-ax,oz=outro.z-az;
    const u=(ox*dx+oz*dz)/q;
    // Se já estiverem muito perto, ainda pode afastar-se sem "colar" no vizinho.
    if(u<=0)continue;
    const t=Math.min(u,1),x=ox-dx*t,z=oz-dz*t;
    if(x*x+z*z>=raio*raio)continue;
    if(t<menor){menor=t;bloqueio=outro;}
  }
  return bloqueio;
}

function segmentosLivres(a,b,pos,ocupantes,rota){
  return (!rota||rota.contido(b)&&rota.livre(a,b))&&
    !primeiroBloqueio(a[0],a[1],b[0],b[1],pos,ocupantes);
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function planejarDesvio(pos,alvo,obstaculo,ocupantes,rota){
  const ini=[pos.x,pos.z],d=dist(ini,alvo),ux=(alvo[0]-ini[0])/d,uz=(alvo[1]-ini[1])/d;
  const centro=[obstaculo.x,obstaculo.z];
  const base=(centro[0]-ini[0])*ux+(centro[1]-ini[1])*uz;
  // O destino já pertence a outra pessoa: espere por ela, sem circular a vitrine.
  if(dist(centro,alvo)<raio+.13)return null;
  const alcance=Math.min(d,base+.91),saida=[ini[0]+ux*alcance,ini[1]+uz*alcance];
  const pontos=angulos.map(([x,z])=>[centro[0]+margem*x,centro[1]+margem*z]);
  const n=pontos.length;
  let caminho=null,custo=Infinity;
  for(let i=0;i<n;i++){
    const p=pontos[i];
    if(!segmentosLivres(ini,p,pos,ocupantes,rota))continue;
    const inicio=dist(ini,p);
    // Prefere a direita na direção de cada visitante; em sentidos opostos,
    // isso dá a cada pessoa a sua faixa, sem espelharem a escolha a cada quadro.
    const lado=ux*(p[1]-centro[1])-uz*(p[0]-centro[0]);
    const desvio=lado>0?.11:0;
    for(const sentido of [-1,1]){
      let soma=inicio+desvio,ultimo=p;
      const contorno=[p];
      for(let k=0;k<5;k++){
        if(soma+dist(ultimo,saida)<custo&&segmentosLivres(ultimo,saida,pos,ocupantes,rota)){
          caminho=[...contorno,saida];custo=soma+dist(ultimo,saida);
        }
        const proximo=pontos[(i+sentido*(k+1)+n)%n];
        if(!segmentosLivres(ultimo,proximo,pos,ocupantes,rota))break;
        soma+=dist(ultimo,proximo);
        if(soma>=custo)break;
        contorno.push(proximo);ultimo=proximo;
      }
    }
  }
  return caminho;
}

export function moverVisitaFarmacia(pos,alvo,passo,ocupantes,rota,memoria,agora){
  if(!(passo>0))return 0;
  const falta=Math.hypot(alvo[0]-pos.x,alvo[1]-pos.z);
  if(falta<.005)return 0;
  if(memoria.alvo!==alvo){
    memoria.alvo=alvo;memoria.caminho=null;memoria.tentarEm=0;memoria.encalhou=null;
  }
  let curva=memoria.caminho;
  if(curva){
    while(curva.length&&Math.hypot(curva[0][0]-pos.x,curva[0][1]-pos.z)<.043)curva.shift();
    if(!curva.length)curva=memoria.caminho=null;
  }
  if(!curva&&agora>=(memoria.tentarEm??0)){
    const ver=Math.min(1,janela/falta),x=pos.x+(alvo[0]-pos.x)*ver,z=pos.z+(alvo[1]-pos.z)*ver;
    const pessoa=primeiroBloqueio(pos.x,pos.z,x,z,pos,ocupantes);
    if(pessoa){
      curva=memoria.caminho=planejarDesvio(pos,alvo,pessoa,ocupantes,rota);
      memoria.tentarEm=agora+.23;
    }
  }
  const objetivo=curva?.[0]??alvo,dx=objetivo[0]-pos.x,dz=objetivo[1]-pos.z,d=Math.hypot(dx,dz);
  const comprimento=Math.min(d,passo);
  if(comprimento<.005)return 0;
  const f=comprimento/d,x=pos.x+dx*f,z=pos.z+dz*f;
  if(!segmentosLivres([pos.x,pos.z],[x,z],pos,ocupantes,rota)){
    // Uma terceira pessoa pode entrar no desvio em curso. Espere antes de
    // replanejar; não se joga para o lado oposto num único quadro.
    if(curva&&agora-(memoria.encalhou??=agora)>.53){
      memoria.caminho=null;memoria.tentarEm=agora+.18;memoria.encalhou=null;
    }
    return 0;
  }
  memoria.encalhou=null;
  pos.x=x;pos.z=z;
  return comprimento;
}

export function orientarVisitaFarmacia(angulo,direcao,velocidade,dt){
  const dif=Math.atan2(Math.sin(direcao-angulo),Math.cos(direcao-angulo));
  const limite=(velocidade>.04?4.7:4.0)*dt;
  return angulo+Math.max(-limite,Math.min(limite,dif*(1-Math.exp(-12*dt))));
}
