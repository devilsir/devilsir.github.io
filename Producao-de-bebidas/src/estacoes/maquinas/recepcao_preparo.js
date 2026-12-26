// Máquinas 3D de recepção e preparo de matéria-prima: moenda de 3 rolos, moinho de malte,
// desengaçadeira-esmagadora, prensa de cesto, balança de plataforma e decantador de caldo.
import * as THREE from '../../../vendor/three.module.js';
import { grupo, aoAtualizar, clicavel, caixa, cilindro, esfera, torno, rolos, gotejamento, visorTexto, tubo, V, comInercia, parafusos, plaqueta, lateralFundida } from '../../render/kit.js';
import { fundirPorMaterial } from '../../render/refino.js';
import { materialFisico, malha, material, refracao } from '../../render/temas.js';
import { round } from '../../sim/chem.js';
import { sacoInsumo } from '../reagentes.js';

const TAU = Math.PI * 2;

/** Moenda de cana de 3 rolos em triângulo com volante de inércia, protetor amarelo de correia,
 *  colmos segmentados com nós cerosos, peneira cônica e descarga de bagaço (fiel ao slide 26 UFV). */
export function moenda({ getLigada, getAlimentando, getNivel, getCor = () => 0xb9b04a, maquina = 'moenda' }) {
  const g = grupo('Moenda de 3 rolos', maquina);
  // Base estrutural e laterais em ferro fundido verde industrial
  // Chassi de vigas em I sobre sapatas de concreto, travessas e calha
  const chassi = new THREE.Group(), VERDE = 0x24563b; g.add(chassi);
  for (const sz of [-0.6, 0.6]) {
    for (const [y, a, l] of [[.115, .035, .2], [.3, .2, .03], [.485, .035, .2]]) { const p = caixa(2.3, a, l, 'pinturaVerde', VERDE); p.position.set(0, y, sz); chassi.add(p); }
    for (const x of [-.95, 0, .95]) { const alma = caixa(.03, .34, .16, 'pinturaVerde', VERDE); alma.position.set(x, .3, sz); chassi.add(alma); const sap = caixa(.34, .1, .36, 'cimento'); sap.position.set(x, .05, sz); chassi.add(sap); }
  }
  for (const x of [-1.02, 1.02]) { const tv = caixa(.12, .26, 1.2, 'pinturaVerde', VERDE); tv.position.set(x, .3, 0); chassi.add(tv); }
  g.add(parafusos([-.95, 0, .95].flatMap((x) => [-.6, .6].flatMap((z) => [[x - .1, .135, z + .07], [x + .1, .135, z - .07]])), .016));
  for (const sz of [-0.64, 0.64]) {
    const lat = lateralFundida({ w: 1.12, h: 1.32, e: .12, cor: VERDE });
    lat.position.set(0, .5, sz);
    lat.children[0].userData.casca = true;
    chassi.add(lat);
    // Castelo do mancal: corpo fundido, prensa hidráulica de latão e copo de óleo
    const fora = sz < 0 ? -1 : 1;
    for (const [x, y] of [[-.212, .94], [.212, .94], [0, 1.304]]) { const m = torno([[0, 0], [.105, 0], [.11, .01], [.1, .03], [.07, .045], [.05, .06], [0, .064]], 'ferro', 0x59606a, 28); m.rotation.x = fora * Math.PI / 2; m.position.set(x, y, sz + fora * .058); chassi.add(m); }
    const cast = torno([[0, 0], [.17, 0], [.18, .02], [.175, .12], [.12, .15], [.105, .22], [.115, .235], [0, .24]], 'ferro', 0x4a515a, 32); cast.position.set(0, 1.78, sz); chassi.add(cast);
    const prf = torno([[0, 0], [.05, 0], [.052, .02], [.03, .035], [.03, .15], [.044, .16], [.044, .19], [0, .2]], 'latao', null, 24); prf.position.set(0, 2.02, sz); chassi.add(prf);
    const oleo = torno([[0, 0], [.02, 0], [.034, .02], [.034, .07], [.02, .085], [0, .09]], 'latao', null, 18); oleo.position.set(.24, 1.6, sz); chassi.add(oleo);
  }
  const pl = plaqueta('ENGENHO', { w: .34, h: .13, sub: 'moenda de três rolos' }); pl.position.set(0, .74, .712); g.add(pl);
  fundirPorMaterial(chassi);

  // Rolos em arranjo triangular real (2 inferiores + 1 superior)
  const r = rolos({ n: 3, raio: 0.2, comprimento: 1.12, getLigado: getLigada });
  r.position.set(0, 0.94, 0);
  g.add(r);

  // Volante de inércia raiado + protetor amarelo de correia (como na foto UFV slide 26)
  const volante = new THREE.Group();
  volante.position.set(-0.22, 0.95, -0.84);
  const aroV = torno([[.42, -.05], [.5, -.05], [.505, -.02], [.49, 0], [.505, .02], [.5, .05], [.42, .05], [.415, 0], [.42, -.05]], 'pinturaVerde', VERDE, 64); aroV.rotation.x = Math.PI / 2; volante.add(aroV);
  const cuboV = torno([[0, -.07], [.075, -.07], [.09, -.05], [.09, .05], [.075, .07], [0, .07]], 'ferro', null, 28); cuboV.rotation.x = Math.PI / 2; volante.add(cuboV);
  // Raios curvos, como nos volantes antigos de ferro fundido
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = (rr, d) => V(Math.cos(a + d) * rr, Math.sin(a + d) * rr, 0); volante.add(tubo([p(.07, 0), p(.2, .2), p(.33, .24), p(.43, .1)], { raio: .021, chave: 'pinturaVerde', flanges: false, lados: 8 })); }
  volante.traverse((o) => { if (o.isMesh && o.userData.matKey === 'pinturaVerde') { o.userData.cor = VERDE; o.material = material('pinturaVerde', undefined, VERDE); } });
  fundirPorMaterial(volante);
  g.add(volante);
  const prot = caixa(0.22, 0.96, 0.12, 'pinturaAmarela', 0xf0c228);
  prot.position.set(-0.22, 0.95, -0.73);
  g.add(prot);

  // Mesa de alimentação inclinada com colmos segmentados (nós cerosos visíveis!)
  const mesa = caixa(1.25, 0.06, 1.04, 'inox'); mesa.position.set(-1.22, 1.24, 0); mesa.rotation.z = -0.22; g.add(mesa);
  const guardaM = caixa(1.25, 0.14, 0.04, 'inoxEscuro');
  guardaM.position.set(-1.22, 1.32, 0.5); guardaM.rotation.z = -0.22; g.add(guardaM);
  const guardaM2 = guardaM.clone(); guardaM2.position.z = -0.5; g.add(guardaM2);

  const colmos = new THREE.Group(); g.add(colmos);
  g.userData.pecas = { alim: colmos };
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const c = cilindro(0.034, 0.036, 1.05, 'colmo', i % 2 ? 0x9aa842 : 0x7b8a3a, 9);
    c.rotation.z = Math.PI / 2 - 0.22;
    cg.add(c);
    for (const ox of [-0.3, 0, 0.3]) {
      const no = malha(new THREE.TorusGeometry(0.037, 0.006, 6, 10), 'ceraCana');
      no.rotation.y = Math.PI / 2;
      no.position.set(ox, -ox * 0.22, 0);
      cg.add(no);
    }
    cg.position.set(-1.32, 1.33, -0.38 + i * 0.15);
    colmos.add(cg);
  }

  // Calha de caldo inox + peneira cônica de retenção de bagacilho + descarga de bagaço
  const band = caixa(0.95, 0.08, 1.15, 'inox'); band.position.set(0, 0.56, 0); g.add(band);
  const bica = caixa(0.28, 0.06, 0.45, 'inox'); bica.position.set(0, 0.52, 0.72); bica.rotation.x = 0.2; g.add(bica);
  const peneira = malha(new THREE.ConeGeometry(0.24, 0.24, 18, 1, true), 'inoxEscuro');
  peneira.rotation.x = Math.PI;
  peneira.position.set(0, 0.34, 0.92);
  g.add(peneira);
  // Tripé de sustentação sob a peneira cônica + balde coletor (zero peça flutuando!)
  const aroPen = malha(new THREE.TorusGeometry(0.245, 0.016, 8, 22), 'ferro');
  aroPen.rotation.x = Math.PI / 2; aroPen.position.set(0, 0.45, 0.92); g.add(aroPen);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 6;
    const peP = cilindro(0.014, 0.016, 0.45, 'ferro', null, 8);
    peP.position.set(Math.cos(a) * 0.24, 0.225, 0.92 + Math.sin(a) * 0.24);
    g.add(peP);
  }
  g.add(gotejamento({ de: V(0, 0.78, 0), ate: V(0, 0.58, 0), getAtivo: () => getLigada() && getAlimentando(), getCor }));

  // Cuba baixa de inox: fundo fechado, parede dupla no bordo e abertura sob a peneira.
  const coletor = grupo('Recipiente coletor de caldo');
  coletor.position.z = 0.92;
  const perfil = [[0, .012], [.126, .012], [.143, .022], [.171, .171], [.178, .184],
    [.177, .196], [.168, .2], [.159, .194], [.153, .177], [.127, .037], [0, .037]];
  const cuba = malha(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), 28), 'inox');
  cuba.name = 'Cuba de caldo aberta e oca';
  coletor.add(cuba);
  const apoio = cilindro(.129, .127, .017, 'inoxEscuro', null, 24);
  apoio.position.y = .0085;
  coletor.add(apoio);
  for (const x of [-.167, .167]) {
    const pega = malha(new THREE.TorusGeometry(.034, .007, 7, 16), 'inoxEscuro');
    pega.position.set(x, .139, 0);
    pega.rotation.y = Math.PI / 2;
    coletor.add(pega);
  }
  const caldo = cilindro(1, 1, 1, 'liquido', getCor(), 24);
  caldo.name = 'Caldo de cana coletado';
  caldo.castShadow = false;
  caldo.userData.ignorarRaio = true;
  caldo.visible = false;
  coletor.add(caldo);
  clicavel(coletor, 'vaso:caixa', null, 'Recipiente coletor de caldo');
  g.add(coletor);
  const alvoCaldo = V(0, .039, .92);
  let corCaldo = getCor();
  aoAtualizar(coletor, (anim) => {
    const nivel = Math.max(0, Math.min(1, getNivel ? getNivel() :
      (getLigada() && getAlimentando() ? .18 + .62 * Math.min(1, (anim?.t ?? 0) / 5) : 0)));
    const altura = .135 * nivel;
    caldo.visible = altura > .001;
    caldo.position.y = .039 + altura / 2;
    const raio = .122 + .027 * nivel;
    caldo.scale.set(raio, Math.max(altura, .001), raio);
    alvoCaldo.y = .039 + altura;
    const cor = getCor();
    if (cor !== corCaldo) {
      corCaldo = cor;
      caldo.userData.cor = cor;
      caldo.material = material('liquido', undefined, cor);
    }
  });
  g.add(gotejamento({ nome: 'Gotas da peneira ao coletor', de: V(0, .226, .92), ate: alvoCaldo, getAtivo: () => getLigada() && getAlimentando(), getCor, n: 5 }));

  // Bica de saída (+X) com abas laterais + colmos AMASSADOS/esmagados fibrosos saindo do outro lado!
  const bicaBag = caixa(1.04, 0.05, 0.98, 'inoxEscuro'); bicaBag.position.set(0.92, 0.8, 0); bicaBag.rotation.z = -0.35; g.add(bicaBag);
  for (const sz of [-0.47, 0.47]) {
    const abaB = caixa(1.04, 0.12, 0.035, 'inoxEscuro');
    abaB.position.set(0.92, 0.86, sz);
    abaB.rotation.z = -0.35;
    g.add(abaB);
  }

  // 6 canas esmagadas/achatadas em fitas fibrosas rachadas com pontas desfiadas saindo continuamente dos rolos (+X)!
  const colmosAmassados = new THREE.Group(); g.add(colmosAmassados);
  const criarCanaAmassada = (idx) => {
    const cg = new THREE.Group();
    const corFibra = idx % 3 === 0 ? 0xd8c378 : idx % 3 === 1 ? 0xcab160 : 0xdcc984;
    const corCasca = idx % 2 ? 0xa3a252 : 0x929448;
    // Duas fitas longitudinais achatadas e fendidas (mostra o colmo rachado e prensado pelos 3 rolos)
    for (const sgn of [-1, 1]) {
      const fita = caixa(0.76, 0.014, 0.038, 'palha', corFibra);
      fita.position.set(0, sgn * 0.004, sgn * 0.018);
      fita.rotation.y = sgn * 0.055;
      cg.add(fita);
      const bordaC = caixa(0.72, 0.011, 0.012, 'colmo', corCasca);
      bordaC.position.set(-0.01, 0.002, sgn * 0.038);
      bordaC.rotation.y = sgn * 0.045;
      cg.add(bordaC);
    }
    // Nós esmagados/achatados ao longo da cana prensada
    for (const ox of [-0.22, 0.05, 0.28]) {
      const noAm = caixa(0.018, 0.02, 0.088, 'ceraCana', 0xc9bc7a);
      noAm.position.set(ox, 0.002, 0);
      cg.add(noAm);
    }
    // Fibras desfiadas / bagaço em leque na ponta de saída (+X)
    for (let f = 0; f < 5; f++) {
      const ang = (f - 2) * 0.14;
      const fiapo = caixa(0.24, 0.007, 0.012, 'palha', f % 2 ? 0xe4d492 : 0xc5aa5a);
      fiapo.position.set(0.45, -0.004 + (f % 2) * 0.008, (f - 2) * 0.018);
      fiapo.rotation.set(0, ang, -0.14 - Math.abs(f - 2) * 0.04);
      cg.add(fiapo);
    }
    cg.userData.zBase = -0.38 + idx * 0.15;
    cg.userData.fase = idx * 0.17;
    return cg;
  };
  for (let i = 0; i < 6; i++) colmosAmassados.add(criarCanaAmassada(i));

  // Pilha orgânica de bagaço fibroso esmagado acumulada ao pé da bica de saída (+X)
  const bag = new THREE.Group(); g.add(bag);
  const monteBag = esfera(0.44, 'palha', 0xcfb86a);
  monteBag.scale.set(1.1, 0.44, 1.35);
  monteBag.position.set(1.62, 0.12, 0);
  bag.add(monteBag);
  for (let i = 0; i < 22; i++) {
    const comp = 0.26 + (i % 4) * 0.09;
    const b = caixa(comp, 0.014, 0.048, 'palha', i % 3 === 0 ? 0xe0cc82 : i % 3 === 1 ? 0xcab05c : 0xb59c4e);
    const a = (i / 22) * TAU + (i % 3) * 0.3;
    const rr = 0.08 + ((i * 37) % 100) / 100 * 0.38;
    b.position.set(1.6 + Math.cos(a) * rr * 0.95, 0.06 + (1 - rr / 0.48) * 0.24, Math.sin(a) * rr * 1.15);
    b.rotation.set(0.18 * ((i % 3) - 1), a + 0.6, 0.24 * (i % 2 ? 1 : -1));
    bag.add(b);
  }


  // Motor aletado, com pés aparafusados e correia carenada até o rolo inferior.
  const acionamento = grupo('Acionamento lateral da moenda');
  g.add(acionamento);
  g.userData.pecas.motor = acionamento;
  const mx = .83, my = .64, mz = 1.035, rx = .212, ry = .94, tz = .80;
  const azul = 0x24688a, azulEscuro = 0x17435c, amarelo = 0xd9a62c;
  function blocoDrive(nome, w, h, d, x, y, z, chave, cor) {
    const m = caixa(w, h, d, chave, cor);
    m.name = nome; m.position.set(x, y, z); acionamento.add(m); return m;
  }
  function discoDrive(nome, r1, r2, d, x, y, z, chave, cor = null, seg = 28) {
    const m = cilindro(r1, r2, d, chave, cor, seg);
    m.name = nome; m.position.set(x, y, z); m.rotation.x = Math.PI / 2; acionamento.add(m); return m;
  }

  // Cavalete de perfil metálico: base no piso, travessas e pés do próprio motor na chapa.
  blocoDrive('Placa de piso', .52,.044,.53, mx,.022,mz, 'ferro',0x39474b);
  blocoDrive('Chapa de montagem do motor', .48,.05,.43,mx,.385,mz, 'ferro',0x506165);
  for (const sx of [-1,1]) {
    const x = mx + sx*.17;
    for (const sz of [-1,1]) {
      const z = mz + sz*.172;
      blocoDrive('Pé do cavalete', .061,.326,.065,x,.185,z,'ferro',0x344247);
      const chumbador=cilindro(.019,.019,.014,'inoxEscuro',null,6);
      chumbador.name='Chumbador do cavalete'; chumbador.position.set(mx+sx*.215,.05,mz+sz*.208); acionamento.add(chumbador);
      blocoDrive('Pé fundido do motor', .102,.153,.083,x,.479,mz+sz*.118,'pintura',azulEscuro);
      const porca=cilindro(.017,.017,.018,'inox',null,6);
      porca.position.set(mx+sx*.195,.418,mz+sz*.118); acionamento.add(porca);
    }
    blocoDrive('Travessa lateral do cavalete', .046,.053,.378,x,.17,mz,'ferro',0x415256);
  }
  blocoDrive('Travamento com o chassi da moenda', .25,.062,.27,mx,.28,.745,'ferro',0x3e4d52);

  discoDrive('Carcaça aletada', .166,.166,.304,mx,my,mz,'pintura',azul);
  for (let i=0;i<16;i++) {
    const a=i*TAU/16;
    const aleta=blocoDrive('Aleta longitudinal',.022,.035,.287,mx-Math.sin(a)*.166,my+Math.cos(a)*.166,mz,'pintura',i%2?azul:azulEscuro);
    aleta.rotation.z=a;
  }
  discoDrive('Flange dianteira', .177,.177,.049,mx,my,.874,'pintura',azulEscuro);
  discoDrive('Mancal do motor', .087,.087,.044,mx,my,.849,'inoxEscuro');
  discoDrive('Eixo do motor', .034,.034,.117,mx,my,.833,'inox');
  blocoDrive('Caixa de ligação elétrica',.173,.104,.157,mx,.826,mz-.012,'pintura',azulEscuro);
  blocoDrive('Tampa da caixa elétrica',.188,.025,.169,mx,.886,mz-.012,'pintura',azul);
  blocoDrive('Plaqueta de identificação',.085,.028,.12,mx+.112,.768,mz+.02,'inox');
  discoDrive('Centro do ventilador',.131,.131,.024,mx,my,1.203,'borracha');
  discoDrive('Coroa da tampa traseira',.177,.177,.074,mx,my,1.19,'pintura',azulEscuro);
  discoDrive('Fundo escuro da grelha',.135,.135,.012,mx,my,1.23,'borracha');
  const vent = grupo('Ventoinha do motor');
  vent.position.set(mx,my,1.241); acionamento.add(vent);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    const pa=caixa(.069,.026,.012,'pintura',0x6995a8);
    pa.position.set(Math.cos(a)*.063,Math.sin(a)*.063,0); pa.rotation.z=a+.48; vent.add(pa);
  }
  const aroVent = malha(new THREE.TorusGeometry(.141,.013,8,28),'pintura',azul);
  aroVent.position.set(mx,my,1.25); acionamento.add(aroVent);
  for(let i=-3;i<=3;i++){
    const y=i*.034;
    const largura=2*Math.sqrt(.137*.137-y*y);
    blocoDrive('Grelha de proteção do ventilador',largura,.009,.012,mx,my+y,1.253,'ferro',0x4f646c);
  }
  for (const sx of [-1,1]) for (const sy of [-1,1]) {
    discoDrive('Parafuso da tampa traseira',.014,.014,.012,mx+sx*.107,my+sy*.107,1.238,'inox',null,6);
  }

  discoDrive('Prolongamento do eixo do rolo inferior', .056,.056,.146,rx,ry,.746,'inox');
  const ang = Math.atan2(my-ry,mx-rx);
  function contorno(ra, rb, invertido = false) {
    const dist = Math.hypot(mx-rx,my-ry);
    const beta = Math.acos((ra-rb)/dist);
    const pts=[];
    for (let i=0;i<=18;i++) {
      const a=ang+beta+(TAU-2*beta)*i/18;
      pts.push(new THREE.Vector2(rx+ra*Math.cos(a), ry+ra*Math.sin(a)));
    }
    for (let i=0;i<=18;i++) {
      const a=ang-beta+2*beta*i/18;
      pts.push(new THREE.Vector2(mx+rb*Math.cos(a), my+rb*Math.sin(a)));
    }
    return invertido ? pts.reverse() : pts;
  }
  function perfilDrive(nome, externo, interno, z, profundidade, chave, cor) {
    const shape=new THREE.Shape(contorno(...externo));
    if(interno) shape.holes.push(new THREE.Path(contorno(...interno,true)));
    const mesh=malha(new THREE.ExtrudeGeometry(shape,{depth:profundidade,bevelEnabled:false}),chave,cor);
    mesh.name=nome; mesh.position.z=z; acionamento.add(mesh); return mesh;
  }
  perfilDrive('Fundo da proteção da transmissão',[.169,.143],null,.747,.016,'ferro',0x354146);
  perfilDrive('Moldura amarela da proteção da correia',[.175,.149],[.149,.123],.762,.084,'pinturaAmarela',amarelo);
  perfilDrive('Correia entre motor e rolo',[.135,.087],[.116,.068],tz-.017,.033,'borracha',0x263038);

  const polias = [[rx,ry,.12],[mx,my,.072]].map(([x,y,rp],i)=>{
    const polia=grupo(i?'Polia do motor':'Polia do rolo'); polia.position.set(x,y,tz); acionamento.add(polia);
    const flange=cilindro(rp,rp,.041,'inoxEscuro',0x728386,24);
    flange.rotation.x=Math.PI/2; polia.add(flange);
    for(let j=0;j<3;j++){
      const a=j*TAU/3;
      const p=caixa(rp*.59,rp*.18,.009,'pintura',0x283d43);
      p.position.set(Math.cos(a)*rp*.53,Math.sin(a)*rp*.53,.023);p.rotation.z=a;polia.add(p);
    }
    const porca=cilindro(.028,.028,.023,'inox',null,6); porca.position.z=.026;porca.rotation.x=Math.PI/2;polia.add(porca);
    return polia;
  });
  // Visor fechado deixa legível o caminho da correia sem deixar partes móveis expostas.
  const visor = malha(new THREE.ShapeGeometry(new THREE.Shape(contorno(.151,.126))),'vidro',0xb4d3d2);
  visor.name='Visor de inspeção da transmissão'; visor.position.z=.845; acionamento.add(visor);
  for (const [x,y,rp] of [[rx,ry,.158],[mx,my,.135]]) for (const s of [-1,1]) {
    const a=ang+s*Math.PI*.55;
    discoDrive('Fixador do visor',.012,.012,.01,x+rp*Math.cos(a),y+rp*Math.sin(a),.851,'inoxEscuro',null,6);
  }
  aoAtualizar(acionamento, ()=>{
    const fase = r.children[1].rotation.z;
    polias[0].rotation.z=fase;
    polias[1].rotation.z=fase*.12/.072;
    vent.rotation.z=polias[1].rotation.z;
  });
  let faseV = 0;
  const girarVolante = comInercia(1.8, 3.4);
  let bagNivel = 0.45;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const lig = getLigada();
    faseV = girarVolante(lig ? 2.2 : 0, anim);
    if (anim?.frameFixo != null && lig) faseV = t * 2.2;
    volante.rotation.z = faseV;
    const on = lig && getAlimentando();
    // Colmos inteiros descendo pela mesa de alimentação inclinada (-0.22 rad)
    colmos.children.forEach((c, i) => {
      const prog = on ? ((t * 0.42 + i * 0.16) % 1) : 0.15;
      const x = -1.42 + prog * 0.62;
      c.position.x = x;
      c.position.y = 1.24 + (-1.22 - x) * 0.2236 + 0.068;
    });
    // Canas amassadas saindo pelo lado oposto (+X) ao longo da bica inclinada (-0.35 rad) e tombando na pilha de bagaço!
    colmosAmassados.children.forEach((c, i) => {
      const prog = on ? ((t * 0.42 + c.userData.fase) % 1) : (0.28 + (i % 3) * 0.22);
      const x = 0.52 + prog * 0.96;
      const yBica = 0.8 + (0.92 - x) * 0.365 + 0.044;
      const queda = prog > 0.78 ? Math.pow((prog - 0.78) / 0.22, 2) * 0.24 : 0;
      c.position.set(x, yBica - queda, c.userData.zBase);
      c.rotation.z = -0.35 - (prog > 0.74 ? (prog - 0.74) * 1.15 : 0);
      const sx = prog < 0.16 ? 0.35 + (prog / 0.16) * 0.65 : 1;
      c.scale.set(sx, 1, 1);
      c.visible = on || i % 2 === 0;
    });
    if (on) bagNivel = Math.min(1, bagNivel + dt * 0.08);
    bag.scale.set(0.75 + 0.25 * bagNivel, 0.55 + 0.55 * bagNivel, 0.75 + 0.25 * bagNivel);
  });
  clicavel(g, maquina, null, 'Moenda');
  return g;
}

/** Moinho de 2 rolos cervejeiro com tremonha cônica, leito de malte estritamente contido nas paredes, manípulos de folga e balde coletor. */
export function moinho({ getLigado, getGap, maquina = 'moinho' }) {
  const g = grupo('Moinho de rolos', maquina);
  // Estrutura inox com 4 pés + caixa dos rolos fechada sob a tremonha
  const est = caixa(0.92, 0.84, 0.72, 'inox'); est.position.y = 0.46; est.userData.casca = true; g.add(est);
  const caixaRolos = caixa(0.74, 0.19, 0.62, 'inoxEscuro'); caixaRolos.position.y = 0.96; caixaRolos.userData.casca = true; g.add(caixaRolos);
  for (const x of [-0.42, 0.42]) for (const z of [-0.32, 0.32]) {
    const pe = cilindro(0.032, 0.035, 0.12, 'ferro', null, 8); pe.position.set(x, 0.06, z); g.add(pe);
  }
  const yTrem = 1.04;
  const tremonha = torno([[0.16, 0], [0.46, 0.46], [0.49, 0.48], [0.45, 0.48], [0.15, 0.01]], 'inox', null, 4);
  tremonha.rotation.y = Math.PI / 4;
  tremonha.position.y = yTrem;
  tremonha.userData.casca = true;
  g.add(tremonha);

  const r = rolos({ n: 2, raio: 0.115, comprimento: 0.56, getLigado, getGap, chave: 'inox' });
  r.position.y = 0.95; r.rotation.y = Math.PI / 2; g.add(r);

  // Manípulos laterais de latão para regulagem de folga dos rolos
  for (const sx of [-1, 1]) {
    const eixoAj = cilindro(0.02, 0.02, 0.16, 'latao', null, 10);
    eixoAj.rotation.z = Math.PI / 2;
    eixoAj.position.set(sx * 0.48, 0.95, 0);
    g.add(eixoAj);
    const vol = malha(new THREE.TorusGeometry(0.065, 0.014, 8, 16), 'plasticoEscuro');
    vol.rotation.y = Math.PI / 2;
    vol.position.set(sx * 0.56, 0.95, 0);
    g.add(vol);
  }

  // Leito piramidal de malte ESTRITAMENTE contido dentro das 4 paredes inclinadas da tremonha (zero vazamento!)
  // Na altura dy = 0.04..0.34, R_trem(dy) = 0.16 + (dy/0.46)*0.30 → R_bed < R_trem - 0.025 em toda a altura!
  const leitoMalte = malha(new THREE.CylinderGeometry(0.355, 0.142, 0.28, 4), 'palha', 0xd6b05c);
  leitoMalte.rotation.y = Math.PI / 4;
  leitoMalte.position.y = yTrem + 0.19;
  g.add(leitoMalte);

  // 72 grãos de cevada/malte texturizados estritamente dentro do quadrado interno (meia-largura segura 0.215 m < parede 0.268 m!)
  const nGraos = 72;
  const geoGrao = new THREE.SphereGeometry(0.014, 7, 5);
  geoGrao.scale(1.55, 0.7, 0.82);
  const instGraos = new THREE.InstancedMesh(geoGrao, material('palha', undefined, 0xe2c06e), nGraos);
  instGraos.castShadow = false;
  instGraos.userData.ignorarRaio = true;
  g.add(instGraos);
  const semGraos = Array.from({ length: nGraos }, (_, i) => {
    const rx = ((i * 37 + 13) % 100) / 100 * 2 - 1;
    const rz = ((i * 73 + 29) % 100) / 100 * 2 - 1;
    return { nx: rx * 0.86, nz: rz * 0.86, ang: (i * 1.37) % TAU, fase: (i * 0.19) % 1 };
  });
  const dummyM = new THREE.Object3D();
  const posicionarGraos = (t, ligado) => {
    const dyBase = 0.335;
    const meiaLarg = (0.16 + (dyBase / 0.46) * 0.3) * Math.SQRT1_2 - 0.045; // ≈ 0.222 m estritamente dentro da parede!
    for (let i = 0; i < nGraos; i++) {
      const sG = semGraos[i];
      const pull = ligado ? ((t * 0.35 + sG.fase) % 1) * 0.12 : 0;
      const esc = 1 - pull;
      const px = sG.nx * meiaLarg * esc;
      const pz = sG.nz * meiaLarg * esc;
      const rNorm = Math.min(1, Math.hypot(sG.nx, sG.nz) * esc);
      // Superfície côncava de escoamento (funil natural no centro quando o moinho está ligado!)
      const py = yTrem + dyBase - 0.036 * (1 - rNorm) + Math.sin(i * 2.1) * 0.008 - (ligado ? pull * 0.05 : 0);
      dummyM.position.set(px, py, pz);
      dummyM.rotation.set(0.2 * Math.sin(i), sG.ang + (ligado ? t * 0.6 : 0), 0.15 * Math.cos(i));
      dummyM.scale.setScalar(0.85 + (i % 4) * 0.1);
      dummyM.updateMatrix();
      instGraos.setMatrixAt(i, dummyM.matrix);
    }
    instGraos.instanceMatrix.needsUpdate = true;
  };
  posicionarGraos(0, false);

  const bica = caixa(0.34, 0.04, 0.42, 'inox'); bica.position.set(0, 0.64, 0.46); bica.rotation.x = 0.45; g.add(bica);
  const balde = cilindro(0.31, 0.25, 0.44, 'plasticoTranslucido', null, 24); balde.position.set(0, 0.22, 0.78); g.add(balde);
  const malteMoido = cilindro(0.28, 0.24, 0.22, 'palha', 0xe5ca7e, 20); malteMoido.position.set(0, 0.12, 0.78); g.add(malteMoido);
  const saco = sacoInsumo({ nome: 'Malte Pilsen', escala: 0.92 });
  saco.position.set(-0.98, 0, 0.22);
  g.add(saco);

  g.add(gotejamento({ de: V(0, 0.78, 0.25), ate: V(0, 0.36, 0.74), getAtivo: getLigado, getCor: () => 0xd9b866, n: 10 }));
  aoAtualizar(g, (anim) => {
    const on = !!getLigado();
    if (on) posicionarGraos(anim?.t ?? 0, true);
  });
  clicavel(g, maquina, null, 'Moinho');
  return g;
}

/** Gera textura procedural de tambor inox perfurado para a desengaçadeira. */
let texPerfDesengCache = null;
function texPerfDeseng() {
  if (texPerfDesengCache || typeof document === 'undefined') return texPerfDesengCache;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 128);
  // Faixas longitudinais metálicas + matriz regular de furos circulares de desengace
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 256, 8);
  ctx.fillRect(0, 120, 256, 8);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 16; col++) {
      const cx = (col + (row % 2) * 0.5) * 16 + 4;
      const cy = 18 + row * 18;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx % 256, cy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  texPerfDesengCache = tex;
  return tex;
}

/** Casco de chapa dobrada: a garganta inferior também é vazada e encaixa no dreno. */
function tremonhaMosto() {
  const g = grupo('Tremonha coletora aberta');
  const arr = [];
  const anel = (x,z,y,cz) => arr.push(-x,y,cz-z, x,y,cz-z, x,y,cz+z, -x,y,cz+z);
  anel(.602,.304,.540,.005);
  anel(.127,.073,.397,.160);
  anel(.111,.057,.397,.160);
  anel(.585,.287,.540,.005);
  const faces = [];
  const quad = (a,b,c,d) => faces.push(a,b,c,a,c,d);
  for (let i=0;i<4;i++) {
    const n=(i+1)%4;
    quad(i,n,n+4,i+4);       // faces externas
    quad(i+12,i+8,n+8,n+12); // faces internas
    quad(i,i+12,n+12,n);     // borda superior, sem travessa sobre a cavidade
    quad(i+4,n+4,n+8,i+8);   // borda da garganta
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
  geo.setIndex(faces);
  const casco = geo.toNonIndexed();
  geo.dispose();
  casco.computeVertexNormals();
  const corpo = malha(casco,'inox',0xa7b8bf);
  corpo.name = 'Casco vazado da calha do mosto';
  g.add(corpo);
  for (const sx of [-1,1]) for (const sz of [-1,1]) {
    const fixador = caixa(.110,.034,.064,'inoxEscuro');
    fixador.position.set(sx*.613,.516,sz*.259);
    g.add(fixador);
  }
  return g;
}

/** Desengaçadeira-esmagadora vitivinícola refinada: tremonha com rosca sem-fim, tambor perfurado contrarrotativo visível sob capô com visor,
 *  eixo batedor helicoidal com pontas emborrachadas, par de rolos esmagadores, cuba de mosto com visor de fluxo e ejeção animada de engaços em caixa! */
export function desengacadeira({ getLigada, getCorUva = () => 0x3b1846, maquina = 'desengacadeira' }) {
  const g = grupo('Desengaçadeira', maquina);
  const yTrem = 1.24;

  // 1) Estrutura tubular inox robusta com 4 pés flangeados, travessas e painel elétrico IP65 lateral!
  for (const sx of [-0.66, 0.66]) for (const sz of [-0.36, 0.36]) {
    const p = cilindro(0.036, 0.038, 1.02, 'inoxEscuro', null, 12);
    p.position.set(sx, 0.51, sz); g.add(p);
    const sap = cilindro(0.056, 0.06, 0.024, 'borracha', null, 12);
    sap.position.set(sx, 0.012, sz); g.add(sap);
  }
  for (const sz of [-0.36, 0.36]) {
    const trav = cilindro(0.02, 0.02, 1.32, 'inoxEscuro', null, 10);
    trav.rotation.z = Math.PI / 2; trav.position.set(0, 0.16, sz); g.add(trav);
  }
  for (const sx of [-0.66, 0.66]) {
    const travZ = cilindro(0.02, 0.02, 0.72, 'inoxEscuro', null, 10);
    travZ.rotation.x = Math.PI / 2; travZ.position.set(sx, 0.16, 0); g.add(travZ);
  }
  // Quadro elétrico inox lateral com botões START/STOP e LED piloto
  const painelD = caixa(0.18, 0.28, 0.12, 'inox');
  painelD.position.set(-0.76, 1.18, 0.34); g.add(painelD);
  const btOnD = cilindro(0.018, 0.018, 0.018, 'plastico', 0x16a34a, 12);
  btOnD.rotation.x = Math.PI / 2; btOnD.position.set(-0.8, 1.22, 0.405); g.add(btOnD);
  const btOffD = cilindro(0.018, 0.018, 0.018, 'plasticoVermelho', 0xdc2626, 12);
  btOffD.rotation.x = Math.PI / 2; btOffD.position.set(-0.72, 1.22, 0.405); g.add(btOffD);
  const ledDes = esfera(0.014, 'ledOff');
  ledDes.position.set(-0.76, 1.13, 0.405); g.add(ledDes);

  // 2) Tremonha trapezoidal inox com borda dobrada + rosca sem-fim alimentadora giratória na garganta!
  const tremonha = torno([[0.34, 0], [0.7, 0.45], [0.73, 0.47], [0.69, 0.47], [0.33, 0.01]], 'inox', null, 4);
  tremonha.geometry.rotateY(Math.PI / 4);
  tremonha.scale.set(1.24, 1, 0.84);
  tremonha.position.y = yTrem;
  tremonha.userData.casca = true;
  g.add(tremonha);

  const heliceG = new THREE.Group();
  heliceG.position.set(0, yTrem + 0.05, 0);
  g.add(heliceG);
  const eixoHel = cilindro(0.024, 0.024, 0.68, 'inoxEscuro', null, 12);
  eixoHel.rotation.z = Math.PI / 2;
  heliceG.add(eixoHel);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const paH = caixa(0.045, 0.14, 0.012, 'inox');
    paH.position.set(-0.28 + i * 0.08, Math.cos(a) * 0.025, Math.sin(a) * 0.025);
    paH.rotation.set(a, 0, 0.35);
    heliceG.add(paH);
  }

  // 3) Carcaça cilíndrica com janela panorâmica superior/frontal + TAMBOR PERFURADO contrarrotativo + EIXO BATEDOR helicoidal!
  const yCil = 0.96;
  // Metade traseira fechada em inox + janelão de acrílico/vidro frontal para ver o tambor perfurado e os batedores!
  const capoTras = malha(new THREE.CylinderGeometry(0.35, 0.35, 1.46, 26, 1, true, Math.PI * 0.85, Math.PI * 1.3), 'inox');
  capoTras.rotation.z = Math.PI / 2; capoTras.position.y = yCil; capoTras.userData.casca = true; g.add(capoTras);
  const capoVisor = malha(new THREE.CylinderGeometry(0.352, 0.352, 1.36, 22, 1, true, -Math.PI * 0.12, Math.PI * 0.92), 'vidro');
  capoVisor.rotation.z = Math.PI / 2; capoVisor.position.y = yCil; capoVisor.userData.ignorarRaio = true; g.add(capoVisor);
  for (const x of [-0.73, 0.73]) {
    const fl = cilindro(0.365, 0.365, 0.036, 'inoxEscuro', null, 28);
    fl.rotation.z = Math.PI / 2; fl.position.set(x, yCil, 0); g.add(fl);
  }
  // Tambor perfurado interno giratório (textura de furos circulares reais!)
  const matPerf = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0, map: texPerfDeseng(), roughness: 0.32, metalness: 0.78, side: THREE.DoubleSide,
  });
  const tamborPerf = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 1.38, 28, 1, true), matPerf);
  tamborPerf.rotation.z = Math.PI / 2; tamborPerf.position.y = yCil; g.add(tamborPerf);

  // Eixo batedor interno com 16 palhetas helicoidais com ponteira de borracha alimentícia
  const eixo = new THREE.Group(); eixo.position.y = yCil; g.add(eixo);
  const h = cilindro(0.03, 0.03, 1.54, 'inox', null, 14); h.rotation.z = Math.PI / 2; eixo.add(h);
  for (let i = 0; i < 16; i++) {
    const pG = new THREE.Group();
    pG.position.x = -0.62 + i * 0.082;
    pG.rotation.x = i * 0.72;
    const hasteP = cilindro(0.009, 0.011, 0.22, 'inox', null, 8);
    hasteP.position.y = 0.11;
    pG.add(hasteP);
    const pontaB = caixa(0.042, 0.052, 0.018, 'borracha');
    pontaB.position.y = 0.22;
    pontaB.rotation.y = 0.35;
    pG.add(pontaB);
    eixo.add(pG);
  }

  // 4) Par de rolos esmagadores inferiores + tremonha coletora de mosto + visor de fluxo + cuba coletora frontal!
  const rolosEsmag = rolos({ n: 2, raio: 0.072, comprimento: 1.05, getLigado: getLigada, getGap: () => 0.35, chave: 'inoxEscovado' });
  rolosEsmag.position.set(0, 0.64, 0);
  rolosEsmag.rotation.y = Math.PI / 2;
  g.add(rolosEsmag);

  // A saída dos rolos cai dentro da calha; só depois o mosto segue pelo tubo à cuba aberta.
  g.add(tremonhaMosto());
  const mostoPisc = cilindro(.127,.127,.009,'liquido',getCorUva(),18);
  mostoPisc.scale.z = .545;
  mostoPisc.position.set(0,.423,.144);
  mostoPisc.name = 'Mosto na garganta da calha';
  mostoPisc.visible = false;
  g.add(mostoPisc);
  const dreno = caixa(.26,.044,.160,'inoxEscuro');
  dreno.position.set(0,.38,.160); g.add(dreno);
  const bicaMosto = cilindro(.047,.047,.277,'inox',null,14);
  bicaMosto.rotation.x = Math.PI/2; bicaMosto.position.set(0,.376,.362); g.add(bicaMosto);
  const visorFluxo = cilindro(.052,.052,.146,'vidro',null,16);
  visorFluxo.rotation.x = Math.PI/2; visorFluxo.position.set(0,.376,.568); g.add(visorFluxo);
  const fluxoInt = cilindro(.033,.033,.135,'liquido',getCorUva(),12);
  fluxoInt.rotation.x = Math.PI/2; fluxoInt.position.set(0,.376,.568); fluxoInt.visible=false; g.add(fluxoInt);
  const cotovMosto = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    V(0,.376,.633),V(0,.373,.671),V(0,.357,.688)
  ]),8,.044,10,false),'inox');
  g.add(cotovMosto);
  const flocos = gotejamento({de:V(0,.582,.016),ate:V(0,.428,.136),getAtivo:getLigada,getCor:getCorUva,n:12,nome:'Material dos rolos → calha aberta'});
  g.add(flocos);

  // Cuba inox coletora de mosto esmagado com anel de ondulação animado
  const cubaMosto = torno([[0, 0.004], [0.24, 0.004], [0.28, 0.34], [0.265, 0.34], [0.228, 0.018], [0, 0.018]], 'inox', null, 26);
  cubaMosto.name = 'Cuba de coleta aberta';
  cubaMosto.position.set(0,0,.756); g.add(cubaMosto);
  const liqCubaM = cilindro(.245,.225,.18,'liquido',getCorUva(),22);
  liqCubaM.name = 'Nível de mosto na cuba de coleta';
  liqCubaM.position.set(0,.11,.756); g.add(liqCubaM);
  const ondaCubaM = malha(new THREE.TorusGeometry(.05,.005,6,20),'liquido',0xfce7f3);
  ondaCubaM.rotation.x = Math.PI/2; ondaCubaM.position.set(0,.205,.696);
  ondaCubaM.userData.ignorarRaio=true; ondaCubaM.visible=false; g.add(ondaCubaM);
  let hCubaM = .11+.48*.14;
  const fimGotasCuba = V(0,.022+hCubaM,.698);
  g.add(gotejamento({de:V(0,.344,.698),ate:fimGotasCuba,getAtivo:getLigada,getCor:getCorUva,n:10,nome:'Mosto da bica → cuba de coleta'}));

  // 5) Motor elétrico aletado + protetor de correia + pedestal apoiado ao piso
  const motor = cilindro(0.14, 0.14, 0.34, 'pintura', 0x1e5686, 18);
  motor.rotation.z = Math.PI / 2; motor.position.set(-0.96, yCil, 0); g.add(motor);
  for (let i = 0; i < 6; i++) {
    const al = malha(new THREE.TorusGeometry(0.145, 0.008, 6, 18), 'pintura', 0x164268);
    al.rotation.y = Math.PI / 2; al.position.set(-1.08 + i * 0.048, yCil, 0); g.add(al);
  }
  const protCorr = caixa(0.09, 0.44, 0.22, 'plasticoAmarelo', 0xd97706);
  protCorr.position.set(-0.77, yCil - 0.1, 0); g.add(protCorr);
  const baseMotD = caixa(0.38, 0.05, 0.28, 'ferro'); baseMotD.position.set(-0.96, 0.79, 0); g.add(baseMotD);
  const maoMotD = caixa(0.06, 0.79, 0.07, 'inoxEscuro'); maoMotD.position.set(-1.02, 0.395, 0); g.add(maoMotD);

  // 6) Leito de uvas + 48 bagas + cachos descendo suavemente pela tremonha (ZERO vazamento fora das paredes!)
  const geoLeitoUva = new THREE.CylinderGeometry(0.52, 0.29, 0.2, 4);
  geoLeitoUva.rotateY(Math.PI / 4);
  const leitoUva = malha(geoLeitoUva, 'uvaTinta', getCorUva());
  leitoUva.scale.set(1.24, 1, 0.84);
  leitoUva.position.y = yTrem + 0.15;
  g.add(leitoUva);

  const uvas = new THREE.Group(); g.add(uvas);
  const corBaseU = new THREE.Color(getCorUva());
  const semUvas = [];
  for (let i = 0; i < 19; i++) {
    const col = corBaseU.clone().offsetHSL(((i % 5) - 2) * 0.012, 0, ((i % 3) - 1) * 0.045).getHex();
    const u = esfera(0.034, 'uvaTinta', col);
    const nx = (((i * 29 + 7) % 100) / 100 * 2 - 1) * 0.82;
    const nz = (((i * 61 + 19) % 100) / 100 * 2 - 1) * 0.82;
    const dyRep = 0.27 + (i % 4) * 0.034;
    semUvas.push({ mesh: u, nx, nz, dyRep, fase: (i * 0.067) % 1 });
    uvas.add(u);
  }
  const cachosEntrada = Array.from({ length: 7 }, (_, i) => {
    const cacho = criarCachoUva(corBaseU.g > corBaseU.r && corBaseU.g > corBaseU.b, i, true);
    cacho.scale.setScalar(1.18 + (i % 3) * .13);
    cacho.rotation.set((i - 3) * .13, i * 2.4, ((i % 3) - 1) * .24);
    uvas.add(cacho);
    return cacho;
  });
  const limitesTrem = (dy) => {
    const R = 0.34 + (Math.max(0, Math.min(0.45, dy)) / 0.45) * 0.36;
    const rIn = R * Math.SQRT1_2;
    return [Math.max(0.05, rIn * 1.24 - 0.055), Math.max(0.04, rIn * 0.84 - 0.055)];
  };
  const atualizarUvas = (t, on) => {
    for (let i = 0; i < semUvas.length; i++) {
      const sU = semUvas[i];
      const prog = on ? ((t * 0.48 + sU.fase) % 1) : 0;
      const dy = on ? 0.38 * (1 - prog) + 0.07 * prog : sU.dyRep;
      const [maxX, maxZ] = limitesTrem(dy);
      const pux = on ? (1 - prog * 0.35) : 1;
      sU.mesh.position.set(sU.nx * maxX * pux, yTrem + dy, sU.nz * maxZ * pux);
    }
    cachosEntrada.forEach((cacho, i) => {
      const prog = on ? (t * .42 + i / cachosEntrada.length) % 1 : .13 + (i % 3) * .15;
      const dy = .49 - prog * .35;
      const [limX, limZ] = limitesTrem(dy);
      const ang = i * 2.39;
      cacho.position.set(Math.cos(ang) * (limX * .69), yTrem + dy, Math.sin(ang) * (limZ * .64));
      const escala = (1.18 + (i % 3) * .13) * (on ? Math.min(1, prog * 10 + .1, (1 - prog) * 10) : 1);
      cacho.scale.setScalar(escala);
      cacho.rotation.z = Math.sin(ang + (on ? t * 1.8 : 0)) * .32;
    });
  };
  atualizarUvas(0, false);

  // 7) Calha de descarga de engaços com abas laterais + caixa coletora + ANIMAÇÃO REAL de engaços deslizando e caindo!
  const calhaG = new THREE.Group();
  calhaG.position.set(0.98, 0.72, 0);
  calhaG.rotation.z = -0.38;
  g.add(calhaG);
  calhaG.add(caixa(0.58, 0.03, 0.42, 'inoxEscuro'));
  for (const sz of [-0.205, 0.205]) {
    const abaC = caixa(0.58, 0.09, 0.02, 'inox'); abaC.position.set(0, 0.05, sz); calhaG.add(abaC);
  }
  for (const sz of [-0.18, 0.18]) {
    const maoC = cilindro(0.015, 0.015, 0.66, 'inoxEscuro', null, 8);
    maoC.position.set(1.0, 0.33, sz); g.add(maoC);
  }
  // Caixa colheitadeira vazada de engaços no piso sob a ponta da calha
  const cxEng = new THREE.Group();
  cxEng.position.set(1.38, 0, 0);
  g.add(cxEng);
  const fCxE = caixa(0.54, 0.025, 0.56, 'plastico', 0x3f6212); fCxE.position.y = 0.0125; cxEng.add(fCxE);
  for (const sx of [-0.26, 0.26]) {
    const pCx = caixa(0.025, 0.34, 0.56, 'plastico', 0x4d7c0f); pCx.position.set(sx, 0.18, 0); cxEng.add(pCx);
  }
  for (const sz of [-0.27, 0.27]) {
    const pCx = caixa(0.52, 0.34, 0.025, 'plastico', 0x4d7c0f); pCx.position.set(0, 0.18, sz); cxEng.add(pCx);
  }
  const monteEng = esfera(0.22, 'colmo', 0x5c6b22);
  monteEng.scale.set(1.05, 0.55, 1.05);
  monteEng.position.set(0, 0.11, 0);
  cxEng.add(monteEng);

  const criarEngaco = () => {
    const eg = new THREE.Group();
    const troncoE = cilindro(0.008, 0.011, 0.24, 'colmo', 0x6b7a2a, 6);
    troncoE.rotation.z = Math.PI / 2;
    eg.add(troncoE);
    for (const [rx, rz] of [[-0.06, 0.04], [-0.01, -0.045], [0.05, 0.038]]) {
      const ramo = cilindro(0.0045, 0.0065, 0.1, 'colmo', 0x778832, 5);
      ramo.position.set(rx, 0, rz);
      ramo.rotation.set(rz > 0 ? 0.85 : -0.85, 0, Math.PI / 3);
      eg.add(ramo);
    }
    return fundirPorMaterial(eg);
  };
  const engAtivos = [];
  for (let i = 0; i < 6; i++) {
    const eg = criarEngaco();
    eg.userData = { fase: i / 6, zOff: ((i % 3) - 1) * 0.11 };
    g.add(eg);
    engAtivos.push(eg);
  }
  for (let i = 0; i < 6; i++) {
    const egP = criarEngaco();
    egP.position.set(1.24 + (i % 3) * 0.13, 0.16 + Math.floor(i / 3) * 0.055, ((i % 3) - 1) * 0.13);
    egP.rotation.set(0.25 * i, i * 0.8, 0.2);
    g.add(egP);
  }

  for (const p of [eixo, heliceG, calhaG, cxEng]) fundirPorMaterial(p); // giram ou ficam parados como um corpo só

  let fase = 0;
  const girarMotor = comInercia(1.4, 3.2);
  let nivelMosto = 0.48;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const on = !!getLigada();
    fase = girarMotor(on ? 7.5 : 0, anim);
    if (anim?.frameFixo != null && on) fase = t * 7.5;
    eixo.rotation.x = fase;
    tamborPerf.rotation.x = -fase * 0.22; // tambor perfurado gira em sentido contrário mais lento!
    heliceG.rotation.x = fase * 0.55;
    atualizarUvas(t, on);

    const kLed = on ? 'led' : 'ledOff';
    if (ledDes.userData.matKey !== kLed) { ledDes.material = material(kLed); ledDes.userData.matKey = kLed; }

    // Engaços deslizando continuamente pela calha inclinada (-0.38 rad) e caindo na caixa coletora!
    engAtivos.forEach((eg, i) => {
      const p = on ? ((t * 0.52 + eg.userData.fase) % 1) : (0.15 + i * 0.12);
      const x = 0.72 + p * 0.66;
      const yCalha = 0.84 - (x - 0.72) * Math.tan(0.38);
      const queda = p > 0.76 ? Math.pow((p - 0.76) / 0.24, 2) * 0.36 : 0;
      eg.position.set(x, yCalha - queda, eg.userData.zOff);
      eg.rotation.set(on ? t * 2.2 + i : 0.3 * i, i * 0.7, -0.38 - (p > 0.74 ? (p - 0.74) * 2.8 : 0));
      eg.visible = on || i < 3;
    });

    // Ondulação do mosto + elevação suave na cuba coletora
    fluxoInt.visible = on;
    mostoPisc.visible = on;
    ondaCubaM.visible = on;
    if (on) {
      nivelMosto = Math.min(1, nivelMosto + dt * 0.05);
      const uO = (t * 1.4) % 1;
      ondaCubaM.scale.setScalar(0.45 + uO * 2.8);
      mostoPisc.position.y = .423 + Math.sin(t*7)*.003;
    }
    hCubaM = .11+nivelMosto*.14;
    fimGotasCuba.y = .022+hCubaM;
    liqCubaM.scale.y = hCubaM / 0.18;
    liqCubaM.position.y = 0.02 + hCubaM / 2;
    ondaCubaM.position.y = 0.025 + hCubaM;
  });
  clicavel(g, maquina, null, 'Desengaçadeira');
  return g;
}

/** Prensa de cesto de aduelas de carvalho com cintas de ferro rebitadas, catraca, fuso e bica de drenagem. */
export function prensa({ getCurso, getAtiva, getCor = () => 0xd7d08a, maquina = 'prensa' }) {
  const g = grupo('Prensa de cesto', maquina);
  // Tripé/base elevada + bandeja coletora de inox com borda e bica
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const pe = caixa(0.08, 0.48, 0.08, 'ferro');
    pe.position.set(Math.cos(a) * 0.62, 0.24, Math.sin(a) * 0.62);
    g.add(pe);
  }
  const base = cilindro(0.76, 0.76, 0.11, 'inox', null, 32); base.position.y = 0.5; g.add(base);
  const bordaB = malha(new THREE.TorusGeometry(0.75, 0.025, 8, 32), 'inoxEscuro');
  bordaB.rotation.x = Math.PI / 2; bordaB.position.y = 0.56; g.add(bordaB);
  const bica = caixa(0.24, 0.05, 0.24, 'inox'); bica.position.set(0.82, 0.48, 0); bica.rotation.z = -0.18; g.add(bica);
  const balde = cilindro(0.24, 0.2, 0.36, 'inox', null, 20); balde.position.set(1.02, 0.18, 0); g.add(balde);

  // Cesto de aduelas de carvalho + 2 cintas metálicas externas
  const cesto = new THREE.Group(); cesto.position.y = 0.56; g.add(cesto);
  for (let i = 0; i < 28; i++) {
    const s = caixa(0.058, 0.92, 0.032, 'madeira');
    const a = (i / 28) * TAU;
    s.position.set(Math.cos(a) * 0.55, 0.46, Math.sin(a) * 0.55);
    s.rotation.y = -a;
    s.userData.casca = true;
    cesto.add(s);
  }
  for (const yc of [0.22, 0.72]) {
    const cinta = malha(new THREE.TorusGeometry(0.575, 0.02, 8, 32), 'ferro');
    cinta.rotation.x = Math.PI / 2;
    cinta.position.y = yc;
    cesto.add(cinta);
  }

  const bagaco = cilindro(0.5, 0.5, 0.72, 'uvaTinta', 0x6b5a2a, 24); bagaco.position.y = 0.92; g.add(bagaco);
  const fuso = cilindro(0.048, 0.048, 1.85, 'ferro', null, 14); fuso.position.y = 1.5; g.add(fuso);
  // Cabeçote catraca + placa prensadora que descem com o curso
  const cab = new THREE.Group(); g.add(cab);
  const placa = cilindro(0.51, 0.51, 0.08, 'madeira', null, 24); cab.add(placa);
  const calco = caixa(0.75, 0.09, 0.14, 'madeiraClara'); calco.position.y = 0.09; cab.add(calco);
  const catraca = cilindro(0.14, 0.16, 0.16, 'pinturaVermelha', 0xa82e26, 16); catraca.position.y = 0.2; cab.add(catraca);
  const barra = cilindro(0.022, 0.022, 0.95, 'ferro', null, 8); barra.rotation.z = Math.PI / 2; barra.position.set(0.32, 0.22, 0); cab.add(barra);

  const travessa = caixa(1.48, 0.12, 0.16, 'ferro'); travessa.position.y = 2.34; g.add(travessa);
  for (const x of [-0.7, 0.7]) { const p = caixa(0.1, 1.9, 0.1, 'ferro'); p.position.set(x, 1.42, 0); g.add(p); }
  g.add(gotejamento({ de: V(0.92, 0.45, 0), ate: V(1.02, 0.22, 0), getAtivo: getAtiva, getCor }));

  aoAtualizar(g, () => {
    const c = Math.max(0, Math.min(1, getCurso()));
    cab.position.y = 1.48 - c * 0.55;
    bagaco.scale.y = 1 - c * 0.6;
    bagaco.position.y = 0.58 + (0.72 * (1 - c * 0.6)) / 2;
  });
  clicavel(g, maquina, null, 'Prensa');
  return g;
}

// ---------- Auxiliares de frutas, cachos, caixas vazadas e feixes detalhados para a balança ----------
let geoMacaCache = null;
function geoMaca() {
  if (geoMacaCache) return geoMacaCache;
  // Perfil autêntico de maçã (cálice inferior côncavo → bochecha → ombro largo → cavidade superior do cabinho!)
  const pts = [
    [0, 0.006], [0.011, 0.002], [0.024, 0.007], [0.036, 0.022], [0.042, 0.042],
    [0.04, 0.06], [0.03, 0.074], [0.016, 0.077], [0.007, 0.071], [0, 0.067],
  ];
  geoMacaCache = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 18);
  return geoMacaCache;
}

let geoLimaoCache = null;
function geoLimao() {
  if (geoLimaoCache) return geoLimaoCache;
  // Perfil autêntico de limão siciliano com pontas cônicas características
  const pts = [
    [0, 0], [0.008, 0.005], [0.022, 0.017], [0.03, 0.036], [0.031, 0.052],
    [0.024, 0.069], [0.01, 0.08], [0.004, 0.086], [0, 0.089],
  ];
  geoLimaoCache = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 16);
  return geoLimaoCache;
}

function folhaFruta(cor = 0x3b7d2b, esc = 1) {
  const f = esfera(0.024 * esc, 'folha', cor);
  f.scale.set(1.55, 0.16, 0.72);
  return f;
}

/** Caixa de colheita verdadeiramente oca/vazada (ripas de madeira ou caixote agrícola ventilado com alças). */
function criarCaixaColheita(estilo = 'plastico', cor = 0x266494) {
  const g = new THREE.Group();
  const W = 0.54, H = 0.22, D = 0.38;
  const ch = estilo === 'madeira' ? 'madeiraClara' : 'plasticoAzul';
  const c = estilo === 'madeira' ? 0xc29558 : cor;
  // Fundo ripado (4 tábuas espaçadas)
  for (let i = 0; i < 4; i++) {
    const tab = caixa(W - 0.02, 0.014, 0.072, ch, c);
    tab.position.set(0, 0.007, -0.135 + i * 0.09);
    g.add(tab);
  }
  // 4 cantoneiras estruturais
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cant = caixa(0.032, H, 0.032, ch, c);
    cant.position.set(sx * (W / 2 - 0.016), H / 2, sz * (D / 2 - 0.016));
    g.add(cant);
  }
  // 3 ripas horizontais nas paredes longas (com frestas de ventilação reais!)
  for (const sz of [-1, 1]) {
    for (const yr of [0.038, 0.115, 0.192]) {
      const rip = caixa(W, yr > 0.16 ? 0.042 : 0.036, 0.018, ch, c);
      rip.position.set(0, yr, sz * (D / 2 - 0.009));
      g.add(rip);
    }
  }
  // Paredes laterais curtas com abertura de pega (alça)
  for (const sx of [-1, 1]) {
    const inf = caixa(0.018, 0.085, D, ch, c);
    inf.position.set(sx * (W / 2 - 0.009), 0.056, 0);
    g.add(inf);
    const supE = caixa(0.018, 0.055, 0.1, ch, c);
    supE.position.set(sx * (W / 2 - 0.009), 0.185, -D / 2 + 0.05);
    g.add(supE);
    const supD = supE.clone(); supD.position.z = D / 2 - 0.05; g.add(supD);
    const alca = caixa(0.022, 0.022, D, ch, c);
    alca.position.set(sx * (W / 2 - 0.009), H - 0.011, 0);
    g.add(alca);
  }
  // A carga se apoia no piso; as aberturas permanecem livres nas laterais.
  const madeira=estilo==='madeira';
  const pomo=new THREE.Object3D();
  const pontos=[];
  if(madeira) {
    for(const sx of [-1,1])for(const sz of [-1,1])for(const y of [.038,.115,.192])
      pontos.push([sx*(W/2-.030),y,sz*(D/2+.0008),sz]);
    const pinos=new THREE.InstancedMesh(new THREE.CylinderGeometry(.004,.004,.003,7),material('inoxEscuro'),pontos.length);
    for(const [i,[x,y,z,sz]] of pontos.entries()){
      pomo.position.set(x,y,z);pomo.rotation.set(sz*Math.PI/2,0,0);pomo.updateMatrix();
      pinos.setMatrixAt(i,pomo.matrix);
    }
    g.add(pinos);
  } else {
    const reforcos=new THREE.InstancedMesh(new THREE.BoxGeometry(.014,.164,.022),material(ch,undefined,c),8);
    let i=0;
    for(const sz of [-1,1])for(const x of [-.185,-.065,.065,.185]){
      pomo.position.set(x,.113,sz*(D/2-.007));pomo.rotation.set(0,0,x<0?.079:-.079);pomo.updateMatrix();
      reforcos.setMatrixAt(i++,pomo.matrix);
    }
    reforcos.instanceMatrix.needsUpdate=true;g.add(reforcos);
  }
  return g;
}

/** Cacho piramidal exuberante de uvas (18 bagas em 3 tons naturais + engaço lenhoso + folha de videira). */
function criarCachoUva(branca = false, seed = 0, folhas = false) {
  const g = new THREE.Group();
  const paleta = branca
    ? [0xb8cc48, 0xcad662, 0x9db43a, 0xd4df72]
    : [0x2e1342, 0x451c5c, 0x572252, 0x38194c];
  const matCh = branca ? 'uvaBranca' : 'uvaTinta';
  // Ráquis/pedúnculo verde-amadeirado no topo do cacho
  const ped = cilindro(0.005, 0.007, 0.065, 'colmo', 0x627428, 6);
  ped.position.set(0, 0.052, -0.025);
  ped.rotation.set(0.55, 0, 0.2);
  g.add(ped);
  // 18 bagas empilhadas em camadas cônicas compactas
  const camadas = [
    { y: 0.036, n: 6, r: 0.032 },
    { y: 0.015, n: 6, r: 0.026 },
    { y: -0.006, n: 4, r: 0.018 },
    { y: -0.022, n: 2, r: 0.009 },
  ];
  let k = 0;
  for (const cm of camadas) {
    for (let i = 0; i < cm.n; i++) {
      const a = (i / cm.n) * TAU + cm.y * 14 + seed;
      const b = esfera(0.0155 + ((k + seed) % 3) * 0.0018, matCh, paleta[(k + seed) % paleta.length]);
      b.position.set(Math.cos(a) * cm.r, cm.y, Math.sin(a) * cm.r);
      g.add(b);
      k++;
    }
  }
  if (folhas) {
    const engaço = tubo([V(0,.107,-.026), V(.006,.062,-.01), V(-.002,.026,0), V(0,-.031,.001)], { raio: .005, chave: 'colmo', cor: 0x748846, flanges: false });
    g.add(engaço);
    for (const lado of [-1, 1]) {
      g.add(tubo([V(0,.069,-.013), V(lado*.026,.077,-.007), V(lado*.050,.090,.006)], { raio: .003, chave: 'colmo', cor: 0x64853f, flanges: false }));
      const contorno = new THREE.Shape();
      contorno.moveTo(0, 0);
      const lobos = [[-.018,.013],[-.039,.009],[-.045,.031],[-.056,.039],[-.032,.044],[-.034,.060],[-.015,.056],[0,.087],[.012,.064],[.029,.069],[.027,.051],[.051,.043],[.041,.029],[.035,.016],[.015,.018]];
      for (const [x,y] of lobos) contorno.lineTo(x,y);
      contorno.closePath();
      const folha = new THREE.Group();
      folha.position.set(lado*.05,.091,.006);
      folha.rotation.set(-1.00 + .17 * lado,.19,-lado*.85);
      folha.add(malha(new THREE.ShapeGeometry(contorno), 'folha', lado > 0 ? 0x70a246 : 0x477d35));
      folha.add(tubo([V(0,0,.001), V(0,.039,.001), V(0,.078,.001)], { raio: .0016, chave: 'colmo', cor: 0x9ab85f, flanges: false }));
      g.add(folha);
    }
  }
  return fundirPorMaterial(g);
}

/** Preenche uma caixa vazada com o tipo de fruta escolhido (uvas, maçãs esculpidas ou cítricos). */
function criarCaixaFrutas(tipo, idx = 0) {
  const isMadeira = tipo === 'macas' || tipo === 'citricos';
  const corCx = tipo === 'uvas_brancas' ? 0x2f7d4a : 0x246292;
  const cx = criarCaixaColheita(isMadeira ? 'madeira' : 'plastico', corCx);

  if (tipo === 'uvas' || tipo === 'uvas_brancas') {
    const branca = tipo === 'uvas_brancas';
    // Bagas em duas camadas ocupam a caixa sem tampar as frestas com um bloco opaco.
    const bagas=new THREE.InstancedMesh(new THREE.SphereGeometry(.023,8,6),
      material(branca?'uvaBranca':'uvaTinta',undefined,0xffffff),58);
    const baga=new THREE.Object3D();
    const tons=branca?[0x9db63d,0xb9cd61,0xc7d87a,0x8eab39]:[0x462153,0x59265a,0x3c2050,0x683962];
    for(let i=0;i<58;i++){
      const baixo=i<33, j=baixo?i:i-33, cols=baixo?11:9;
      baga.position.set(-.201+(j%cols)*(.402/(cols-1)) + (!baixo?.006:0),(baixo?.039:.075)+(i%5)*.0023,
        -.118+Math.floor(j/cols)*.111+((i*137)%17-8)*.0022);
      baga.scale.set(.94+(i%4)*.056,.90+(i%3)*.08,.95+(i%5)*.024);
      baga.rotation.set(i*.122,i*.38,i*.04);baga.updateMatrix();
      bagas.setMatrixAt(i,baga.matrix);bagas.setColorAt(i,new THREE.Color(tons[(i+idx)%tons.length]));
    }
    bagas.instanceMatrix.needsUpdate=true;cx.add(bagas);
    const posCachos = [
      [-0.15, 0.175, -0.07], [0.02, 0.195, -0.06], [0.16, 0.175, -0.05],
      [-0.1, 0.19, 0.07], [0.11, 0.185, 0.07],
    ];
    posCachos.forEach(([px, py, pz], ci) => {
      const cacho = criarCachoUva(branca, idx * 5 + ci);
      cacho.position.set(px, py, pz);
      cacho.rotation.set(0.35 + (ci % 2) * 0.25, ci * 1.1 + idx, (ci - 2) * 0.18);
      cx.add(cacho);
    });
    for (let fl = 0; fl < 3; fl++) {
      const f = folhaFruta(0x41822c, 1.35);
      f.position.set(-0.18 + fl * 0.18, 0.215, fl % 2 ? 0.12 : -0.11);
      f.rotation.set(0.25, fl * 1.4, -0.2);
      cx.add(f);
    }
  } else if (tipo === 'macas') {
    const palMaca = [0xc9222b, 0xd83f2d, 0x7ab834, 0xb91c28, 0xe3a52e, 0x6ca82d];
    const slots = [
      [-0.18, 0.08, -0.09], [-0.06, 0.08, -0.09], [0.06, 0.08, -0.09], [0.18, 0.08, -0.09],
      [-0.18, 0.08, 0.07], [-0.06, 0.08, 0.07], [0.06, 0.08, 0.07], [0.18, 0.08, 0.07],
      [-0.14, 0.155, -0.02], [-0.02, 0.165, -0.04], [0.11, 0.16, -0.02],
      [-0.08, 0.162, 0.08], [0.05, 0.168, 0.07], [0.17, 0.15, 0.05],
    ];
    slots.forEach(([px, py, pz], mi) => {
      const mg = new THREE.Group();
      const corM = palMaca[(mi + idx * 2) % palMaca.length];
      const corpo = malha(geoMaca(), 'uvaTinta', corM);
      mg.add(corpo);
      const cabo = cilindro(0.0025, 0.0032, 0.022, 'madeira', 0x5c3a1e, 5);
      cabo.position.set(0.002, 0.078, 0);
      cabo.rotation.z = -0.22;
      mg.add(cabo);
      if (mi % 3 === 0) {
        const fl = folhaFruta(0x3f8a2c, 0.85);
        fl.position.set(0.018, 0.084, 0);
        fl.rotation.set(0.2, 0.5, 0.35);
        mg.add(fl);
      }
      mg.position.set(px, py, pz);
      mg.rotation.set(((mi % 3) - 1) * 0.22, mi * 0.9, ((mi % 2) ? 0.18 : -0.16));
      cx.add(mg);
    });
  } else {
    // Cítricos: laranjas-pêra esculpidas com cálice verde + limões sicilianos pontudos + folhas cítricas brilhantes!
    const palLar = [0xf27d16, 0xe86c0e, 0xf7941e, 0xeb7814];
    const palLim = [0xf4d224, 0xe8c418, 0x7cb82e];
    const slots = [
      [-0.18, 0.095, -0.09], [-0.06, 0.095, -0.09], [0.06, 0.095, -0.09], [0.18, 0.095, -0.09],
      [-0.18, 0.095, 0.07], [-0.06, 0.095, 0.07], [0.06, 0.095, 0.07], [0.18, 0.095, 0.07],
      [-0.14, 0.175, -0.03], [-0.01, 0.188, -0.02], [0.13, 0.178, -0.04],
      [-0.08, 0.18, 0.08], [0.06, 0.184, 0.07], [0.17, 0.165, 0.06],
    ];
    slots.forEach(([px, py, pz], ci) => {
      const ehLimao = (ci + idx) % 3 === 1;
      const fg = new THREE.Group();
      if (ehLimao) {
        const lim = malha(geoLimao(), 'uvaBranca', palLim[(ci + idx) % palLim.length]);
        lim.position.y = -0.042;
        fg.add(lim);
        fg.rotation.set(0.95, ci * 1.1, 0.45);
      } else {
        const lar = esfera(0.041, 'uvaBranca', palLar[(ci + idx) % palLar.length]);
        lar.scale.set(1.03, 0.92, 1.03);
        fg.add(lar);
        const cal = cilindro(0.007, 0.004, 0.006, 'folha', 0x3a6f24, 6);
        cal.position.y = 0.038;
        fg.add(cal);
        fg.rotation.set(((ci % 3) - 1) * 0.28, ci * 0.8, 0.15);
      }
      fg.position.set(px, py, pz);
      cx.add(fg);
    });
    for (let fl = 0; fl < 4; fl++) {
      const f = folhaFruta(0x2d6e24, 1.15);
      f.position.set(-0.17 + fl * 0.12, 0.22, fl % 2 ? 0.09 : -0.09);
      f.rotation.set(0.25, fl * 1.3, -0.15);
      cx.add(f);
    }
  }
  return fundirPorMaterial(cx);
}

/** Feixe amarrado de 13 colmos de cana-de-açúcar com nós cerosos, extremidades cortadas e cintas de sisal. */
function criarFeixeCana(idx = 0) {
  const g = new THREE.Group();
  const coresC = [0x8c9e3c, 0xa4b048, 0x768834, 0x9d9340];
  const comp = 1.06;
  const offsets = [
    [0, 0],
    [0.052, 0], [-0.052, 0], [0.026, 0.045], [-0.026, 0.045], [0.026, -0.045], [-0.026, -0.045],
    [0.095, 0.015], [-0.095, -0.015], [0.075, -0.042], [-0.075, 0.042], [0.01, 0.084], [-0.01, -0.084],
  ];
  offsets.forEach(([oz, oy], ci) => {
    const cg = new THREE.Group();
    const cor = coresC[(ci + idx) % coresC.length];
    const colmo = cilindro(0.022, 0.024, comp, 'colmo', cor, 8);
    colmo.rotation.z = Math.PI / 2;
    cg.add(colmo);
    for (const ox of [-0.32, 0, 0.32]) {
      const no = malha(new THREE.TorusGeometry(0.0245, 0.0042, 5, 8), 'ceraCana');
      no.rotation.y = Math.PI / 2;
      no.position.x = ox + ((ci % 3) - 1) * 0.03;
      cg.add(no);
    }
    // Miolo pálido nos topos recém-cortados
    for (const sx of [-1, 1]) {
      const corte = cilindro(0.019, 0.019, 0.004, 'palha', 0xece4b8, 8);
      corte.rotation.z = Math.PI / 2;
      corte.position.x = sx * (comp / 2);
      cg.add(corte);
    }
    cg.position.set(((ci % 3) - 1) * 0.025, oy + 0.115, oz);
    g.add(cg);
  });
  // 2 cintas de sisal amarrando firmemente o feixe
  for (const ax of [-0.28, 0.28]) {
    const amarra = malha(new THREE.TorusGeometry(0.116, 0.011, 7, 20), 'palha', 0xb68f52);
    amarra.rotation.y = Math.PI / 2;
    amarra.position.set(ax, 0.115, 0);
    g.add(amarra);
  }
  return g;
}

/** Balança de plataforma industrial com células de carga, guarda-corpo, indicador digital e frutas/cana/sacos detalhados. */
export function balanca({ getKg, maquina = 'balanca', carga = 'frutas', getCarga = null }) {
  const g = grupo('Balança de plataforma', maquina);
  const pl = caixa(1.44, 0.08, 1.44, 'inoxEscuro'); pl.position.y = 0.08; g.add(pl);
  const chapa = caixa(1.38, 0.02, 1.38, 'inox'); chapa.position.y = 0.13; g.add(chapa);
  // Frisos antiderrapantes sutis sobre a plataforma inox
  for (let i = -3; i <= 3; i++) {
    const fr = caixa(1.3, 0.004, 0.018, 'inoxEscuro');
    fr.position.set(0, 0.142, i * 0.18);
    g.add(fr);
  }
  // Guarda-corpo traseiro inox
  for (const x of [-0.64, 0.64]) {
    const pst = cilindro(0.018, 0.018, 0.56, 'inoxEscuro', null, 10);
    pst.position.set(x, 0.42, -0.66);
    g.add(pst);
  }
  for (const yb of [0.42, 0.68]) {
    const tr = cilindro(0.015, 0.015, 1.3, 'inoxEscuro', null, 10);
    tr.rotation.z = Math.PI / 2;
    tr.position.set(0, yb, -0.66);
    g.add(tr);
  }
  for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) {
    const pe = cilindro(0.045, 0.055, 0.05, 'borracha', null, 10); pe.position.set(x, 0.025, z); g.add(pe);
  }
  const col = cilindro(0.036, 0.042, 1.15, 'inox', null, 12); col.position.set(0.82, 0.62, -0.62); g.add(col);
  const bracoCol = caixa(0.24, 0.04, 0.06, 'inoxEscuro'); bracoCol.position.set(0.72, 0.09, -0.62); g.add(bracoCol);
  const ind = caixa(0.56, 0.32, 0.09, 'plasticoEscuro'); ind.position.set(0.82, 1.24, -0.62); g.add(ind);
  const vis = visorTexto({ w: 0.5, h: 0.25, fundo: '#0e2820', cor: '#74ffbc', linhas: () => ['Massa', `${round(getKg(), 1)} kg`] });
  vis.position.set(0.82, 1.24, -0.57); g.add(vis);

  const pilhasRoot = new THREE.Group(); g.add(pilhasRoot);
  const cachePilhas = new Map();

  const construirPilha = (modoRaw) => {
    const modo = modoRaw === 'caixas' ? 'frutas' : (modoRaw || 'frutas');
    if (cachePilhas.has(modo)) return cachePilhas.get(modo);
    const wrap = new THREE.Group();
    const itens = [];
    if (modo === 'cana') {
      const posFeixes = [
        [0, 0.145, -0.26], [0, 0.145, 0.02], [0, 0.145, 0.3],
        [0, 0.35, -0.12], [0, 0.35, 0.16],
        [0, 0.555, 0.02],
      ];
      posFeixes.forEach(([px, py, pz], i) => {
        const fx = criarFeixeCana(i);
        fx.position.set(px, py, pz);
        fx.rotation.y = ((i % 3) - 1) * 0.04;
        wrap.add(fx);
        itens.push(fx);
      });
    } else if (modo === 'sacos') {
      const palete = caixa(1.16, 0.07, 0.96, 'madeira');
      palete.position.set(0, 0.175, 0.04);
      wrap.add(palete);
      const posSacos = [
        [-0.28, 0.21, -0.18, 0.05], [0.28, 0.21, -0.18, -0.06],
        [-0.28, 0.21, 0.24, -0.04], [0.28, 0.21, 0.24, 0.07],
        [-0.24, 0.54, 0.03, 0.12], [0.26, 0.54, 0.03, -0.1],
      ];
      posSacos.forEach(([px, py, pz, ry], i) => {
        const sc = sacoInsumo({ nome: i % 2 ? 'Açúcar Cristal' : 'Malte Pilsen', escala: 0.62 });
        sc.position.set(px, py, pz);
        sc.rotation.y = ry;
        wrap.add(sc);
        itens.push(sc);
      });
    } else {
      // 6 caixas vazadas empilhadas (misto colorido de uvas + maçãs + cítricos, ou monotipo conforme a rota!)
      const ordemMisto = ['uvas', 'macas', 'citricos', 'uvas_brancas', 'macas', 'citricos'];
      const posCx = [
        [-0.31, 0.145, -0.2], [0.31, 0.145, -0.2],
        [-0.31, 0.145, 0.22], [0.31, 0.145, 0.22],
        [-0.29, 0.37, 0.02], [0.3, 0.37, 0.02],
      ];
      posCx.forEach(([px, py, pz], i) => {
        const tp = (modo === 'frutas' || modo === 'misto') ? ordemMisto[i] : modo;
        const cx = criarCaixaFrutas(tp, i);
        cx.position.set(px, py, pz);
        cx.rotation.y = ((i % 3) - 1) * 0.035;
        wrap.add(cx);
        itens.push(cx);
      });
    }
    wrap.userData.itens = itens;
    pilhasRoot.add(wrap);
    cachePilhas.set(modo, wrap);
    return wrap;
  };

  let modoAtual = null;
  const ativarModo = (mRaw) => {
    const alvo = construirPilha(mRaw);
    if (modoAtual === alvo) return alvo;
    for (const grp of cachePilhas.values()) grp.visible = grp === alvo;
    modoAtual = alvo;
    return alvo;
  };
  ativarModo(getCarga ? getCarga() : carga);

  aoAtualizar(g, () => {
    const alvo = ativarModo(getCarga ? getCarga() : carga);
    const kg = Math.max(0, getKg());
    const itens = alvo.userData.itens;
    const n = kg <= 0 ? 0 : Math.min(itens.length, Math.max(1, Math.ceil(kg / 120)));
    for (let i = 0; i < itens.length; i++) itens[i].visible = i < n;
  });
  clicavel(g, maquina, null, 'Balança');
  return g;
}

/** Decantador de caldo OCO inox refinado com janela panorâmica aparafusada, peneira inclinada vibratória com descarte de bagacilho,
 *  3 chicanas alternadas, escoamento serpentino animado por 4 câmaras com degrau hidráulico, sedimentação de partículas,
 *  espuma retida na 1ª chicana, 3 purgas de lodo em latão, visor de linha e cuba de caldo clarificado (fiel ao slide 31 UFV). */
export function decantador({ getNivel, getCor, getTurbidez = () => 0, maquina = 'decantador' }) {
  const g = grupo('Decantador de caldo', maquina);
  const W = 2.16, H = 0.76, D = 0.88, yBot = 0.44, esp = 0.034;

  // 1) Caixa decantadora VERDADEIRAMENTE OCA sem faces coplanares nas quinas ou no fundo!
  const fundo = caixa(W, 0.04, D, 'inox'); fundo.position.y = yBot - 0.02; g.add(fundo);
  const pTras = caixa(W, H, esp, 'inoxEscovado'); pTras.position.set(0, yBot + H / 2, -D / 2 + esp / 2); g.add(pTras);
  const pEsq = caixa(esp, H, D - esp * 2, 'inoxEscovado'); pEsq.position.set(-W / 2 + esp / 2, yBot + H / 2, 0); g.add(pEsq);
  const pDir = caixa(esp, H, D - esp * 2, 'inoxEscovado'); pDir.position.set(W / 2 - esp / 2, yBot + H / 2, 0); g.add(pDir);
  // Costelas verticais externas de reforço estrutural na parede traseira
  for (const rx of [-0.65, 0, 0.65]) {
    const cost = caixa(0.038, H - 0.04, 0.028, 'inoxEscuro');
    cost.position.set(rx, yBot + H / 2, -D / 2 - 0.012); g.add(cost);
  }
  // Parede frontal com visor panorâmico de borossilicato, junta preta e 12 parafusos inox!
  const frInf = caixa(W, 0.1, esp, 'inox'); frInf.position.set(0, yBot + 0.05, D / 2 - esp / 2); g.add(frInf);
  const frSup = caixa(W, 0.075, esp, 'inox'); frSup.position.set(0, yBot + H - 0.0375, D / 2 - esp / 2); g.add(frSup);
  for (const fx of [-W / 2 + 0.07, W / 2 - 0.07]) {
    const pilF = caixa(0.14, H - 0.175, esp, 'inox'); pilF.position.set(fx, yBot + 0.1 + (H - 0.175) / 2, D / 2 - esp / 2); g.add(pilF);
  }
  const vidroF = caixa(W - 0.28, H - 0.175, 0.012, 'vidro');
  vidroF.position.set(0, yBot + 0.1 + (H - 0.175) / 2, D / 2 - esp / 2);
  vidroF.userData.ignorarRaio = true;
  g.add(vidroF);
  for (const sy of [yBot + 0.095, yBot + H - 0.07]) {
    const gax = caixa(W - 0.24, 0.016, 0.012, 'borracha'); gax.position.set(0, sy, D / 2 + 0.004); g.add(gax);
    for (let k = 0; k < 6; k++) {
      const bolt = cilindro(0.008, 0.008, 0.012, 'inox', null, 6);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(-0.82 + k * 0.328, sy, D / 2 + 0.009); g.add(bolt);
    }
  }
  // Borda superior dobrada em U (sem quinas sobrepostas!)
  for (const sz of [-D / 2, D / 2]) {
    const ab = caixa(W + 0.056, 0.038, 0.052, 'inoxEscuro'); ab.position.set(0, yBot + H + 0.019, sz); g.add(ab);
  }
  for (const sx of [-W / 2, W / 2]) {
    const ab = caixa(0.052, 0.038, D - 0.052, 'inoxEscuro'); ab.position.set(sx, yBot + H + 0.019, 0); g.add(ab);
  }

  // 2) Cavalete tubular contraventado + 3 funis inferiores de purga de lodo com válvulas de latão e coletor comum!
  for (const x of [-0.96, 0.96]) for (const z of [-0.36, 0.36]) {
    const p = cilindro(0.034, 0.038, yBot - 0.02, 'inoxEscuro', null, 12); p.position.set(x, (yBot - 0.02) / 2, z); g.add(p);
    const sap = cilindro(0.058, 0.062, 0.024, 'borracha', null, 12); sap.position.set(x, 0.012, z); g.add(sap);
  }
  for (const z of [-0.36, 0.36]) {
    const tr = cilindro(0.018, 0.018, 1.92, 'inoxEscuro', null, 8); tr.rotation.z = Math.PI / 2; tr.position.set(0, 0.15, z); g.add(tr);
  }
  // Coletor horizontal de purga de lodo + 3 descargas individuais com válvulas esfera de latão!
  const colLodo = cilindro(0.024, 0.024, 1.32, 'inoxEscuro', null, 12);
  colLodo.rotation.z = Math.PI / 2; colLodo.position.set(-0.26, yBot - 0.22, 0); g.add(colLodo);
  for (const px of [-0.77, -0.26, 0.25]) {
    const coneL = cilindro(0.11, 0.032, 0.09, 'inoxEscuro', null, 14);
    coneL.position.set(px, yBot - 0.08, 0); g.add(coneL);
    const drenoP = cilindro(0.024, 0.024, 0.13, 'inoxEscuro', null, 10);
    drenoP.position.set(px, yBot - 0.16, 0); g.add(drenoP);
    const valvLodo = cilindro(0.034, 0.034, 0.055, 'latao', null, 12);
    valvLodo.rotation.z = Math.PI / 2; valvLodo.position.set(px, yBot - 0.17, 0.025); g.add(valvLodo);
    const alavLodo = caixa(0.095, 0.016, 0.016, 'plasticoVermelho', 0xdc2626);
    alavLodo.position.set(px, yBot - 0.17, 0.068); g.add(alavLodo);
  }

  // 3) Tubo de entrada + caixa distribuidora + peneira inclinada vibratória com descarte animado de bagacilho em cesto!
  const ent = cilindro(0.052, 0.052, 0.44, 'plastico', 0xe2e8f0, 16);
  ent.rotation.z = Math.PI / 2; ent.position.set(-1.18, 1.14, 0); g.add(ent);
  const flEnt = cilindro(0.078, 0.078, 0.024, 'inoxEscuro', null, 16);
  flEnt.rotation.z = Math.PI / 2; flEnt.position.set(-1.08, 1.14, 0); g.add(flEnt);
  const cxDist = caixa(0.18, 0.14, 0.62, 'inox'); cxDist.position.set(-0.96, 1.13, 0); g.add(cxDist);
  // Cortina líquida caindo da caixa distribuidora sobre a peneira inclinada
  const cortinaEnt = caixa(0.04, 0.15, 0.56, 'liquido', 0x8f8a36);
  cortinaEnt.position.set(-0.88, 1.04, 0); cortinaEnt.rotation.z = 0.25; cortinaEnt.userData.ignorarRaio = true; g.add(cortinaEnt);

  const telaG = new THREE.Group(); telaG.position.set(-0.74, 1.03, 0); telaG.rotation.z = -0.34; g.add(telaG);
  telaG.add(caixa(0.52, 0.018, 0.72, 'inoxEscuro'));
  for (const sz of [-0.35, 0.35]) {
    const abaT = caixa(0.52, 0.065, 0.018, 'inox'); abaT.position.set(0, 0.036, sz); telaG.add(abaT);
  }
  for (let i = -6; i <= 6; i++) {
    const fio = caixa(0.5, 0.022, 0.007, 'inox'); fio.position.z = i * 0.052; telaG.add(fio);
  }
  // Cesto perfurado de bagacilho retido acoplado à extremidade da peneira + fibras deslizando!
  const cestoBag = caixa(0.16, 0.13, 0.68, 'inoxEscuro');
  cestoBag.position.set(-0.46, 0.91, 0); g.add(cestoBag);
  const pilhaBag = caixa(0.12, 0.06, 0.62, 'palha', 0x8c7a36);
  pilhaBag.position.set(-0.46, 0.945, 0); g.add(pilhaBag);
  const fibrasBag = [];
  for (let i = 0; i < 8; i++) {
    const fb = esfera(0.02, 'palha', 0x9b8940);
    fb.scale.set(1.6, 0.45, 1.1);
    fb.userData = { fase: i / 8, z: (((i * 37) % 100) / 100 - 0.5) * 0.52 };
    g.add(fb);
    fibrasBag.push(fb);
  }

  // Vertedor serrilhado + saída com visor de vidro + cuba receptora de caldo clarificado à direita (+X)!
  const vertedor = caixa(0.018, 0.44, D - 0.1, 'inox');
  vertedor.position.set(0.95, yBot + 0.24, 0); g.add(vertedor);
  const bicaSaida = cilindro(0.044, 0.044, 0.26, 'inox', null, 14);
  bicaSaida.rotation.z = Math.PI / 2; bicaSaida.position.set(1.18, 0.92, 0); g.add(bicaSaida);
  const visorSaida = cilindro(0.048, 0.048, 0.12, 'vidro', null, 14);
  visorSaida.rotation.z = Math.PI / 2; visorSaida.position.set(1.32, 0.92, 0); g.add(visorSaida);
  const liqVisorS = cilindro(0.036, 0.036, 0.14, 'liquido', 0xdcc65c, 12);
  liqVisorS.rotation.z = Math.PI / 2; liqVisorS.position.set(1.32, 0.92, 0); g.add(liqVisorS);
  const bicoSaida = cilindro(0.038, 0.034, 0.11, 'inox', null, 12);
  bicoSaida.position.set(1.41, 0.88, 0); g.add(bicoSaida);

  const tanqueClarif = torno([[0, 0.004], [0.24, 0.004], [0.26, 0.48], [0.245, 0.48], [0.228, 0.018], [0, 0.018]], 'inox', null, 26);
  tanqueClarif.position.set(1.42, 0, 0); g.add(tanqueClarif);
  const liqClarif = cilindro(0.235, 0.225, 0.34, 'liquido', 0xe2cc5c, 22);
  liqClarif.position.set(1.42, 0.19, 0); g.add(liqClarif);
  const ondaClarif = malha(new THREE.TorusGeometry(0.055, 0.005, 6, 20), 'liquido', 0xfef9c3);
  ondaClarif.rotation.x = Math.PI / 2; ondaClarif.position.set(1.42, 0.365, 0); ondaClarif.userData.ignorarRaio = true; g.add(ondaClarif);
  g.add(gotejamento({ de: V(1.41, 0.84, 0), ate: V(1.42, 0.36, 0), getAtivo: () => getNivel() > 0.62, getCor: () => 0xe2cc5c, n: 10 }));

  // 4) 3 Chicanas alternadas internas (fluxo: por baixo → por cima → por baixo!)
  for (let i = 0; i < 3; i++) {
    const porBaixo = i % 2 === 0;
    const ch = caixa(0.024, 0.54, D - 0.08, 'inoxEscovado');
    ch.position.set(-0.52 + i * 0.52, porBaixo ? yBot + 0.46 : yBot + 0.28, 0);
    g.add(ch);
  }

  // 5) 4 Câmaras de líquido com degrau hidráulico gravitacional + gradiente de clarificação + ondas superficiais + espuma retida!
  const camLiqs = [];
  const ondasCam = [];
  const corBase = new THREE.Color();
  const corLimp = new THREE.Color(0xe4ce5e);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.492, 1, D - 0.085),
      materialFisico({ color: 0xb4a846, roughness: 0.14, ...refracao(0.3), transparent: true, opacity: 0.78, depthWrite: false }),
    );
    m.position.x = -0.77 + i * 0.515;
    m.renderOrder = 2;
    g.add(m);
    camLiqs.push(m);
    // Faixa brilhante de superfície ondulante em cada câmara (material dedicado sem alocar por frame!)
    const sup = new THREE.Mesh(
      new THREE.BoxGeometry(0.47, 0.008, D - 0.11),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.55 }),
    );
    sup.position.x = m.position.x;
    sup.userData.ignorarRaio = true;
    g.add(sup);
    ondasCam.push(sup);
  }
  // Camada de espuma/impurezas leves retida na superfície da 1ª câmara pela chicana retentora!
  const espumaSup = caixa(0.45, 0.022, D - 0.12, 'espuma', 0xe5dfb6);
  espumaSup.position.set(-0.77, yBot + 0.55, 0);
  g.add(espumaSup);

  // Camada inclinada de lodo sedimentado (mais espessa nas primeiras câmaras, afinando para a saída!)
  const lodos = [];
  for (let i = 0; i < 4; i++) {
    const ld = caixa(0.495, 0.04, D - 0.082, 'solo', 0x4b3822);
    ld.position.set(-0.77 + i * 0.515, yBot + 0.02, 0);
    ld.userData.peso = 1.45 - i * 0.32;
    g.add(ld);
    lodos.push(ld);
  }

  // 64 partículas animadas: 36 seguindo o ESCOAMENTO SERPENTINO real pelas 3 chicanas + 28 sedimentando no lodo!
  const nFluxo = 36, nSed = 28, nTotP = nFluxo + nSed;
  const instSed = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.011, 0), material('solo', undefined, 0x5c4728), nTotP);
  instSed.userData.ignorarRaio = true;
  instSed.frustumCulled = false;
  g.add(instSed);
  const dSed = new THREE.Object3D();

  // Trajetória normalizada u ∈ [0..1] do caldo contornando as 3 chicanas (baixo → cima → baixo → vertedor!)
  const pontosSerp = [
    [-0.95, 0.88], [-0.74, 0.45], [-0.52, 0.16],
    [-0.26, 0.52], [0.0, 0.84], [0.26, 0.48],
    [0.52, 0.18], [0.76, 0.55], [0.92, 0.82],
  ];
  const amostrarSerp = (u) => {
    const seg = u * (pontosSerp.length - 1);
    const idx = Math.min(pontosSerp.length - 2, Math.floor(seg));
    const f = seg - idx;
    const p0 = pontosSerp[idx], p1 = pontosSerp[idx + 1];
    return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f];
  };

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const n = Math.max(0, Math.min(1, getNivel()));
    const turb = Math.max(0, Math.min(100, getTurbidez())) / 100;
    const hBase = n * 0.62;
    const ativoFluxo = n > 0.08;
    cortinaEnt.visible = ativoFluxo;
    liqVisorS.visible = n > 0.62;
    ondaClarif.visible = n > 0.62;
    if (ativoFluxo) {
      // Micro-vibração realista na peneira inclinada + fibras de bagacilho descendo para o cesto!
      telaG.position.y = 1.03 + Math.sin(t * 36) * 0.0025;
      cortinaEnt.scale.x = 0.85 + Math.sin(t * 14) * 0.18;
    }
    fibrasBag.forEach((fb, i) => {
      fb.visible = ativoFluxo;
      const p = (t * 0.34 + fb.userData.fase) % 1;
      const xF = -0.94 + p * 0.46;
      const yF = 1.12 - p * 0.175;
      fb.position.set(xF, yF, fb.userData.z);
      fb.rotation.set(0, t + i, -0.34);
    });
    if (ondaClarif.visible) {
      const uO = (t * 1.35) % 1;
      ondaClarif.scale.setScalar(0.4 + uO * 2.7);
    }

    corBase.set(getCor());
    camLiqs.forEach((m, i) => {
      m.visible = n > 0.01;
      ondasCam[i].visible = n > 0.04;
      if (!m.visible) return;
      const hL = Math.max(0.01, hBase - i * 0.018 * n);
      const fracClar = (i / 3) * (1 - turb * 0.55);
      m.material.color.copy(corBase).lerp(corLimp, fracClar);
      m.material.opacity = 0.86 - fracClar * 0.25;
      m.scale.y = hL;
      m.position.y = yBot + hL / 2;
      ondasCam[i].position.y = yBot + hL + Math.sin(t * 3.8 + i * 1.4) * 0.004;
      ondasCam[i].material.color.copy(m.material.color).lerp(new THREE.Color(0xffffff), 0.35);
    });
    espumaSup.visible = n > 0.12;
    if (espumaSup.visible) {
      espumaSup.position.y = yBot + hBase + 0.005 + Math.sin(t * 2.6) * 0.004;
    }

    lodos.forEach((ld) => {
      const sy = (0.65 + (1 - turb) * 2.8) * ld.userData.peso;
      ld.scale.y = sy;
      ld.position.y = yBot + 0.02 * sy;
    });

    instSed.visible = n > 0.12;
    if (instSed.visible) {
      for (let i = 0; i < nTotP; i++) {
        let px, py, pz, sc;
        if (i < nFluxo) {
          // Partículas acompanhando a corrente serpentina real sob/sobre as 3 chicanas!
          const u = (t * 0.14 + (i / nFluxo)) % 1;
          const [sx, syF] = amostrarSerp(u);
          px = sx;
          py = yBot + 0.06 + syF * Math.max(0.08, hBase - 0.1);
          pz = (((i * 61) % 100) / 100 - 0.5) * (D - 0.18);
          sc = (0.88 - u * 0.55) * (0.65 + (i % 3) * 0.18);
        } else {
          // Impurezas mais densas sedimentando em arco parabólico para o lodo das câmaras 1–3!
          const k = i - nFluxo;
          const u = (t * 0.16 + (k * 0.173) % 1) % 1;
          const x0 = -0.92 + ((k * 37) % 100) / 100 * 1.18;
          px = x0 + u * 0.22;
          pz = (((k * 53) % 100) / 100 - 0.5) * (D - 0.18);
          py = yBot + 0.05 + (1 - u * u) * Math.max(0.06, hBase - 0.1);
          sc = 0.72 + (k % 3) * 0.26;
        }
        dSed.position.set(px, py, pz);
        dSed.rotation.set(t + i, i * 0.7, t * 0.5);
        dSed.scale.setScalar(Math.max(0.15, sc));
        dSed.updateMatrix();
        instSed.setMatrixAt(i, dSed.matrix);
      }
      instSed.instanceMatrix.needsUpdate = true;
    }
  });
  clicavel(g, maquina, null, 'Decantador');
  return g;
}
