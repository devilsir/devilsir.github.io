// Detalhes das seis vitrines de rua. O calendário continua em festa_no_mapa.js.
const TAU=Math.PI*2;
const radial=(i,n,r)=>[Math.cos(i/n*TAU)*r,Math.sin(i/n*TAU)*r];
const vermelho=0xbc3546, dourado=0xe8bc6f;

export function refinarEnfeite(g,id,i,{T,group,ball,box,tube,cone,ring,liga,forma}){
  const d=group(g,'Acabamentos · '+id);
  const anim=[], ponteiros=[];
  const pendulo=(nome,x,y,z,amplitude,vel,rot=0)=>{
    const p=group(d,nome,x,y,z);
    anim.push([p,amplitude,vel,rot]);
    return p;
  };

  function fita(p,x,y,z,largura,cor){
    const r=largura;
    forma(p,cor,[[-.05,0],[-1,.37],[-1,-.39],[-.48,-.19],[0,-.06]],x,y,z,r);
    forma(p,cor,[[.05,0],[1,.37],[1,-.39],[.48,-.19],[0,-.06]],x,y,z,r);
    for(const s of [-1,1]){
      forma(p,cor,[[0,0],[.28*s,0],[.63*s,-1.03],[.38*s,-.82],[.23*s,-1.03]],x,y-.011,z+.006,r);
    }
    ball(p,cor,x,y,z+.018,r*.22,r*.20,.021);
  }

  function dupla(p,cor,contorno,x,y,z,tam=1){
    forma(p,cor,contorno,x,y,z,tam);
    forma(p,cor,contorno,x,y,-z-.025*tam,tam);
  }
  function sino(p,x,y,z,esc){
    const piv=group(p,'Sino de latão',x,y,z);
    liga(piv,[0,0,0],[0,-.06*esc,0],.009*esc,0x7f653e);
    const corpo=cone(piv,0xc58c40,0,-.124*esc,0,.079*esc,.140*esc,.079*esc);
    corpo.rotation.z=0;
    ball(piv,0xdda34d,0,-.063*esc,0,.046*esc,.042*esc,.046*esc);
    ring(piv,0xf5c774,0,-.191*esc,0,.076*esc,.076*esc,.051*esc,Math.PI/2);
    tube(piv,0x766041,0,-.194*esc,0,.067*esc,.016*esc,.067*esc);
    liga(piv,[0,-.162*esc,0],[0,-.218*esc,0],.008*esc,0x886943);
    ball(piv,0xefb556,0,-.225*esc,0,.018*esc,.019*esc,.018*esc);
    return piv;
  }
  if(id==='natal'){
    if(i%2===0){
      // Guirlanda apoiada no cabo original, folhagem atrás da fileira de luzes.
      const getY=x=>1.66-.23*Math.cos(Math.PI*x/1.72);
      for(let j=0;j<13;j++){
        const x=(j-6)*.128,y=getY(x);
        ball(d,j%2?0x326b49:0x2b5642,x,y+.038,-.022,.13,.057,.05,0,0,x*.38);
        ball(d,0x4e8150,x-.024,y+.071,-.025,.071,.023,.052,0,0,.4+x*.5);
        if(j%2===0&&j!==6){
          for(let k=0;k<3;k++)ball(d,vermelho,x+(k-1)*.036,y+.084+k%2*.026,.026,.022,.022,.022);
        }
      }
      const la=pendulo('Laço de veludo',0,1.51,.046,.048,1.75);
      fita(la,0,0,0,.157,vermelho);
      for(const s of [-1,1]){
        const x=s*.38,y=getY(x)+.046;
        const p=pendulo('Sino no festão',x,y,.024,.105,1.55,s*.13);
        sino(p,0,0,0,.96);
      }
      // Fita presa ao poste: voltas terminam sob o laço, sem ponta solta.
      for(const lado of [-1,1]){
        const x=lado*.86;
        for(let j=0;j<15;j++){
          const a=j*TAU/7,b=(j+1)*TAU/7;
          liga(d,[x+Math.cos(a)*.049,1.21+j*.020,Math.sin(a)*.049],
            [x+Math.cos(b)*.049,1.23+j*.020,Math.sin(b)*.049],.012,0xb73545);
        }
        fita(d,x,1.526,.059,.073,vermelho);
      }
    }else{
      // As guirlandas dos dois lampiões ganham folhas ao redor do aro existente.
      for(const x of [-.53,.53]){
        for(let j=0;j<10;j++){
          const a=j/10*TAU;
          ball(d,j%2?0x43794d:0x32613d,x+Math.cos(a)*.151,.61+Math.sin(a)*.151,.127,.050,.028,.029,
            0,0,a+1.21);
        }
        fita(d,x,.462,.166,.070,vermelho);
        for(let j=0;j<12;j++){
          const a=j*TAU/6,b=(j+1)*TAU/6;
          liga(d,[x+Math.cos(a)*.050,.145+j*.017,Math.sin(a)*.050],
            [x+Math.cos(b)*.050,.162+j*.017,Math.sin(b)*.050],.010,0xd3a358);
        }
        for(const a of [-.73,-2.41]){
          ball(d,0xd6ad66,x+Math.cos(a)*.152,.61+Math.sin(a)*.152,.154,.024,.025,.020);
        }
      }
      const tag=forma(d,0xe6c28d,[[-.44,-.72],[.44,-.72],[.44,.48],[.26,.72],[-.26,.72],[-.44,.48]],
        .088,.190,.341,.078);
      tag.rotation.z=.22;
      liga(d,[.025,.29,.240],[.084,.245,.344],.006,0xecc989);
    }
  }else if(id==='halloween'){
    const par=i%2===0;
    const eixo=par?.38:0,y=par?.81:.70,z=.045;
    const aro=.178;
    const cobre=0x9a8497, fio=0xb9a7ac, ferro=0x503f56;
    if(par){
      // Elo e suporte articulam a teia com a parte inferior do lampião alto.
      liga(d,[.669,1.00,0],[.355,1.00,0],.021,ferro);
      liga(d,[.671,.878,0],[.562,1.00,0],.015,ferro);
      liga(d,[.355,1.00,0],[eixo,y+aro,z],.008,cobre);
    }else{
      for(const s of [-1,1])liga(d,[s*.54,.784,0],[s*.128,y+.125,z],.008,cobre);
    }
    const teia=group(d,'Teia entre lampiões',eixo,y,z);
    const n=8;
    for(let j=0;j<n;j++){
      const [x,y2]=radial(j,n,aro);
      liga(teia,[0,0,0],[x,y2,0],.006,fio);
      for(const escala of [.29,.54,.79]){
        const [a,b]=radial(j+1,n,aro*escala);
        liga(teia,[x*escala,y2*escala,0],[a,b,0],.0045,cobre);
      }
    }
    const aranha=pendulo('Aranha suspensa',eixo+.029,y-.164,z+.011,.12,2.15);
    liga(aranha,[0,.021,0],[0,-.137,0],.004,fio);
    ball(aranha,0x302536,0,-.157,0,.031,.035,.026);
    ball(aranha,0x443347,0,-.194,.010,.046,.049,.031);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const y2=-.149-j*.022, dy=.017-j*.015;
        liga(aranha,[s*.018,y2,.002],[s*.062,y2+dy,.012],.006,ferro);
        liga(aranha,[s*.062,y2+dy,.012],[s*.091,y2+dy-.023,.017],.005,ferro);
      }
    }
    // Morcego recortado num gancho independente e preso por argola.
    // A aranha e a teia continuam legíveis mais abaixo.
    const bx=par?-.614:.295,bz=par?-.129:-.076,by=par?1.154:1.018;
    if(par){
      const sx=-.833;
      tube(d,0x554b58,sx,.035,bz,.085,.070,.080);
      liga(d,[sx,.064,bz],[sx,1.270,bz],.024,ferro);
      liga(d,[sx,1.270,bz],[bx,1.290,bz],.018,ferro);
      liga(d,[sx,1.128,bz],[-.725,1.280,bz],.012,ferro);
      ball(d,0xc6a67e,sx,1.288,bz,.030,.033,.030);
    }else{
      liga(d,[.54,.66,0],[.54,1.134,bz],.021,ferro);
      liga(d,[.54,1.134,bz],[bx,1.151,bz],.018,ferro);
    }
    const bat=pendulo('Morcego do lampião',bx,by,bz,.105,1.38);
    liga(bat,[0,.14,0],[0,.050,0],.007,0x82687f);
    const sil=[[-1,.22],[-.84,-.27],[-.57,-.04],[-.39,-.41],[-.23,-.14],[0,-.27],
      [.23,-.14],[.39,-.41],[.57,-.04],[.84,-.27],[1,.22],
      [.61,.13],[.42,.04],[.19,.17],[.12,.37],[.04,.23],[-.04,.23],[-.12,.37],[-.19,.17],[-.42,.04],[-.61,.13]];
    dupla(bat,0x403148,sil,0,0,.003,par?.221:.186);
    for(const s of [-1,1]){
      ball(bat,0xe2ab70,s*.016,.014,.018,.008,.007,.005);
      ball(bat,0xe2ab70,s*.016,.014,-.020,.008,.007,.005);
    }
  }else if(id==='pascoa'){
    const x=i%2===0?.53:.34, cor=0xbc895f, palha=0xe4b981, palhaEscura=0x946747;
    // Trama aparente e alça revestida sem alterar casca, ovos ou base.
    for(let n=0;n<4;n++){
      for(let j=0;j<12;j++){
        const [a,b]=radial(j,12,1),[c,e]=radial(j+1,12,1);
        const off=(j+n)%2===0?.006:0;
        liga(d,[x+a*(.257+off),.052+.038*n,.15+b*(.230+off)],
          [x+c*(.257+off),.052+.038*n,.15+e*(.230+off)],.008,n%2?palha:cor);
      }
    }
    for(let j=0;j<12;j++){
      const [a,b]=radial(j+.5,12,1);
      liga(d,[x+a*.248,.017,.15+b*.219],[x+a*.254,.192,.15+b*.233],
        .007,j%3?palha:palhaEscura);
    }
    for(let j=1;j<8;j++){
      const a=j/8*Math.PI;
      const bx=x+Math.cos(a)*.230,y=.260+Math.sin(a)*.215;
      liga(d,[bx-Math.sin(a)*.013,y+Math.cos(a)*.014,.136],
        [bx+Math.sin(a)*.016,y-Math.cos(a)*.012,.177],.011,j%2?palha:cor);
    }
    const fit=pendulo('Laço da cesta',x+.214,.340,.194,.075,2.10,.25);
    fita(fit,0,0,0,.055,i%2?0xd289a8:0x8d6eaf);
    // Placa de jardim com pés em madeira; uma silhueta maior dá leitura ao
    // enfeite antes de se enxergar a trama fina da cesta.
    const rx=i%2===0?-.355:-.468, rz=-.162;
    const figura=group(d,'Coelho em madeira pintada',rx,.065,rz);
    const flor=i%2?0xdea373:0xce8faf, laca=i%2?0xffedd8:0xf3e7df;
    box(figura,0x987451,0,-.037,.001,.239,.055,.144);
    box(figura,0xc0a27a,0,-.004,.001,.218,.031,.116);
    const recorte=[[-.20,-.35],[-.25,-.25],[-.19,-.12],[-.12,-.10],[-.18,.04],[-.15,.21],[-.12,.23],
      [-.18,.52],[-.13,.70],[-.07,.68],[.008,.30],[.043,.31],[.087,.70],[.143,.68],[.166,.55],
      [.124,.251],[.175,.164],[.187,.055],[.158,-.034],[.111,-.083],[.174,-.131],[.244,-.220],[.235,-.350]];
    dupla(figura,0xbb9076,recorte,0,.225,.013,.654);
    dupla(figura,laca,recorte,0,.237,.026,.633);
    for(const s of [-1,1]){
      ball(figura,flor,-.063,.503,s*.038,.020,.104,.005,0,0,.22);
      ball(figura,flor,.072,.503,s*.038,.020,.108,.005,0,0,-.13);
      ball(figura,0x625060,-.035,.310,s*.038,.010,.013,.004);
      ball(figura,0x625060,.042,.310,s*.038,.010,.013,.004);
      ball(figura,flor,.004,.278,s*.039,.015,.010,.005);
    }
    fita(figura,.013,.184,.038,.047,flor);
  }else if(id==='carnaval'){
    // Sombrinha de frevo em pedestal, alternando lado e distribuição de cores.
    const s=i%2===0?1:-1, x=s*.625, z=-.018;
    const cores=[0xe8a642,0x38a797,0xce5a92,0x7457a8,0x4a82be,0xf5bf53];
    const h=i%2===0?1.35:1.46,r=.300;
    tube(d,0x78624d,x,.039,z,.14,.078,.14);
    tube(d,0x6d5540,x,h/2,z,.021,h,.021);
    const copa=pendulo('Sombrinha do bloco',x,h,z,.07,1.9,s*.08);
    const n=6;
    for(let j=0;j<n;j++){
      const a=j/n*TAU,b=(j+1)/n*TAU;
      const v=new T.Vector3(Math.sin(a)*r,-.104,Math.cos(a)*r*.79);
      const w=new T.Vector3(Math.sin(b)*r,-.104,Math.cos(b)*r*.79);
      const u=v.clone().normalize(), normal=new T.Vector3().crossVectors(v,w).normalize(), v2=normal.clone().cross(u);
      const pa=forma(copa,cores[(j+i)%cores.length],[[0,0],[v.length(),0],[u.dot(w),v2.dot(w)]],0,0,0);
      pa.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v2,normal));
      liga(copa,[0,-.026,0],[v.x,v.y-.012,v.z],.006,0xecc46f);
      ball(copa,0xe9bb65,v.x,v.y-.007,v.z,.014,.014,.014);
    }
    ball(copa,0xf2ca6f,0,.021,0,.029,.028,.029);
    // Uma bandeira é presa ao varal nos pontos pares; nos demais, cada
    // tambor ganha um detalhe amarrado à aro (sem ampliar a área ao chão).
    const pano=[[-.52,0],[.52,0],[.52,-.68],[0,-.88],[-.52,-.68]];
    if(i%2===0){
      for(const lado of [-1,1]){
        liga(d,[lado*.240,1.454,0],[lado*.213,1.252,-.019],.010,0xb38154);
        ball(d,0xd7a855,lado*.241,1.450,0,.017,.017,.017);
      }
      liga(d,[-.279,1.257,-.019],[.279,1.257,-.019],.014,0xe4ad55);
      const pendao=pendulo('Pavilhão do bloco',0,1.246,-.019,.046,1.6);
      dupla(pendao,0xf3c97b,pano,0,0,.011,.482);
      dupla(pendao,0xa13471,pano,0,-.015,.024,.429);
      const estrela=Array.from({length:10},(_,j)=>{
        const a=TAU*j/10,r=j%2?.45:1;
        return [Math.sin(a)*r, Math.cos(a)*r];
      });
      dupla(pendao,0xfae3a1,estrela,0,-.162,.036,.084);
      for(const lado of [-1,1]){
        liga(pendao,[lado*.161,-.343,0],[lado*.161,-.396,0],.007,0xc08d45);
        ball(pendao,0xe2ab50,lado*.161,-.396,0,.015,.023,.014);
      }
    }else{
      for(let j=0;j<3;j++){
        const x2=(j-1)*.4,h2=.27+j*.09,z2=.342;
        // Os laços assentam exatamente sobre a corda, não sobre a pele.
        fita(d,x2,h2*.64,z2,.054,cores[(j+3+i)%6]);
      }
    }
  }else if(id==='ano-novo'){
    // Relógio festeiro em coluna; as outras lanternas continuam ao redor.
    const par=i%2===0,y=par?1.292:1.172,z=par?-.036:-.101;
    if(par){
      for(const s of [-1,1]) liga(d,[s*.29,1.477,0],[s*.098,y+.121,z],.009,0xaf8656);
    }else{
      tube(d,0x78684e,0,.046,z,.128,.092,.122);
      tube(d,0x957b55,0,(y-.05)*.50,z,.024,y-.050,.024);
    }
    const disco=pendulo('Relógio da virada',0,y,z,par?.048:0,1.65);
    tube(disco,0x745b43,0,0,0,.177,.063,.177,Math.PI/2);
    tube(disco,0xefd19a,0,0,0,.158,.070,.158,Math.PI/2);
    for(const lado of [-1,1])ring(disco,0xc3975a,0,0,lado*.032,.155,.155,.091);
    for(const s of [-1,1]){
      for(let j=0;j<12;j++){
        const a=j/12*TAU;
        const destaque=j%3===0;
        box(disco,destaque?0x8f6238:0xa17650,Math.sin(a)*.127,Math.cos(a)*.127,s*.039,
          destaque?.015:.010,destaque?.028:.017,.008,0,0,-a);
      }
      liga(disco,[0,0,s*.041],[-s*.039,.072,s*.041],.009,0x634e44);
      const ponteiro=group(disco,'Ponteiro da contagem',0,0,s*.043);
      liga(ponteiro,[0,-.024,0],[0,.110,0],.006,0x9e6536);
      ball(ponteiro,0x9e6536,0,.110,0,.008,.012,.005);
      ponteiros.push([ponteiro,s]);
      ball(disco,0x9f713f,0,0,s*.048,.015,.015,.012);
    }
    // Raios de metal presos ao aro, como faíscas estáticas da virada.
    for(const lado of [-1,1]){
      for(let j=0;j<3;j++){
        const ang=lado*(.43+j*.38), r1=.177, r2=(j===1?.269:.244);
        const a=[r1*Math.sin(ang),r1*Math.cos(ang),0],
          b=[r2*Math.sin(ang),r2*Math.cos(ang),0];
        liga(disco,a,b,.008,j===1?dourado:0xc9a46e);
        ball(disco,j===1?0xf9d693:0xd9b77b,...b,.014,.015,.012);
      }
    }
  }
  if(!anim.length&&!ponteiros.length)return;
  return(t,baixo)=>{
    for(const [p,amplitude,vel,giro] of anim){
      p.rotation.z=giro+(baixo?0:Math.sin(t*vel+i*1.31)*amplitude);
    }
    for(const [p,lado] of ponteiros){
      // Movimento contínuo, em sentidos conjugados nas duas faces.
      p.rotation.z=-lado*(baixo?0:((t*.30+i*.018)%TAU));
    }
  };
}
