
import * as T from '../../vendor/three.module.js';

const LARGURA=280,ALTURA=168,ASPECTO=LARGURA/ALTURA;
const aliases={
  inicio:'gestao',resumo:'gestao',relatorios:'gestao',chart:'gestao',
  contratar:'equipe',people:'equipe',operacao:'equipe',
  compras:'equipamentos',infraestrutura:'equipamentos',factory:'equipamentos',fermentados:'equipamentos',
  suplementos:'insumos',suprimentos:'insumos',culturas:'insumos',
  estrutura:'estoque',embalagens:'estoque',atacado:'estoque',
  graficos:'desempenho',opcoes:'desempenho',grafico:'desempenho',
  agro:'clima',estufa:'clima',ritmo:'clima',weather:'clima',
  acervo:'biblioteca',book:'biblioteca',leite:'leite_fermentado',
  loja:'mercado',terminal:'mercado',praca:'mercado',vendas:'mercado',
  degustacao:'adega',vinho:'adega',barrel:'adega',
  campo:'plantacao',safras:'plantacao',producao:'plantacao',grape:'plantacao',
  lab:'laboratorio',farmacia:'laboratorio',flask:'laboratorio',
  armazem:'saves',carregar:'saves',
  pavilhao:'eventos',concursos:'eventos',salao:'eventos',campanhas:'eventos',
  decoracao:'organizar',cube:'organizar',
};
const desenhos={
  equipe:[0x627d78,'<path d="M31 35c4-6 19-5 24 1l3 7-12 5-17-4z" fill="#6c9a89"/><circle cx="44" cy="28" r="8" fill="#dca57e"/><path d="M16 39c5-6 16-5 20 0l2 8-23-2z" fill="#aa7159"/><circle cx="25" cy="31" r="7" fill="#bc845e"/>'],
  equipamentos:[0x739498,'<path d="M24 26q0-11 15-11t15 11v17q-2 9-15 9t-15-9z" fill="#799c9d"/><ellipse cx="39" cy="25" rx="15" ry="8" fill="#bfd2c9"/><path d="M39 22V12h12v10m3 9h7v13" fill="none" stroke="#b58f67" stroke-width="4"/><circle cx="40" cy="35" r="5" fill="#345651"/>'],
  insumos:[0xa18e61,'<path d="m18 41 12-17 16 2 8 17-5 7H20Z" fill="#bb9869"/><path d="m22 23 8 5 9-4" fill="none" stroke="#debd87" stroke-width="6"/><path d="m47 37 12-5 8 7-11 7z" fill="#8962a0"/><circle cx="55" cy="29" r="5" fill="#725083"/><circle cx="62" cy="33" r="5" fill="#996f9d"/>'],
  estoque:[0x8e7561,'<rect x="21" y="18" width="39" height="32" rx="2" fill="#99795a"/><path d="M23 31h35m-35 13h35" stroke="#dcb68c" stroke-width="3"/><path d="M29 29v-7m8 7v-8m9 8v-7m7 7v-9m-21 18v-8m8 8v-8m10 8v-8" stroke="#89a491" stroke-width="4"/>'],
  desempenho:[0x607e8a,'<rect x="18" y="17" width="45" height="28" rx="3" fill="#536a77"/><rect x="21" y="20" width="39" height="22" fill="#243d4a"/><path d="M29 37v-6m8 6v-11m8 11v-15m8 15V24" stroke="#8fbdaf" stroke-width="4"/><path d="M40 45v6m-10 0h20" stroke="#a6a29a" stroke-width="3"/>'],
  clima:[0x70918a,'<circle cx="51" cy="25" r="12" fill="#e6b76d"/><path d="M19 39q0-8 8-7 1-8 9-8t10 7q10-1 10 7 0 5-8 5H28q-9 0-9-4Z" fill="#c3dad2"/><path d="m33 46-3 5m12-5-3 5m12-5-3 5" stroke="#85b9cd" stroke-width="2" stroke-linecap="round"/>'],
  biblioteca:[0x746a85,'<path d="m20 47 28-4 10 8-28 5z" fill="#a77a58"/><path d="m22 42 17-17 17 12 8 11-23-4-18 5Z" fill="#e1c6a3"/><path d="M40 27v18m-10-6 6-2m10 1 9 4" stroke="#ad8c70" stroke-width="2"/><path d="M18 38v-18h11v12" fill="#597f75"/>'],
  mercado:[0xa07261,'<path d="M17 25h46l-4 10H21z" fill="#b27869"/><path d="M23 34h34v18H23z" fill="#b59a73"/><path d="M30 36h20v9H30z" fill="#537568"/><path d="M24 25l4 10m7-10 1 10m8-10-1 10m8-10-3 10" stroke="#ead1b1" stroke-width="3"/>'],
  adega:[0xa98661,'<path d="M20 34q2-13 18-13t18 13q-1 12-18 12t-18-12Z" fill="#aa7650"/><path d="M23 27v14m29-14v15m-19-20v22m10-22v22" stroke="#725e53" stroke-width="3"/><path d="M60 46V27l3-3v-7h3v7l3 3v19Z" fill="#6d9077"/>'],
  plantacao:[0x68856c,'<path d="m14 45 51-12v11L16 53Z" fill="#926e55"/><path d="M23 46V21m17 22V18m17 22V16M22 28l34-7" stroke="#9c795c" stroke-width="3"/><path d="M25 35c2-13 20-21 31-10-3 10-19 15-31 10Z" fill="#749970"/><circle cx="36" cy="37" r="4" fill="#98678f"/><circle cx="44" cy="32" r="4" fill="#7c577e"/>'],
  laboratorio:[0x668d8f,'<path d="M33 17h14m-12 0v12L24 46q-3 6 19 6t19-6L46 29V17" fill="#b5d4ca" stroke="#81a7a8" stroke-width="2"/><path d="M29 43q13-5 26 0l3 5q-18 4-31 0Z" fill="#71a996"/><path d="M20 19h8v21q-4 7-8 0z" fill="#c29e73"/>'],
  receitas:[0x9a8767,'<path d="m19 24 14-6 20 4 10 20-23 8-21-9z" fill="#c59f71"/><path d="M31 24l9 22m-16-13 9 4m7-8 11 4m-7 2 10 4" stroke="#e5caaa" stroke-width="2"/><path d="m53 42 9-16 4 2-7 17Z" fill="#9b675c"/>'],
  eventos:[0xa07961,'<path d="M24 49V19m29 30V14M24 21l29-5" stroke="#b69b75" stroke-width="3"/><path d="m29 20 7-2-2 10Zm10-2 6-1-2 10Zm10-2 5-1-1 10Z" fill="#c4836e"/><path d="M33 40c0-8 15-8 15 0l-7 6v4h6v2H34v-2h6v-4Z" fill="#debc76"/>'],
  personagem:[0x755e70,'<path d="M20 48v-9q2-5 14-7h15q12 2 14 7v9l-18 5z" fill="#a88388"/><circle cx="41" cy="26" r="10" fill="#deaf8d"/><path d="M31 25q-1-11 10-12t12 12q-8 0-13-5z" fill="#6c564c"/><path d="M33 26h7m4 0h7" stroke="#57716c" stroke-width="2"/>'],
  saves:[0x7d7788,'<path d="m22 19 27-3 11 9v23l-36 5z" fill="#7b8592"/><path d="m31 19 14-2 6 7-19 3z" fill="#a7b6b3"/><path d="m30 34 23-3v15l-23 3z" fill="#d7b996"/><path d="m33 38 16-3m-15 7 11-2" stroke="#9e826d" stroke-width="2"/>'],
  organizar:[0x7d7d69,'<path d="m16 30 15-8 15 7-15 8z" fill="#9eb194"/><path d="m16 30 15 7v15l-15-8z" fill="#758c78"/><path d="m31 37 15-8v15l-15 8z" fill="#55786b"/><path d="m42 40 10-6 13 5-11 6zm0 0 12 5v8l-12-5z" fill="#b18a66"/>'],
  gestao:[0x68847b,'<path d="M18 17h44v34H18z" fill="#758d87"/><path d="M21 20h38v28H21z" fill="#2c4846"/><path d="m25 39 10-7 6 3 11-11" fill="none" stroke="#d1b17e" stroke-width="3"/><circle cx="51" cy="24" r="2" fill="#e7d3a6"/>'],
};
const licores={licor_jabuticaba:[0x713e69,0x86618a],licor_amora:[0x773f56,0x9b687d],
  licor_acerola:[0xb6683c,0xe89e61],licor_jambu:[0x5d8150,0x88a86d]};
Object.assign(desenhos,{
  pao:[0xa98361,'<path d="M18 38q1-12 16-18 15-5 28 6 8 10-2 19l-13 7-25-5z" fill="#bf834f"/><path d="m34 26 10 4m-17 2 10 5m11-15 10 4" stroke="#f1c28e" stroke-width="3" stroke-linecap="round"/>'],
  iogurte:[0x877383,'<path d="M21 31h42l-5 16q-17 7-32 0Z" fill="#a0849c"/><ellipse cx="42" cy="31" rx="21" ry="7" fill="#e9ddcc"/><path d="m37 30 27-13" stroke="#879791" stroke-width="3"/><ellipse cx="36" cy="31" rx="7" ry="3" fill="#a2aba1"/><circle cx="45" cy="31" r="4" fill="#b97582"/>'],
  leite_fermentado:[0x75958a,'<path d="M28 42V26l6-7v-7h12v7l5 7v17q-9 7-23-1Z" fill="#dedbc5"/><path d="M28 29h23v10H28Z" fill="#6c9a8a"/><path d="M33 33h13m-12 3h10" stroke="#e4d5a7" stroke-width="2"/><rect x="32" y="11" width="16" height="5" rx="1" fill="#63877a"/>'],
  kefir:[0x8a947a,'<path d="M25 25q0-8 15-8t15 8v18q0 6-15 6t-15-6Z" fill="#d0cbb4"/><ellipse cx="40" cy="19" rx="15" ry="4" fill="#a69375"/><path d="M29 31h22v10H29Z" fill="#91aa8f"/><circle cx="34" cy="25" r="2" fill="#f2e3c6"/><circle cx="45" cy="26" r="2" fill="#f2e3c6"/>'],
  queijo:[0xb08f65,'<path d="m19 40 31-18 13 9v16l-32 8-12-7z" fill="#e1b576"/><path d="m19 40 31-18 13 9-31 16Z" fill="#f2d096"/><circle cx="44" cy="33" r="4" fill="#bf935c"/><circle cx="52" cy="29" r="2" fill="#c49b62"/><circle cx="27" cy="43" r="3" fill="#ba8c58"/>'],
  picles:[0x738968,'<path d="M25 23q0-5 16-5t16 5v22q0 5-16 5t-16-5Z" fill="#b2c3a1"/><path d="m30 40 5-14m8 15 5-13m-8 12 3-11" stroke="#798b58" stroke-width="4" stroke-linecap="round"/><ellipse cx="41" cy="19" rx="16" ry="4" fill="#aa9a68"/><path d="M31 30h20v6H31Z" fill="#e6cf97"/>'],
  chucrute:[0x968977,'<path d="M25 23q0-5 16-5t16 5v22q0 5-16 5t-16-5Z" fill="#d6ccaa"/><path d="m32 40 19 5m-17-9 13 5m-15-7 19 4m-15-6 11 4" stroke="#ae9f78" stroke-width="2"/><ellipse cx="41" cy="19" rx="16" ry="4" fill="#a78566"/><path d="M30 27h22v8H30Z" fill="#e1d0b1"/>'],
});
for(const [k,[licor,base]] of Object.entries(licores)){
  desenhos[k]=[base,'<path d="M30 46V30l6-7v-8h8v8l6 7v16q-10 5-20 0Z" fill="'+corCSS(licor)+'"/><path d="M32 34h16v8H32z" fill="#e5c49b"/><rect x="35" y="13" width="10" height="5" rx="1" fill="#c2a879"/><ellipse cx="55" cy="45" rx="7" ry="5" fill="'+corCSS(base)+'"/>'];
}
desenhos.terminal=[0x779293,'<path d="m18 42 33-4 13 6-25 8z" fill="#9a8571"/><rect x="26" y="16" width="29" height="21" rx="3" fill="#648389"/><path d="M31 20h19v12H31z" fill="#284850"/><path d="m35 26 10-2m-10 5 10-2" stroke="#99b69f" stroke-width="2"/><path d="M40 37v7m-8 1h18" stroke="#8a9891" stroke-width="3"/>'];
desenhos.degustacao=[0x8e7468,'<path d="m19 42 42-5 5 7-41 8z" fill="#a47e60"/><path d="M27 43V26l4-5v-7h5v7l4 5v17Z" fill="#66836b"/><path d="M48 25h13q-1 11-6 12v5h5v2H48v-2h5v-5q-5 0-5-12Z" fill="#b7c8bc"/><path d="M49 30h11q-2 6-5 6t-6-6Z" fill="#8d5864"/>'];
const idMenu=id=>{
  const k=String(id??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  return Object.hasOwn(desenhos,k)?k:Object.hasOwn(aliases,k)?aliases[k]:'gestao';
};
function corCSS(n){return '#'+n.toString(16).padStart(6,'0');}
export function fallbackMiniaturaMenu(id){
  const k=idMenu(id),[cor,formas]=desenhos[k];
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 82 62"><ellipse cx="41" cy="51" rx="29" ry="8" fill="#101c2a" opacity=".25"/><path d="m10 46 29-12 33 9v6L43 61l-33-9z" fill="#453c3d"/><path d="m10 46 29-12 33 9-29 12z" fill="'+corCSS(cor)+'"/>'+formas+'</svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

function ferramentas(){
  const geos={
    caixa:new T.BoxGeometry(1,1,1),cil:new T.CylinderGeometry(.5,.5,1,24),cone:new T.CylinderGeometry(.28,.50,1,24),
    esfera:new T.SphereGeometry(.5,16,12),aro:new T.TorusGeometry(.43,.09,8,24),plataforma:new T.CylinderGeometry(.5,.47,1,8),
  };
  const mats=new Map();
  function mat(cor,op={}){
    const k=cor+':'+(op.metalness??0)+':'+(op.roughness??.66)+':'+(op.opacity??1);
    if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:cor,roughness:.66,...op}));
    return mats.get(k);
  }
  const metal=(cor)=>mat(cor,{metalness:.38,roughness:.35});
  const vidro=(cor)=>mat(cor,{transparent:true,opacity:.65,depthWrite:false,roughness:.21});
  function por(g,k,x,y,z,w,h,d,m,rx=0,ry=0,rz=0){
    const obj=new T.Mesh(typeof k==='string'?geos[k]:k,m?.isMaterial?m:mat(m));
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);g.add(obj);return obj;
  }
  const cx=(g,...a)=>por(g,'caixa',...a), cil=(g,...a)=>por(g,'cil',...a), bola=(g,...a)=>por(g,'esfera',...a);
  const cap=(g,...a)=>por(g,'cone',...a),aro=(g,...a)=>por(g,'aro',...a);
  function haste(g,a,b,r,m){
    const x=new T.Vector3(...a),y=new T.Vector3(...b),d=y.clone().sub(x),p=x.lerp(y,.5);
    const o=cil(g,p.x,p.y,p.z,r,d.length(),r,m);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
  }
  return {por,cx,cil,bola,cap,aro,haste,metal,vidro,geos,mats};
}
const madeira=0xa47c60,madeiraEsc=0x654735,bege=0xe7d4a8,verde=0x719580,bronze=0xcba16c;
function cenaDeMenu(id, F, incluirBase=true){
  const k=idMenu(id),g=new T.Group(),{por,cx,cil,bola,cap,aro,haste,metal,vidro}=F;
  g.name='Miniatura 3D · '+k;
  if(incluirBase){
    por(g,'plataforma',0,-.090,0,2.99,.16,2.12,0x533e3a,0,Math.PI/8,0);
    por(g,'plataforma',0,-.028,0,2.98,.070,2.08,desenhos[k][0],0,Math.PI/8,0);
    por(g,'plataforma',0,-.086,0,3.011,.025,2.143,metal(bronze),0,Math.PI/8,0);
  }
  const criaSub=(x,y,z,s=1,ry=0)=>{const a=new T.Group();a.position.set(x,y,z);a.scale.setScalar(s);a.rotation.y=ry;g.add(a);return a;};
  function garrafa(parent,x,y,z,cor,s=1){
    cil(parent,x,y+.21*s,z,.25*s,.42*s,.25*s,cor);
    cap(parent,x,y+.454*s,z,.25*s,.075*s,.25*s,cor);
    cil(parent,x,y+.537*s,z,.106*s,.135*s,.106*s,cor);
    cil(parent,x,y+.61*s,z,.122*s,.047*s,.122*s,metal(bronze));
    cx(parent,x,y+.212*s,z+.114*s,.181*s,.160*s,.021*s,bege);
    cx(parent,x,y+.211*s,z+.126*s,.126*s,.019*s,.005*s,0x86634f);
  }
  function busto(x,z,s,roupa,pele,cabelo,ry=0){
    const a=criaSub(x,0,z,s,ry);
    por(a,'plataforma',0,.056,0,.66,.112,.45,metal(bronze),0,Math.PI/8,0);
    bola(a,0,.348,0,.625,.499,.404,roupa);
    cx(a,0,.215,0,.541,.22,.347,roupa);
    cil(a,0,.627,0,.137,.138,.134,pele);
    bola(a,0,.823,0,.36,.429,.344,pele);
    bola(a,0,.967,-.023,.369,.213,.360,cabelo);
    bola(a,-.143,.858,-.044,.091,.172,.201,cabelo);
    bola(a,.143,.862,-.044,.091,.172,.201,cabelo);
    for(const l of [-1,1]){bola(a,l*.077,.824,.149,.027,.026,.020,0x392f30);bola(a,l*.174,.813,.012,.067,.087,.057,pele);}
    bola(a,0,.778,.165,.041,.055,.048,pele);
    cx(a,0,.736,.163,.077,.017,.011,0x743c43);
    cx(a,-.083,.501,.185,.073,.118,.032,bege,0,0,.38);
    cx(a,.083,.501,.185,.073,.118,.032,bege,0,0,-.38);
    return a;
  }
  function livro(x,y,z,s,cor,ry=0,emPe=false){
    const a=criaSub(x,y,z,s,ry);
    if(emPe)a.rotation.z=Math.PI/2;
    cx(a,0,.074,0,.67,.086,.414,bege);
    cx(a,0,.027,0,.713,.034,.454,cor);
    cx(a,0,.124,0,.713,.036,.454,cor);
    cx(a,-.346,.073,0,.035,.108,.452,cor);
    cx(a,-.347,.069,.231,.036,.028,.006,0xd6af6d);
    return a;
  }
  function tonel(x,y,z,s){
    const a=criaSub(x,y,z,s,-.14);
    cil(a,0,.329,0,.581,.60,.581,madeiraEsc,Math.PI/2);
    for(const n of [-.22,0,.22])cil(a,0,.329,n,n===0?.689:.656,.12,n===0?.689:.656,madeira,Math.PI/2);
    for(const n of [-.226,-.103,.103,.226])aro(a,0,.329,n,.746,.746,.27,metal(0x697b75));
    cil(a,0,.329,.307,.565,.023,.565,0xb08c66,Math.PI/2);
    for(const x of [-.135,0,.135])cx(a,x,.329,.320,.014,.458,.009,0x86624b);
    cil(a,0,.326,.336,.077,.040,.077,bronze,Math.PI/2);
  }
  function palanque(x,y,z,w,h,d){
    cx(g,x,y+h/2,z,w,h,d,madeiraEsc);
    cx(g,x,y+h+.036,z,w*1.04,.073,d*1.02,madeira);
  }
  if(k==='equipe'){
    busto(-.54,-.29,.99,0x739587,0xd3a685,0x564137,.12);
    busto(.24,.11,1.16,0xab7b69,0xb78662,0xb3a497,-.10);
    const placa=criaSub(.78,0,.42,.78,-.24);
    cx(placa,0,.331,0,.45,.622,.114,madeiraEsc,.04);
    cx(placa,0,.354,.068,.366,.491,.019,bege,.04);
    for(const y of [.25,.325,.40])cx(placa,.017,y,.083,.212,.027,.012,0x6c8f80);
    cil(placa,0,.608,.06,.12,.073,.06,metal(bronze),Math.PI/2);
  }else if(k==='equipamentos'){
    const a=criaSub(-.37,0,0,1.07);
    const aço=metal(0x91a9a7),escuro=metal(0x506c70);
    for(const l of [-1,1])for(const k of [-1,1])haste(a,[l*.31,.008,k*.29],[l*.24,.38,k*.27],.072,escuro);
    cap(a,0,.278,0,.83,.29,.83,aço,Math.PI);
    cil(a,0,.645,0,.834,.569,.834,aço);
    bola(a,0,.941,0,.827,.279,.827,aço);
    cil(a,0,1.039,0,.299,.065,.299,escuro);
    for(const h of [.397,.878])aro(a,0,h,0,.935,.935,.27,escuro,Math.PI/2);
    haste(a,[0,1.054,0],[0,1.213,0],.074,metal(bronze));
    haste(a,[0,1.211,0],[.507,1.211,0],.074,metal(bronze));
    haste(a,[.507,1.213,0],[.507,.742,0],.074,metal(bronze));
    cil(a,.05,.672,.414,.181,.063,.181,escuro,Math.PI/2);
    cil(a,.05,.673,.450,.138,.012,.138,bege,Math.PI/2);
    cx(a,.059,.681,.457,.012,.072,.008,0x994b48,0,0,-.5);
    palanque(.69,0,.20,.58,.47,.48);
    cx(g,.69,.422,.451,.390,.176,.035,0x415f62);
    for(const p of [-1,0,1])bola(g,.69+p*.097,.424,.475,.056,.051,.025,p===0?0xdbb55a:0x81a992);
  }else if(k==='insumos'){
    for(const [x,z,s] of [[-.57,.04,1],[.01,-.31,.85]]){
      const a=criaSub(x,0,z,s);
      bola(a,0,.313,0,.71,.62,.54,0xb7946c);cap(a,0,.642,0,.426,.23,.375,0xc09c71,Math.PI);
      aro(a,0,.549,0,.452,.452,.143,metal(bronze),Math.PI/2);
      cx(a,0,.332,.273,.264,.224,.015,bege);
      for(const y of [.286,.341])cx(a,0,y,.285,.181,.014,.006,0xa57b5c);
    }
    cx(g,.67,.071,.39,.737,.113,.464,madeiraEsc);
    for(const z of [.184,.589])cx(g,.67,.211,z,.74,.188,.068,madeira);
    for(const x of [.318,1.022])cx(g,x,.211,.39,.068,.188,.463,madeira);
    for(let i=0;i<13;i++){
      const a=i*2.4,r=i%3*.072;
      bola(g,.65+Math.cos(a)*r,.323+i%4*.065,.40+Math.sin(a)*r,.135,.128,.131,[0x78547c,0x946b92,0x576d73][i%3]);
    }
    bola(g,.674,.574,.39,.207,.049,.144,verde,0,.21,.48);
  }else if(k==='estoque'){
    const a=criaSub(0,0,0,1,-.09);
    cx(a,0,.643,-.253,1.52,1.221,.083,madeiraEsc);
    for(const x of [-.764,.764])cx(a,x,.644,-.019,.105,1.26,.534,madeira);
    for(const y of [.158,.649,1.259])cx(a,0,y,0,1.631,.084,.594,madeira);
    for(let i=0;i<6;i++)garrafa(a,(i-2.5)*.222,.195,.101,[0x7d9d85,0xa77d67,0x696d82][i%3],.67);
    for(let i=0;i<5;i++)garrafa(a,(i-2)*.252,.696,.086,[0x7b996f,0xd9aa78,0x75766b][i%3],.80);
    cx(a,0,1.296,.304,.503,.104,.033,bege);
  }else if(k==='desempenho'||k==='gestao'){
    const back=0x526e79;
    cil(g,-.13,.092,-.069,.613,.121,.489,metal(0x899191));
    cx(g,-.13,.285,-.215,.175,.377,.128,metal(0x657879));
    cx(g,-.135,.763,-.112,1.66,.92,.168,back);
    cx(g,-.135,.765,-.022,1.536,.791,.027,0x273f4a);
    for(const x of [-.69,-.43,-.17,.09,.35])cx(g,x,.745,-.005,.011,.537,.007,0x49636a);
    for(const y of [.46,.63,.80,.972])cx(g,-.135,y,-.002,1.24,.010,.008,0x49636a);
    if(k==='desempenho'){
      for(const [i,h] of [.15,.31,.405,.524].entries())
        cx(g,-.59+i*.29,.477+h/2,.026,.127,h,.045,[0x729a8c,0x91b09a,0xceae73,0x83b4c2][i]);
      const barra=criaSub(.756,0,.419,.82,-.245);
      cx(barra,0,.124,0,.582,.14,.379,0x65818a);
      for(const [i,hh] of [.11,.20,.32].entries())cx(barra,-.174+i*.165,.192+hh/2,0,.111,hh,.175,[verde,bronze,0x87b5bd][i]);
    }else{
      const pts=[[-.66,.556,.03],[-.45,.718,.03],[-.229,.664,.03],[.009,.824,.03],[.269,.766,.03],[.426,1.02,.03]];
      for(let i=1;i<pts.length;i++)haste(g,pts[i-1],pts[i],.051,bronze);
      for(const [x,y,z] of pts)bola(g,x,y,z,.075,.071,.052,0xc7ad78);
    }
  }else if(k==='clima'){
    bola(g,.53,.986,-.09,.589,.589,.563,0xe9b46c);
    for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2;haste(g,[.53+.345*Math.cos(a),.986+.345*Math.sin(a),-.073],[.53+.467*Math.cos(a),.986+.467*Math.sin(a),-.073],.058,bronze);
    }
    for(const [x,y,z,s] of [[-.57,.83,.14,.41],[-.35,.965,.115,.58],[-.05,.852,.16,.45],[.17,.835,.141,.366],[-.29,.788,.23,.536]])
      bola(g,x,y,z,s,s*.76,s*.79,0xc6d9d1);
    for(const x of [-.59,-.33,-.05])cap(g,x,.475+Math.abs(x)*.10,.24,.081,.217,.069,0x8bb9cc,Math.PI,0,-.27);
    for(const x of [.41,.66]){cil(g,x,.107,.344,.074,.205,.071,madeiraEsc);cap(g,x,.28,.344,.29,.280,.29,verde);}
  }else if(k==='biblioteca'||k==='receitas'){
    livro(-.46,.012,.143,1.23,0xb47b60,.09);
    livro(-.56,.199,.142,1.05,0x62857e,-.18);
    livro(-.47,.35,.13,.86,0x7d6988,.18);
    const a=criaSub(.428,0,.244,.98,-.28);
    for(const l of [-1,1]){
      cx(a,l*.225,.119,0,.479,.121,.590,0x885647,0,0,l*.16);
      cx(a,l*.219,.182,0,.441,.048,.539,bege,0,0,l*.16);
      for(let i=0;i<6;i++)cx(a,l*.201,.212+l*.010,-.194+i*.067,.271-i%3*.036,.006,.011,0xb19777,0,0,l*.16);
    }
    cx(a,0,.169,.29,.069,.014,.167,0x926c72,0,0,.13);
    if(k==='biblioteca'){
      for(const x of [.109,.467])aro(g,x,.738,-.253,.331,.331,.178,metal(bronze));
      haste(g,[.246,.733,-.253],[.329,.737,-.253],.031,metal(bronze));
      cx(g,.310,.372,-.282,.076,.715,.073,verde);
    }else{
      haste(g,[.614,.241,.364],[.85,.498,.196],.067,0x9b6556);
      cap(g,.59,.220,.38,.061,.090,.063,0xead3a5,0,0,-.66);
    }
  }else if(k==='mercado'){
    const a=criaSub(0,0,0,1,-.08);
    cx(a,0,.564,0,1.64,1.12,.626,madeira);
    cx(a,0,.492,.326,1.253,.590,.046,0x6c897e);
    cx(a,0,.081,.351,1.70,.143,.093,madeiraEsc);
    cx(a,0,1.117,.019,1.779,.109,.825,madeiraEsc);
    cx(a,0,.921,0,1.69,.045,.690,bronze);
    cx(a,-.351,1.208,.006,.628,.119,.398,0x64787c);
    cx(a,-.353,1.358,-.069,.486,.244,.073,0x597675,-.16);
    cx(a,-.353,1.355,-.023,.412,.185,.019,0x263c42,-.16);
    cx(a,-.35,1.357,-.012,.253,.031,.008,0x85b495,-.16);
    garrafa(a,.529,1.181,-.04,verde,.57);
  }else if(k==='terminal'){
    palanque(0,.008,0,1.974,.498,.941);
    cx(g,-.295,.798,-.140,.120,.455,.264,metal(0x9eaba2));
    cx(g,-.286,1.067,-.191,1.224,.696,.134,0x70878d,-.07);
    cx(g,-.286,1.067,-.115,1.109,.560,.019,0x28474b,-.07);
    for(let i=0;i<4;i++)cx(g,-.294,1.230-i*.109,-.100+i*.008,.804-.123*(i%2),.026,.011,[0x93b39e,0x92a79f,0xc2a676,0x95b5a7][i],-.07);
    cx(g,-.322,.592,.407,1.131,.052,.314,0x56686d,-.08);
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)cx(g,-.746+i*.145,.629,.361+j*.119,.108,.022,.081,0xb3b29c);
    cx(g,.727,.631,.212,.427,.178,.455,0x697c7b);
    cx(g,.727,.732,.191,.315,.027,.375,0xa9ad9d);
    cx(g,.724,.741,.122,.236,.009,.068,madeiraEsc);
    cx(g,.724,.758,.071,.196,.012,.193,bege,-.076);
  }else if(k==='degustacao'){
    palanque(0,0,.031,2.104,.112,1.051);
    cx(g,0,.156,.042,1.715,.027,.712,0xbb9880);
    garrafa(g,-.689,.178,-.099,0x6d8c70,1.32);
    const tacaGeo=new T.LatheGeometry([[0,0],[.176,0],[.189,.019],[.039,.047],[.026,.224],[.064,.270],[.161,.321],[.207,.441],[.187,.550],[.173,.550],[.187,.439],[.139,.329],[.056,.276],[0,.263]]
      .map(([r,y])=>new T.Vector2(r,y)),28);
    for(const [x,z,cor] of [[.045,.389,0x8f4a63],[.593,.099,0xc49172]]){
      const t=por(g,tacaGeo,x,.182,z,1.05,1.05,1.05,vidro(0xdce6d8));t.userData.geoLocal=true;
      cap(g,x,.535,z,.364,.148,.364,cor,Math.PI);
      cil(g,x,.611,z,.356,.015,.356,cor);
    }
    cx(g,.364,.186,.437,.353,.014,.285,bege,0,-.21,0);
  }else if(k==='adega'){
    tonel(-.37,.005,.237,1.47);tonel(.503,.005,-.29,1.09);
    garrafa(g,.720,.008,.411,0x547766,1.02);
  }else if(k==='plantacao'){
    for(const z of [-.35,.23])cx(g,0,.093,z,2.11,.19,.319,madeiraEsc);
    for(const x of [-.855,-.29,.29,.855]){
      cil(g,x,.468,-.29,.080,.925,.077,madeira);
      const z=-.256;
      for(let i=0;i<5;i++){
        bola(g,x+(i-2)*.086,.604+i%3*.082,z,.199,.164,.208,[verde,0x83a276,0x6c8a67][i%3],0,0,i*.24);
        if(i<3)bola(g,x+(i-1)*.070,.492+i%2*.054,z+.103,.096,.113,.090,[0x85628e,0xa2779b][i%2]);
      }
    }
    for(const y of [.48,.705])haste(g,[-.862,y,-.29],[.863,y,-.29],.020,metal(bronze));
    for(const x of [-.72,-.30,.09,.45,.79])for(const i of [0,1])bola(g,x,.229+i*.049,.21+i*.053,.15,.142,.163,i?0x83a679:verde);
  }else if(k==='laboratorio'){
    const forma=[[0,0],[.306,0],[.347,.053],[.323,.257],[.139,.602],[.111,.809],[.113,.871],[.092,.870],[.089,.801],[.119,.595],[.292,.249],[.311,.054],[0,.035]];
    const geo=new T.LatheGeometry(forma.map(([r,y])=>new T.Vector2(r,y)),28);
    const f=por(g,geo,-.31,.014,.20,1.10,1.10,1.10,vidro(0xb3d6d1));f.userData.geoLocal=true;
    cap(g,-.31,.178,.20,.661,.252,.661,0x78a8a0);
    cil(g,-.31,.300,.20,.365,.014,.366,0x8fc0ae);
    cil(g,.62,.062,-.176,.685,.110,.473,metal(0x806d65));
    haste(g,[.62,.10,-.176],[.62,1.22,-.176],.065,metal(0x607575));
    for(const x of [.478,.767]){
      cil(g,x,.385,-.039,.134,.613,.134,vidro(0xa4cdc8));
      cil(g,x,.276,-.039,.105,.366,.105,x>.6?0xbb8b76:verde);
      cil(g,x,.702,-.039,.152,.067,.152,metal(bronze));
    }
    cx(g,.622,.47,-.059,.411,.068,.311,metal(0x8c795e));
  }else if(k==='eventos'){
    for(const x of [-.817,.817]){cil(g,x,.643,-.09,.075,1.23,.075,madeiraEsc);bola(g,x,1.298,-.09,.118,.107,.112,bronze);}
    haste(g,[-.827,1.283,-.09],[.828,1.283,-.09],.036,madeira);
    for(let i=0;i<6;i++)cap(g,-.604+i*.239,1.125,.003,.209,.244,.084,[0xb5846d,0xc3a96f,verde][i%3],Math.PI,0,(i-2.5)*.031);
    cil(g,.008,.131,.21,.507,.238,.477,madeiraEsc);
    cil(g,.008,.291,.21,.249,.094,.235,metal(bronze));
    cil(g,.008,.412,.21,.161,.174,.165,metal(bronze));
    cap(g,.008,.621,.21,.372,.322,.378,metal(0xdfb471),Math.PI);
    for(const l of [-1,1])aro(g,l*.194,.618,.211,.259,.294,.120,metal(bronze));
  }else if(k==='personagem'){
    const a=busto(.036,.12,1.34,0x938392,0xc48c70,0x685048,-.08);
    for(const x of [-.08,.08])aro(a,x,.824,.169,.144,.115,.072,metal(bronze));
    haste(g,[-.769,.055,-.246],[-.769,1.15,-.246],.082,verde);
    for(let i=0;i<5;i++)cx(g,-.740,.293+i*.162,-.214,i%2?.139:.197,.020,.038,bege);
  }else if(k==='saves'){
    for(const [i,z] of [[0,-.27],[1,.10],[2,.426]]){
      const a=criaSub(-.12+i*.13,.008,z,.94,-.21+i*.07);
      cx(a,0,.426,0,1.242,.792,.260,[0x897987,0x9a7964,0x6f8d8a][i]);
      cx(a,0,.704,.141,.807,.151,.022,0xbbbbb1);
      cx(a,-.037,.343,.144,.786,.343,.018,bege);
      for(const y of [.291,.359,.425])cx(a,-.064,y,.156,.482,.019,.010,0xa18b74);
      cx(a,.516,.386,.12,.051,.569,.027,bronze);
    }
  }else if(k==='pao'){
    const a=criaSub(-.11,0,.119,1.18,-.20);
    cil(a,0,.072,0,1.65,.144,1.08,madeira);
    bola(a,0,.244,-.033,1.27,.533,.771,0xb47e52);
    bola(a,-.031,.309,.022,1.27,.449,.765,0xd19861);
    for(let i=0;i<4;i++)haste(a,[-.431+i*.229,.490,-.136],[-.345+i*.229,.480,.140],.044,bege);
    for(const [i,x] of [-.40,.42,.52].entries())bola(a,x,.137,.350-i*.037,.083,.054,.081,0xc89259);
  }else if(k==='iogurte'){
    const perfil=[[0,0],[.288,0],[.322,.038],[.429,.241],[.470,.377],[.451,.402],[.420,.402],[.400,.369],[.351,.240],[.264,.043],[0,.033]];
    const geo=new T.LatheGeometry(perfil.map(([r,y])=>new T.Vector2(r,y)),28);
    const pote=por(g,geo,-.153,.010,.147,1.20,1.20,1.20,0x997a90);pote.userData.geoLocal=true;
    bola(g,-.154,.436,.145,.92,.090,.92,0xe9dfcd);
    for(const [i,x] of [-.46,-.33,-.10,.016].entries())bola(g,x,.477,.15+i%3*.125,.105,.088,.112,i===2?0x855d7d:0xa87283);
    haste(g,[.233,.447,.078],[.762,.817,-.229],.053,metal(0xafb1a1));
    bola(g,.215,.426,.087,.215,.051,.169,metal(0xbac1ad),0,.14,-.17);
    por(g,'plataforma',.535,.075,.445,.541,.138,.426,verde,0,.37,0);
  }else if(k==='leite_fermentado'||k==='kefir'){
    const kefir=k==='kefir',a=criaSub(-.17,0,.077,1.21,-.10);
    cil(a,0,.335,0,.646,.582,.565,kefir?0xd9d1b5:0xe2e0cb);
    cap(a,0,.648,0,.646,.161,.566,kefir?0xc7cab5:0xdddfd2);
    cil(a,0,.799,0,.344,.203,.344,0xc7d2c7);
    cil(a,0,.897,0,.387,.085,.380,metal(kefir?0xa18f71:0x78988a));
    cx(a,0,.358,.276,.482,.297,.035,kefir?0x94a58d:0x799d94);
    for(const y of [.28,.35,.40])cx(a,0,y,.301,.344,.023,.010,bege);
    cap(g,.524,.267,.328,.402,.391,.402,vidro(0xbdcfc2),Math.PI);
    cil(g,.524,.329,.328,.310,.185,.310,0xe7dfc5);
    if(kefir)for(const [i,x] of [.37,.45,.51,.61,.65].entries())
      bola(g,x,.527+i%3*.036,.34+i%2*.085,.065,.073,.061,0xe6dabb);
  }else if(k==='queijo'){
    const a=criaSub(-.05,.006,.119,1.13,-.20);
    cil(a,0,.091,0,1.65,.182,1.04,madeira);
    const Q=new T.Shape();Q.moveTo(-.504,-.24);Q.lineTo(.599,.137);Q.quadraticCurveTo(.576,.413,.276,.44);Q.lineTo(-.504,-.24);
    const queijoGeo=new T.ExtrudeGeometry(Q,{depth:.269,steps:1,bevelEnabled:true,bevelThickness:.031,bevelSize:.027,bevelSegments:2,curveSegments:12});
    const fatia=por(a,queijoGeo,-.067,.207,.082,1,1,1,0xeabd78,-Math.PI/2);fatia.userData.geoLocal=true;
    for(const [x,z,r] of [[.16,.008,.09],[.35,-.151,.07],[.29,.125,.09],[.04,.054,.047],[.46,-.257,.087]]){
      bola(a,x,.507,z,r,.015,r*.92,0xbc945f);
    }
    for(const [i,x] of [-.42,-.25,-.15].entries())cx(a,x,.217,.270+i*.085,.116,.070,.093,0xe6b977,0,i*.2-.2,0);
  }else if(k==='picles'||k==='chucrute'){
    const picles=k==='picles',a=criaSub(-.206,0,.063,1.11,-.094);
    cil(a,0,.432,0,.681,.805,.681,vidro(0xb4b698));
    cil(a,0,.349,0,.637,.610,.637,vidro(picles?0xadb480:0xd8c791));
    cil(a,0,.872,0,.708,.126,.704,metal(picles?0x858e63:0xa68c69));
    aro(a,0,.892,0,.755,.755,.22,metal(bronze),Math.PI/2);
    cx(a,0,.425,.334,.482,.267,.022,picles?0xced8a7:0xe2c89d);
    for(const y of [.393,.458])cx(a,0,y,.351,.344,.019,.006,0x8c7956);
    for(let j=0;j<9;j++){
      const cc=j*2.399,r=.125+(j%3)*.054;
      const xx=Math.cos(cc)*r,zz=Math.sin(cc)*r;
      if(picles)bola(a,xx,.307+j%4*.106,zz,.134,.409,.127,[0x86985d,0x688957,0x91a367][j%3],cc*.22,.2,cc*.18);
      else cx(a,xx,.267+j%4*.136,zz,.192,.032,.117,[0xd7cc99,0xbeb887,0xc4b883][j%3],cc*.17,cc,cc*.19);
    }
    const b=criaSub(.563,.006,.452,.83,-.31);
    cil(b,0,.048,0,.602,.096,.58,madeira);
    for(let i=0;i<5;i++){
      const a=i*2.41;
      if(picles)bola(b,Math.cos(a)*.148,.142,Math.sin(a)*.147,.19,.053,.126,0xa3ad70,0,a,.23);
      else cx(b,Math.cos(a)*.126,.113+i*.017,Math.sin(a)*.132,.206,.028,.104,0xcabb8e,0,a,.13);
    }
  }else if(Object.hasOwn(licores,k)){
    const [licor,tom]=licores[k],a=criaSub(-.249,0,.037,1.70,-.18);
    garrafa(a,0,0,0,licor,1);
    cil(a,0,.079,0,.292,.097,.288,licor);
    const b=criaSub(.682,0,.350,.86);
    cil(b,0,.067,0,.389,.115,.389,metal(0xb8a079));
    cil(b,0,.231,0,.080,.270,.080,vidro(0xc4cdd0));
    cap(b,0,.379,0,.403,.248,.403,vidro(0xb8cdc7),Math.PI);
    cap(b,0,.375,0,.341,.134,.341,licor,Math.PI);
    const jambu=k==='licor_jambu';
    for(const [i,x] of [-.116,.001,.096].entries()){
      bola(g,.45+x,.077+i%2*.036,-.119+i%3*.10,.153,.142,.141,jambu?0xa1ad63:(i%2?licor:tom));
    }
    bola(g,.455,.180,-.065,.223,.036,.114,0x739066,0,-.44,.16);
  }else if(k==='organizar'){
    for(const [x,z,h,m] of [[-.57,.25,.42,verde],[.13,.16,.64,madeira],[.65,-.13,.47,0x82929b],[-.37,-.40,.93,0xa68073]]){
      cx(g,x,h*.5,z,.562,h,.481,m);
      for(const y of [.063,h-.046])cx(g,x,y,z,.578,.085,.501,metal(bronze));
    }
    for(const [x,y,z] of [[-.60,.94,.247],[.57,.82,.324],[.18,1.14,.324]]){
      haste(g,[x,y,z],[x,y+.226,z],.054,bronze);
      cap(g,x,y+.272,z,.131,.139,.131,bronze);
    }
  }
  return g;
}
function limparCena(g){const geos=new Set();g.traverse(o=>{if(o.userData.geoLocal)geos.add(o.geometry);});for(const gg of geos)gg.dispose();}
function limparFerramentas(F){for(const gg of Object.values(F.geos))gg.dispose();for(const m of F.mats.values())m.dispose();}

export function criarModeloMiniaturaMenu(id){
  const F=ferramentas(),objeto=cenaDeMenu(id,F);
  return {objeto,descartar(){limparCena(objeto);limparFerramentas(F);}};
}
function montarEstudioMenu(){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true});
  if(!ctx)return null;
  const render=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true,preserveDrawingBuffer:true});
  render.setSize(LARGURA,ALTURA,false);render.setClearColor(0x000000,0);
  render.outputColorSpace=T.SRGBColorSpace;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.06;
  const cena=new T.Scene(),F=ferramentas();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,32);
  const alvo=new T.Vector3(0,.49,0);
  camera.position.set(3.64,2.92,4.52);camera.lookAt(alvo);camera.updateMatrixWorld();
  const chave=new T.DirectionalLight(0xffecdc,2.29),recorte=new T.DirectionalLight(0xcde8ff,1.53);
  chave.position.set(-4,6,3);recorte.position.set(2,4,-5);
  cena.add(chave,recorte,new T.HemisphereLight(0xe5eeed,0x7b675c,1.41));
  const caixa=new T.Box3(),p=new T.Vector3();
  return {
    gerar(id){
      const g=cenaDeMenu(id,F);cena.add(g);caixa.setFromObject(g);
      let l=Infinity,r=-Infinity,f=Infinity,c=-Infinity;
      for(const x of [caixa.min.x,caixa.max.x])for(const y of [caixa.min.y,caixa.max.y])for(const z of [caixa.min.z,caixa.max.z]){
        p.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);l=Math.min(l,p.x);r=Math.max(r,p.x);f=Math.min(f,p.y);c=Math.max(c,p.y);
      }
      const altura=Math.max(c-f,(r-l)/ASPECTO)*1.04,mx=(l+r)/2,my=(f+c)/2;
      Object.assign(camera,{left:mx-altura*ASPECTO/2,right:mx+altura*ASPECTO/2,top:my+altura/2,bottom:my-altura/2});
      camera.updateProjectionMatrix();
      try {render.render(cena,camera); return canvas.toDataURL('image/webp',.87);} 
      finally {cena.remove(g);limparCena(g);}
    },
    descartar(){limparFerramentas(F);render.dispose();render.forceContextLoss();},
  };
}

const prontas=new Map(),fila=new Map(),inscricoes=new WeakMap();
let estudio=null,af=null,liberar=null,indisponivel=false;
const pedirQuadro=fn=>typeof requestAnimationFrame==='function'?requestAnimationFrame(fn):setTimeout(fn,0);
function agendar(){
  if(af!=null||!fila.size||indisponivel)return;
  af=pedirQuadro(()=>{
    af=null;
    const [id,imagens]=fila.entries().next().value;fila.delete(id);
    try{
      if(![...imagens].some(({alvo})=>alvo.isConnected!==false)){agendar();return;}
      estudio??=montarEstudioMenu();
      if(!estudio){indisponivel=true;fila.clear();return;}
      const url=estudio.gerar(id);
      if(!url||url==='data:,')throw new Error('A captura WebGL não produziu imagem');
      prontas.set(id,url);
      for(const item of imagens){
        const {alvo,img}=item;
        if(alvo.isConnected===false||inscricoes.get(alvo)!==item)continue;
        img.src=url;
        if(alvo!==img&&img.parentNode!==alvo)alvo.replaceChildren(img);
      }
    }catch{
      // Some devices disallow a 2nd context during gameplay. The illustration is already visible.
      indisponivel=true;fila.clear();
    }
    if(estudio){
      clearTimeout(liberar);
      liberar=setTimeout(()=>{estudio?.descartar();estudio=null;},6500);
    }
    agendar();
  });
}
function preparar(alvo,renderizar){
  const id=idMenu(alvo.dataset.miniaturaMenu);
  const anterior=inscricoes.get(alvo);
  let img=alvo.tagName==='IMG'?alvo:alvo.querySelector('img.miniatura-menu-3d');
  if(!img){
    img=anterior?.id===id?anterior.img:alvo.ownerDocument.createElement('img');
    img.className='miniatura-menu-3d';img.alt='';
    img.decoding='async';img.draggable=false;img.width=LARGURA;img.height=ALTURA;
    // Praça cards already carry better hand-drawn art. Keep it unless WebGL succeeds.
    if(!alvo.firstElementChild)alvo.replaceChildren(img);
  }
  const pronta=prontas.get(id);
  if(pronta){
    img.src=pronta;
    if(alvo!==img&&img.parentNode!==alvo)alvo.replaceChildren(img);
    return;
  }
  if(!img.getAttribute('src'))img.src=fallbackMiniaturaMenu(id);
  if(renderizar&&!indisponivel){
    const item=anterior?.id===id?anterior:{alvo,img,id};
    inscricoes.set(alvo,item);
    if(!fila.has(id))fila.set(id,new Set());
    fila.get(id).add(item);
  }
}

export function aplicarMiniaturasMenu(raiz, {renderizar=true}={}){
  if(!raiz||typeof document==='undefined')return;
  if(raiz.matches?.('[data-miniatura-menu]'))preparar(raiz,renderizar);
  for(const alvo of raiz.querySelectorAll?.('[data-miniatura-menu]')??[])preparar(alvo,renderizar);
  if(renderizar)agendar();
}

