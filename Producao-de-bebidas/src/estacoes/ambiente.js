// Cenários arquitetônicos e paisagísticos de fundo: fábrica sanitária, adega, laboratório detalhado e campo.
// No laboratório: paredes azulejadas, luminárias LED suspensas, janela lateral, tabela periódica, escorredor de vidrarias
// e chuveiro/lava-olhos de emergência oco (bacia e crivo com parede real + acionamento interativo de água).
import * as THREE from '../../vendor/three.module.js';
import { grupo, aoAtualizar, interativo, piso, caixa, cilindro, esfera, torno, tubo, visorTexto, V } from '../render/kit.js';
import { malha, material } from '../render/temas.js';

function texturaCartazLab(tipo) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  if (tipo === 'periodica') {
    c.width = 2048; c.height = 1280;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fcfaf4';
    ctx.fillRect(0, 0, c.width, c.height);

    // Cabeçalho científico centralizado e sem cortes
    const gradH = ctx.createLinearGradient(0, 0, c.width, 0);
    gradH.addColorStop(0, '#0f293a');
    gradH.addColorStop(0.5, '#16425b');
    gradH.addColorStop(1, '#0f293a');
    ctx.fillStyle = gradH;
    ctx.fillRect(0, 0, c.width, 114);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 50px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TABELA PERIÓDICA DOS ELEMENTOS QUÍMICOS · IUPAC', c.width / 2, 64);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('118 elementos · Número atômico, símbolo e família química · Laboratório de Bebidas', c.width / 2, 98);

    // Paleta de famílias químicas: [fundo, borda, legenda]
    const FAM = [
      ['#fee2e2', '#dc2626', 'Metais alcalinos'],        // 0
      ['#ffedd5', '#ea580c', 'Alcalino-terrosos'],       // 1
      ['#fef3c7', '#d97706', 'Metais de transição'],     // 2
      ['#dcfce7', '#16a34a', 'Outros metais'],           // 3
      ['#ccfbf1', '#0d9488', 'Semimetais'],              // 4
      ['#dbeafe', '#2563eb', 'Não-metais'],              // 5
      ['#e0e7ff', '#4f46e5', 'Halogênios'],              // 6
      ['#f3e8ff', '#9333ea', 'Gases nobres'],            // 7
      ['#fce7f3', '#db2777', 'Lantanídeos'],             // 8
      ['#ffe4e6', '#e11d48', 'Actinídeos'],              // 9
    ];
    // Todos os 118 elementos IUPAC: [Z, símbolo, col(0..17), row(0..9), família]
    const EL = [
      [1,'H',0,0,5],[2,'He',17,0,7],
      [3,'Li',0,1,0],[4,'Be',1,1,1],[5,'B',12,1,4],[6,'C',13,1,5],[7,'N',14,1,5],[8,'O',15,1,5],[9,'F',16,1,6],[10,'Ne',17,1,7],
      [11,'Na',0,2,0],[12,'Mg',1,2,1],[13,'Al',12,2,3],[14,'Si',13,2,4],[15,'P',14,2,5],[16,'S',15,2,5],[17,'Cl',16,2,6],[18,'Ar',17,2,7],
      [19,'K',0,3,0],[20,'Ca',1,3,1],[21,'Sc',2,3,2],[22,'Ti',3,3,2],[23,'V',4,3,2],[24,'Cr',5,3,2],[25,'Mn',6,3,2],[26,'Fe',7,3,2],[27,'Co',8,3,2],[28,'Ni',9,3,2],[29,'Cu',10,3,2],[30,'Zn',11,3,2],[31,'Ga',12,3,3],[32,'Ge',13,3,4],[33,'As',14,3,4],[34,'Se',15,3,5],[35,'Br',16,3,6],[36,'Kr',17,3,7],
      [37,'Rb',0,4,0],[38,'Sr',1,4,1],[39,'Y',2,4,2],[40,'Zr',3,4,2],[41,'Nb',4,4,2],[42,'Mo',5,4,2],[43,'Tc',6,4,2],[44,'Ru',7,4,2],[45,'Rh',8,4,2],[46,'Pd',9,4,2],[47,'Ag',10,4,2],[48,'Cd',11,4,2],[49,'In',12,4,3],[50,'Sn',13,4,3],[51,'Sb',14,4,4],[52,'Te',15,4,4],[53,'I',16,4,6],[54,'Xe',17,4,7],
      [55,'Cs',0,5,0],[56,'Ba',1,5,1],[72,'Hf',3,5,2],[73,'Ta',4,5,2],[74,'W',5,5,2],[75,'Re',6,5,2],[76,'Os',7,5,2],[77,'Ir',8,5,2],[78,'Pt',9,5,2],[79,'Au',10,5,2],[80,'Hg',11,5,2],[81,'Tl',12,5,3],[82,'Pb',13,5,3],[83,'Bi',14,5,3],[84,'Po',15,5,4],[85,'At',16,5,6],[86,'Rn',17,5,7],
      [87,'Fr',0,6,0],[88,'Ra',1,6,1],[104,'Rf',3,6,2],[105,'Db',4,6,2],[106,'Sg',5,6,2],[107,'Bh',6,6,2],[108,'Hs',7,6,2],[109,'Mt',8,6,2],[110,'Ds',9,6,2],[111,'Rg',10,6,2],[112,'Cn',11,6,2],[113,'Nh',12,6,3],[114,'Fl',13,6,3],[115,'Mc',14,6,3],[116,'Lv',15,6,3],[117,'Ts',16,6,6],[118,'Og',17,6,7],
      // Lantanídeos (57–71) na linha 7.35
      [57,'La',2,7.35,8],[58,'Ce',3,7.35,8],[59,'Pr',4,7.35,8],[60,'Nd',5,7.35,8],[61,'Pm',6,7.35,8],[62,'Sm',7,7.35,8],[63,'Eu',8,7.35,8],[64,'Gd',9,7.35,8],[65,'Tb',10,7.35,8],[66,'Dy',11,7.35,8],[67,'Ho',12,7.35,8],[68,'Er',13,7.35,8],[69,'Tm',14,7.35,8],[70,'Yb',15,7.35,8],[71,'Lu',16,7.35,8],
      // Actinídeos (89–103) na linha 8.45
      [89,'Ac',2,8.45,9],[90,'Th',3,8.45,9],[91,'Pa',4,8.45,9],[92,'U',5,8.45,9],[93,'Np',6,8.45,9],[94,'Pu',7,8.45,9],[95,'Am',8,8.45,9],[96,'Cm',9,8.45,9],[97,'Bk',10,8.45,9],[98,'Cf',11,8.45,9],[99,'Es',12,8.45,9],[100,'Fm',13,8.45,9],[101,'Md',14,8.45,9],[102,'No',15,8.45,9],[103,'Lr',16,8.45,9],
    ];
    const MASSA = { 1:'1,008', 6:'12,01', 7:'14,01', 8:'16,00', 11:'22,99', 12:'24,31', 15:'30,97', 16:'32,06', 17:'35,45', 19:'39,10', 20:'40,08', 26:'55,85', 29:'63,55', 30:'65,38', 47:'107,9', 53:'126,9', 79:'197,0' };

    const cw = 105, ch = 104, ox = 86, oy = 158;
    // Numeração de grupos (1..18) e períodos (1..7)
    ctx.fillStyle = '#475569';
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let col = 0; col < 18; col++) ctx.fillText(String(col + 1), ox + col * cw + cw / 2, oy - 14);
    for (let row = 0; row < 7; row++) ctx.fillText(String(row + 1), ox - 28, oy + row * ch + ch * 0.56);

    // Marcadores 57-71 e 89-103 no bloco principal
    for (const [r, txt, fi] of [[5, '57–71', 8], [6, '89–103', 9]]) {
      const x = ox + 2 * cw, y = oy + r * ch;
      ctx.fillStyle = FAM[fi][0]; ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      ctx.strokeStyle = FAM[fi][1]; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y + 4, cw - 8, ch - 8);
      ctx.fillStyle = '#0f172a'; ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(txt, x + cw / 2, y + ch * 0.58);
    }
    ctx.fillStyle = '#64748b'; ctx.font = '700 20px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('Lantanídeos →', ox + 2 * cw - 12, oy + 7.35 * ch + ch * 0.56);
    ctx.fillText('Actinídeos →', ox + 2 * cw - 12, oy + 8.45 * ch + ch * 0.56);

    // Quadro-legenda central no espaço vazio (colunas 3..10, linhas 0..2)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + 2.4 * cw, oy + 0.08 * ch, 8.8 * cw, 2.38 * ch);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
    ctx.strokeRect(ox + 2.4 * cw, oy + 0.08 * ch, 8.8 * cw, 2.38 * ch);
    ctx.fillStyle = '#0f293a'; ctx.font = '800 24px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('FAMÍLIAS QUÍMICAS', ox + 2.65 * cw, oy + 0.42 * ch);
    for (let i = 0; i < FAM.length; i++) {
      const fc = i % 2, fr = Math.floor(i / 2);
      const lx = ox + (2.65 + fc * 4.25) * cw;
      const ly = oy + (0.64 + fr * 0.35) * ch;
      ctx.fillStyle = FAM[i][0]; ctx.fillRect(lx, ly - 18, 28, 24);
      ctx.strokeStyle = FAM[i][1]; ctx.lineWidth = 2.5; ctx.strokeRect(lx, ly - 18, 28, 24);
      ctx.fillStyle = '#1e293b'; ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(FAM[i][2], lx + 38, ly + 1);
    }

    // Desenho nítido dos 118 elementos
    for (const [z, sym, col, row, fi] of EL) {
      const x = ox + col * cw, y = oy + row * ch;
      ctx.fillStyle = FAM[fi][0];
      ctx.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      ctx.strokeStyle = FAM[fi][1];
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 4, y + 4, cw - 8, ch - 8);
      // Número atômico no canto superior esquerdo
      ctx.fillStyle = '#334155';
      ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(z), x + 11, y + 26);
      // Símbolo central em destaque
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 40px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sym, x + cw / 2, y + 66);
      // Massa atômica nos elementos mais usados em análise de bebidas
      if (MASSA[z]) {
        ctx.fillStyle = '#475569';
        ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(MASSA[z], x + cw / 2, y + 90);
      }
    }

    ctx.textAlign = 'left';
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
  } else if (tipo === 'seguranca') {
    c.width = 512; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHUVEIRO E', 256, 118);
    ctx.fillText('LAVA-OLHOS', 256, 174);
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillStyle = '#dcfce7';
    ctx.fillText('EMERGÊNCIA · NBR 16291', 256, 236);
    // Cruz de segurança
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(236, 268, 40, 80);
    ctx.fillRect(216, 288, 80, 40);
  } else {
    c.width = 512; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, c.width, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SEGURANÇA NO LABORATÓRIO', 256, 48);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('• Uso obrigatório de jaleco e óculos', 34, 134);
    ctx.fillText('• Calibre pHmetro e refratômetro', 34, 184);
    ctx.fillText('• Feche a capela da balança ao pesar', 34, 234);
    ctx.fillText('• Segregue descarte orgânico/inorgânico', 34, 284);
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Constrói cenário externo completo de área florestal: domo de céu em gradiente, sol radiante com halo,
 *  18 nuvens 3D volumétricas que se movem continuamente pelo céu, colinas verdes e ~340 árvores no horizonte! */
export function plantarArvore(pontos,x,z,copa) {
  if (pontos.some(p => (p.x-x)**2+(p.z-z)**2 < (p.copa+copa+.35)**2)) return false;
  pontos.push({x,z,copa});
  return true;
}

export function montarCeuEFloresta({ raio = 145, excluir = null, incluirChao = true, animar = true, sol = [18,13.8,-96], haloSuave = false, ciclo = false, recuarRelevo = false } = {}) {
  const g = grupo('Céu, Nuvens e Floresta');
  g.userData.ignorarRaio = true;

  // 1) Domo celeste com gradiente atmosférico realista (horizonte dourado quente → azul celeste → zênite azul suave)
  let matCeu;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#2e6eb8');
    grad.addColorStop(0.24, '#5fa3de');
    grad.addColorStop(0.43, '#a9d6f2');
    grad.addColorStop(0.5, '#f6ecd2');
    grad.addColorStop(0.56, '#dce4c8');
    grad.addColorStop(1.0, '#4f6e44');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
    const texCeu = new THREE.CanvasTexture(c);
    texCeu.colorSpace = THREE.SRGBColorSpace;
    matCeu = new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, depthWrite: false, fog: false });
  } else {
    matCeu = new THREE.MeshBasicMaterial({ color: 0x8bc5eb, side: THREE.BackSide, depthWrite: false, fog: false });
  }
  const domo = new THREE.Mesh(new THREE.SphereGeometry(raio, 32, 20), matCeu);
  domo.userData.ignorarRaio = true;
  g.add(domo);

  // 2) Sol radiante com núcleo luminoso e dois halos atmosféricos dourados visível pelas janelas panorâmicas e ao ar livre
  const solG = new THREE.Group();
  solG.position.set(...sol);
  g.add(solG);
  const solCore = new THREE.Mesh(
    new THREE.SphereGeometry(4.4, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0xfffce4, fog: false }),
  );
  solCore.userData.ignorarRaio = true;
  solG.add(solCore);
  const halo1 = new THREE.Mesh(
    new THREE.SphereGeometry(8.6, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe99c, transparent: true, opacity: 0.36, depthWrite: false, fog: false }),
  );
  halo1.userData.ignorarRaio = true;
  solG.add(halo1);
  const halo2 = new THREE.Mesh(
    new THREE.SphereGeometry(15.5, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: 0.15, depthWrite: false, fog: false }),
  );
  halo2.userData.ignorarRaio = true;
  solG.add(halo2);
  if (haloSuave && typeof document !== 'undefined') {
    halo1.visible = halo2.visible = false;
    const tela = document.createElement('canvas');
    tela.width = tela.height = 128;
    const ctx = tela.getContext('2d');
    const luz = ctx.createRadialGradient(64,64,5,64,64,64);
    luz.addColorStop(0,'#fff4d9bb');
    luz.addColorStop(.38,'#ffedc65e');
    luz.addColorStop(.68,'#ffe6a923');
    luz.addColorStop(1,'#ffe6a900');
    ctx.fillStyle = luz;
    ctx.fillRect(0,0,128,128);
    const tex = new THREE.CanvasTexture(tela);
    tex.colorSpace = THREE.SRGBColorSpace;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,toneMapped:false}));
    halo.scale.set(35,35,1);
    solG.add(halo);
  }

  // 3) 22 Nuvens 3D volumétricas fofas (132 flocos em 1 única InstancedMesh!) em duas camadas deslizando continuamente!
  const matNuvem = new THREE.MeshStandardMaterial({
    color: 0xfffcf5,
    emissive: 0xfff6e5,
    emissiveIntensity: 0.42,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.93,
  });
  if (ciclo) {
    const tela = document.createElement('canvas');
    tela.width = tela.height = 128;
    const ctx = tela.getContext('2d');
    const luz = ctx.createRadialGradient(48,40,5,64,64,60);
    luz.addColorStop(0,'#fff8e2');
    luz.addColorStop(.72,'#e1e1d5');
    luz.addColorStop(1,'#9aabbe');
    ctx.beginPath(); ctx.arc(64,64,58,0,Math.PI*2); ctx.fillStyle = luz; ctx.fill(); ctx.clip();
    for (const [x,y,r] of [[43,40,12],[79,30,8],[71,64,16],[33,76,11],[83,91,12],[53,101,6],[97,61,7]]) {
      const cratera = ctx.createRadialGradient(x,y,0,x,y,r);
      cratera.addColorStop(0,'#697c955c'); cratera.addColorStop(1,'#7789a000');
      ctx.fillStyle = cratera; ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    const mapa = new THREE.CanvasTexture(tela);
    mapa.colorSpace = THREE.SRGBColorSpace;
    const lua = new THREE.Sprite(new THREE.SpriteMaterial({map:mapa,depthWrite:false,toneMapped:false,fog:false}));
    lua.name = 'Lua'; lua.scale.set(6.3,6.3,1); g.add(lua);
    const pontos = [];
    for (let i=0;i<255;i++) {
      const y = .06+.93*(i+.5)/255, a = i*2.399963, h = Math.sqrt(1-y*y);
      pontos.push(raio*.96*h*Math.cos(a),raio*.96*y,raio*.96*h*Math.sin(a));
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position',new THREE.Float32BufferAttribute(pontos,3));
    const estrelas = new THREE.Points(geometria,new THREE.PointsMaterial({color:0xc9d9f5,size:1.45,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
    g.add(estrelas);
    const dia = new THREE.Color(0xffffff), noite = new THREE.Color(0x263b65), crepusculo = new THREE.Color(0xffb092);
    const luzDia = new THREE.Color(0xfff1db), luzNoite = new THREE.Color(0x9cbbef);
    const solAlto = new THREE.Color(0xffefd0), solBaixo = new THREE.Color(0xff9b64);
    g.userData.atualizarCeu = (fracao,luzes) => {
      const fase = (fracao-.25)*2*Math.PI;
      const altura = Math.sin(fase);
      const diaVisivel = THREE.MathUtils.smoothstep(altura,-.22,.22);
      const ouro = Math.max(0,1-Math.abs(altura)/.32);
      solG.position.set(-105*Math.cos(fase),78*altura,-37);
      solG.visible = altura > -.09;
      lua.position.set(108*Math.cos(fase),73*-altura,-48);
      lua.visible = altura < -.015;
      lua.material.opacity = 1-diaVisivel*.88;
      estrelas.visible = diaVisivel < .96;
      estrelas.material.opacity = (1-diaVisivel)**2*.75;
      matCeu.color.copy(noite).lerp(dia,diaVisivel).lerp(crepusculo,ouro*diaVisivel*.42);
      matNuvem.color.copy(luzNoite).lerp(dia,diaVisivel);
      matNuvem.emissiveIntensity = .018+diaVisivel*.39;
      const ambiente = luzes?.getObjectByName('Luz ambiente da vinícola');
      const astro = luzes?.getObjectByName('Sol da vinícola');
      if (!ambiente || !astro) return;
      ambiente.intensity = .69+diaVisivel*.58;
      ambiente.color.copy(luzNoite).lerp(luzDia,diaVisivel);
      astro.color.copy(altura > 0 ? solBaixo : luzNoite);
      if (altura > 0) astro.color.lerp(solAlto,THREE.MathUtils.smoothstep(altura,0,.62));
      astro.intensity = altura > 0 ? .14+2.12*THREE.MathUtils.smoothstep(altura,0,.7) : .14+(-altura)*.19;
      const posicao = altura >= 0 ? solG.position : lua.position;
      astro.position.copy(posicao); astro.position.y = Math.max(7,posicao.y);
      if (astro.castShadow) astro.shadow.needsUpdate = true;
    };
  }
  const puffs = [
    [0, 0.25, 0, 1.55, 0.95, 1.2],
    [-1.35, 0.0, 0.15, 1.15, 0.72, 1.0],
    [1.4, 0.05, -0.1, 1.2, 0.76, 1.02],
    [-0.65, 0.65, -0.2, 1.05, 0.82, 0.95],
    [0.72, 0.58, 0.2, 0.98, 0.75, 0.92],
    [2.3, -0.12, 0.1, 0.78, 0.52, 0.78],
  ];
  const nNuvens = animar ? 22 : 15;
  const nuvensInst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), matNuvem, nNuvens * puffs.length);
  nuvensInst.name = 'Nuvens 3D';
  nuvensInst.castShadow = false;
  nuvensInst.frustumCulled = !animar;
  nuvensInst.userData.ignorarRaio = true;
  g.add(nuvensInst);

  const nuvens = [];
  for (let i = 0; i < nNuvens; i++) {
    const baixa = i < 10;
    const x0 = -110 + ((i * 29 + (baixa ? 12 : 0)) % 220);
    const y0 = baixa
      ? (10.2 + (i % 4) * 1.9 + Math.sin(i * 1.7) * 0.9)
      : (21.5 + (i % 4) * 3.8 + Math.sin(i * 2.1) * 1.8);
    const z0 = baixa
      ? (-56 - (i % 4) * 11)
      : (i < 17 ? (-36 - (i % 3) * 18) : (26 + (i % 3) * 20));
    const vel = (baixa ? 0.78 : 0.62) + (i % 4) * 0.22;
    const scBase = (baixa ? 2.1 : 2.6) + (i % 4) * 0.72;
    nuvens.push({ x0, y0, z0, vel, scBase, fase: i * 1.3 });
  }
  const OBJ_NUV = new THREE.Object3D();
  const atualizarNuvens = (t) => {
    let idx = 0;
    for (const n of nuvens) {
      let x = n.x0 + t * n.vel;
      while (x > 118) x -= 236;
      const y = n.y0 + Math.sin(t * 0.35 + n.fase) * 0.35;
      for (const [px, py, pz, sx, sy, sz] of puffs) {
        OBJ_NUV.position.set(x + px * n.scBase * 0.72, y + py * n.scBase * 0.72, n.z0 + pz * n.scBase * 0.72);
        OBJ_NUV.scale.set(sx * n.scBase, sy * n.scBase, sz * n.scBase);
        OBJ_NUV.updateMatrix();
        nuvensInst.setMatrixAt(idx++, OBJ_NUV.matrix);
      }
    }
    nuvensInst.instanceMatrix.needsUpdate = true;
  };
  atualizarNuvens(0);

  // 4) Terreno verde externo + colinas onduladas arborizadas ao redor de todo o horizonte
  if (incluirChao) {
    const soloExt = new THREE.Mesh(
      new THREE.CircleGeometry(raio * 0.96, 48),
      new THREE.MeshStandardMaterial({ color: 0x4d7738, roughness: 0.96, metalness: 0 }),
    );
    soloExt.rotation.x = -Math.PI / 2;
    soloExt.position.y = -0.045;
    soloExt.receiveShadow = true;
    soloExt.userData.ignorarRaio = true;
    g.add(soloExt);
  }

  const colinas = [
    [-46, -54, 28, 9.5, 0x3f6b32],
    [0, -64, 34, 12.0, 0x3b6634],
    [48, -52, 30, 11.0, 0x437035],
    [76, -12, 30, 10.5, 0x457338],
    [68, 36, 28, 9.0, 0x4b783c],
    [-72, -16, 28, 10.0, 0x3e6934],
    [-64, 38, 26, 8.5, 0x4a763a],
    [0, 74, 36, 10.5, 0x4e7940],
    // Cadeia de montanhas distantes em perspectiva atmosférica azulada
    [-62, -96, 46, 22, 0x5c8470, true],
    [18, -104, 52, 26, 0x567d70, true],
    [88, -74, 48, 23, 0x608876, true],
  ];
  const terrenos = [];
  for (const [origemX, origemZ, hr, hh, cor, distante = false] of colinas) {
    let hx = origemX, hz = origemZ;
    if (recuarRelevo && excluir) {
      const rx = hr*1.45, rz = hr*.95, folga = 1.8;
      const [x0,x1,z0,z1] = [excluir.xMin-folga,excluir.xMax+folga,excluir.zMin-folga,excluir.zMax+folga];
      const dx = (hx-THREE.MathUtils.clamp(hx,x0,x1))/rx;
      const dz = (hz-THREE.MathUtils.clamp(hz,z0,z1))/rz;
      if (dx*dx+dz*dz < 1) {
        // Recuar o horizonte, sem recortar a malha nem deixar a plantação entrar na encosta.
        const opcoes = [[x0-rx,hz],[x1+rx,hz],[hx,z0-rz],[hx,z1+rz]];
        [hx,hz] = opcoes.sort(([a,b],[c,d])=>Math.abs(a-hx)+Math.abs(b-hz)-Math.abs(c-hx)-Math.abs(d-hz))[0];
      }
    }
    const colM = new THREE.Mesh(
      new THREE.SphereGeometry(hr, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: cor, roughness: 0.96, metalness: 0 }),
    );
    colM.scale.set(1.45, hh / hr, 0.95);
    colM.position.set(hx, -0.35, hz);
    colM.name = distante ? 'Montanha distante' : 'Colina arborizável';
    colM.userData.neveSuperficie='colina';
    colM.userData.ignorarRaio = true;
    g.add(colM);
    colM.updateMatrixWorld(true);
    terrenos.push({x:hx,z:hz,rx:colM.scale.x*hr,rz:colM.scale.z*hr,altura:hh,base:colM.position.y,distante,malha:colM});
  }

  // O elipsoide circunscreve a malha: serve de limite conservador para o volume da copa.
  // A altura exata do tronco vem da própria malha triangulada, para não flutuar nas encostas.
  const qTerreno = (t,x,z,margem) =>
    (Math.max(0,Math.abs(x-t.x)-margem)/t.rx)**2 + (Math.max(0,Math.abs(z-t.z)-margem)/t.rz)**2;
  const raioSolo = new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  const intersecoes = [];
  const baseDaArvore = (x,z,copa,escala,folhagemMinima) => {
    let y = 0, vizinhaMaisAlta = 0, bordaDoTronco = 0;
    for (const t of terrenos) {
      const qCopa = qTerreno(t,x,z,copa+.15);
      if (qCopa >= 1) continue;
      if (t.distante) return null;
      vizinhaMaisAlta = Math.max(vizinhaMaisAlta,t.base+t.altura*Math.sqrt(1-qCopa));
      const qTronco = qTerreno(t,x,z,.28*escala);
      if (qTronco < 1) bordaDoTronco = Math.max(bordaDoTronco,t.base+t.altura*Math.sqrt(1-qTronco));
      if (qTerreno(t,x,z,0) >= 1) continue;
      raioSolo.ray.origin.set(x,40,z);
      intersecoes.length = 0;
      raioSolo.intersectObject(t.malha,false,intersecoes);
      if (intersecoes.length) y = Math.max(y,intersecoes[0].point.y);
    }
    if (vizinhaMaisAlta > y+folhagemMinima || bordaDoTronco > y+.55*escala) return null;
    return y;
  };

  // 5) Floresta 3D densa no entorno e no horizonte (Pinheiros em 3 camadas + Árvores de copa frondosa + Ipês floridos!)
  const OBJ = new THREE.Object3D();
  const fora = (x,z,copa) => {
    if (!excluir) return Math.hypot(x, z) > 16;
    const dx = Math.max(excluir.xMin-x,0,x-excluir.xMax);
    const dz = Math.max(excluir.zMin-z,0,z-excluir.zMax);
    return dx*dx+dz*dz > (copa+.2)**2;
  };
  const arvoredo = [];

  // Pinheiros / Coníferas (190 árvores)
  const ptsPin = [];
  for (let i = 0; i < 420 && ptsPin.length < 190; i++) {
    const a = i * 2.39996 + 0.15;
    const rad = 11.5 + Math.sqrt(i / 420) * 68;
    const x = Math.cos(a) * rad * 1.15;
    const z = Math.sin(a) * rad * 0.98 - 8;
    const sc = .72+((i*19)%10)*.085;
    const copa = 1.45*sc;
    if (!fora(x,z,copa)) continue;
    const y = baseDaArvore(x,z,copa,sc,1.22*sc);
    if (y === null || !plantarArvore(arvoredo,x,z,copa)) continue;
    ptsPin.push({ x, y, z, sc, yaw: (i * 1.3) % 6.28 });
  }
  const nPin = ptsPin.length;
  const pinTr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.24, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x5b3d24, roughness: 0.95 }), nPin);
  const pinC1 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.45, 2.9, 7), new THREE.MeshStandardMaterial({ color: 0x24522b, roughness: 0.88 }), nPin);
  const pinC2 = new THREE.InstancedMesh(new THREE.ConeGeometry(1.12, 2.5, 7), new THREE.MeshStandardMaterial({ color: 0x2d6433, roughness: 0.86 }), nPin);
  const pinC3 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 2.0, 7), new THREE.MeshStandardMaterial({ color: 0x39783c, roughness: 0.85 }), nPin);
  [pinTr, pinC1, pinC2, pinC3].forEach((im) => { im.userData.ignorarRaio = true; });
  pinTr.name = 'Troncos das coníferas';
  for(const folha of [pinC1,pinC2,pinC3])folha.userData.neveSuperficie='copa';
  ptsPin.forEach(({ x, y, z, sc, yaw }, i) => {
    OBJ.position.set(x, y + 1.05 * sc, z); OBJ.rotation.set(0, yaw, 0); OBJ.scale.setScalar(sc); OBJ.updateMatrix();
    pinTr.setMatrixAt(i, OBJ.matrix);
    OBJ.position.set(x, y + 2.75 * sc, z); OBJ.updateMatrix(); pinC1.setMatrixAt(i, OBJ.matrix);
    OBJ.position.set(x, y + 4.15 * sc, z); OBJ.updateMatrix(); pinC2.setMatrixAt(i, OBJ.matrix);
    OBJ.position.set(x, y + 5.35 * sc, z); OBJ.updateMatrix(); pinC3.setMatrixAt(i, OBJ.matrix);
  });
  g.add(pinTr, pinC1, pinC2, pinC3);

  // Árvores frondosas de mata atlântica + toques de Ipê-amarelo e Ipê-rosa no horizonte (150 árvores)
  const ptsCop = [];
  for (let i = 0; i < 360 && ptsCop.length < 150; i++) {
    const a = i * 2.39996 + 1.1;
    const rad = 12.5 + Math.sqrt(i / 360) * 64;
    const x = Math.cos(a) * rad * 1.12;
    const z = Math.sin(a) * rad * 0.96 - 6;
    const sc = .78+((i*23)%10)*.085;
    const copa = 1.79*sc;
    if (!fora(x,z,copa)) continue;
    const y = baseDaArvore(x,z,copa,sc,1.66*sc);
    if (y === null || !plantarArvore(arvoredo,x,z,copa)) continue;
    ptsCop.push({ x, y, z, sc, yaw: i * 0.9, ipe: i % 17 === 0 ? 1 : i % 29 === 0 ? 2 : 0 });
  }
  const nCop = ptsCop.length;
  const copTr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.28, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0x624429, roughness: 0.94 }), nCop);
  const copFol = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.55, 0), new THREE.MeshStandardMaterial({ color: 0x3b7834, roughness: 0.88 }), nCop);
  const copFol2 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.12, 0), new THREE.MeshStandardMaterial({ color: 0x4c8e3c, roughness: 0.86 }), nCop);
  const cVerde1 = new THREE.Color(0x3a7633), cVerde2 = new THREE.Color(0x4b8d3c), cIpeAm = new THREE.Color(0xf2c22e), cIpeRs = new THREE.Color(0xe67eb0);
  [copTr, copFol, copFol2].forEach((im) => { im.userData.ignorarRaio = true; });
  copTr.name = 'Troncos das árvores de copa larga';
  for(const folha of [copFol,copFol2])folha.userData.neveSuperficie='copa';
  ptsCop.forEach(({ x, y, z, sc, yaw, ipe }, i) => {
    OBJ.position.set(x, y + 1.15 * sc, z); OBJ.rotation.set(0, yaw, 0); OBJ.scale.setScalar(sc); OBJ.updateMatrix();
    copTr.setMatrixAt(i, OBJ.matrix);
    OBJ.position.set(x, y + 3.15 * sc, z); OBJ.scale.set(sc * 1.15, sc * 0.9, sc * 1.1); OBJ.updateMatrix();
    copFol.setMatrixAt(i, OBJ.matrix);
    OBJ.position.set(x + Math.cos(yaw) * 0.7 * sc, y + 3.85 * sc, z + Math.sin(yaw) * 0.7 * sc); OBJ.scale.setScalar(sc * 0.9); OBJ.updateMatrix();
    copFol2.setMatrixAt(i, OBJ.matrix);
    const colA = ipe === 1 ? cIpeAm : ipe === 2 ? cIpeRs : (i % 2 === 0 ? cVerde1 : cVerde2);
    copFol.setColorAt(i, colA);
    copFol2.setColorAt(i, ipe ? colA : cVerde2);
  });
  if (copFol.instanceColor) copFol.instanceColor.needsUpdate = true;
  if (copFol2.instanceColor) copFol2.instanceColor.needsUpdate = true;
  g.add(copTr, copFol, copFol2);

  // Movimento suave e contínuo das nuvens pelo céu + pulsação solar sutil!
  if (animar) aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    atualizarNuvens(t);
    const pulse = 1 + Math.sin(t * 0.8) * 0.04;
    halo1.scale.setScalar(pulse);
    halo2.scale.setScalar(1 + Math.cos(t * 0.6) * 0.05);
  });

  return g;
}

/** Chuveiro e lava-olhos de emergência detalhado e oco (NBR 16291):
 *  - Lava-olhos deslocado LATERALMENTE (fora debaixo da ducha superior!)
 *  - Animação do lava-olhos PURAMENTE rotacional (tampas, alavanca EMPURRE, pedal e giro suave da água na bacia). */
function montarChuveiroEmergencia(lab3d = null) {
  const ch = grupo('Chuveiro e lava-olhos de emergência');
  let chuveiroOn = false, tempoChuv = 0;
  let lavaOlhosOn = false, tempoLO = 0;
  let pedalOn = false;

  // Subgrupos independentes para clicar separadamente em SOMENTE CHUVEIRO ou SOMENTE LAVA-OLHOS!
  const grpChuveiro = new THREE.Group();
  const grpLavaOlhos = new THREE.Group();
  ch.add(grpChuveiro, grpLavaOlhos);

  // Base flangeada aparafusada no piso
  const flangePiso = cilindro(0.11, 0.125, 0.022, 'pinturaVerde', 0x15803d, 20);
  flangePiso.position.y = 0.011;
  ch.add(flangePiso);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const parf = cilindro(0.01, 0.01, 0.03, 'inox', null, 6);
    parf.position.set(Math.cos(a) * 0.085, 0.024, Math.sin(a) * 0.085);
    ch.add(parf);
  }

  // Coluna principal galvanizada verde com conexões T e braçadeira na parede lateral esquerda
  const col = cilindro(0.024, 0.024, 2.38, 'pinturaVerde', 0x16a34a, 16);
  col.position.y = 1.19;
  ch.add(col);
  for (const yAnel of [0.95, 1.85, 2.34]) {
    const luva = cilindro(0.033, 0.033, 0.065, 'pinturaVerde', 0x15803d, 14);
    luva.position.y = yAnel;
    ch.add(luva);
  }
  const supPar = caixa(0.84, 0.04, 0.05, 'pinturaVerde', 0x15803d);
  supPar.position.set(-0.42, 1.85, 0);
  ch.add(supPar);
  const chapaPar = caixa(0.028, 0.16, 0.14, 'inoxEscuro');
  chapaPar.position.set(-0.83, 1.85, 0);
  ch.add(chapaPar);

  // --- LAVA-OLHOS DESLOCADO PARA O LADO (+Z = 0.62 m — completamente fora debaixo da ducha superior!) ---
  const xLO = 0.06, zLO = 0.62;
  // Ramal horizontal verde saindo da coluna (0, 0.95, 0) para o lado até a bacia oca do lava-olhos
  const ramalLO = tubo([V(0, 0.95, 0), V(xLO, 0.95, zLO * 0.45), V(xLO, 0.95, zLO)], { raio: 0.016, chave: 'pinturaVerde', cor: 0x16a34a, flanges: false });
  grpLavaOlhos.add(ramalLO);
  const valvLO = cilindro(0.024, 0.024, 0.055, 'latao', null, 12);
  valvLO.rotation.x = Math.PI / 2;
  valvLO.position.set(xLO, 0.95, zLO * 0.56);
  grpLavaOlhos.add(valvLO);

  // Alavanca amarela EMPURRE (rotaciona suavemente no eixo X ao acionar!)
  const placaEmp = new THREE.Group();
  placaEmp.position.set(xLO + 0.05, 0.96, zLO * 0.56);
  grpLavaOlhos.add(placaEmp);
  const hasteEmp = cilindro(0.007, 0.007, 0.14, 'inox', null, 8); hasteEmp.position.y = 0.07; placaEmp.add(hasteEmp);
  const paEmp = caixa(0.014, 0.14, 0.11, 'pinturaAmarela', 0xfacc15); paEmp.position.set(0.01, 0.14, 0); placaEmp.add(paEmp);

  // Pedal amarelo articulado no piso diretamente abaixo do lava-olhos (rotação pura no eixo X!)
  const pedalPiv = new THREE.Group();
  pedalPiv.position.set(xLO, 0.05, zLO * 0.46);
  grpLavaOlhos.add(pedalPiv);
  const hastePed = caixa(0.022, 0.012, 0.24, 'inox'); hastePed.position.z = 0.12; pedalPiv.add(hastePed);
  const chapaPed = caixa(0.11, 0.014, 0.11, 'pinturaAmarela', 0xfacc15); chapaPed.position.set(0, 0.008, 0.22); pedalPiv.add(chapaPed);
  grpLavaOlhos.add(tubo([V(xLO, 0.065, zLO * .46), V(0, 0.065, 0.08), V(0.035, 0.16, 0.035), V(0.035, 0.95, 0.035)],
    { raio: 0.005, chave: 'inox', flanges: false }));

  // Bacia verdadeiramente oca deslocada para o lado + ralo + sifão conectado à coluna
  const perfilBacia = [
    [0.026, 0.0],
    [0.088, 0.0],
    [0.165, 0.055],
    [0.188, 0.105],
    [0.204, 0.112],
    [0.204, 0.096],
    [0.178, 0.045],
    [0.096, -0.01],
    [0.026, -0.01],
  ];
  const bacia = torno(perfilBacia, 'pinturaAmarela', 0xfacc15, 32);
  bacia.position.set(xLO, 0.99, zLO);
  grpLavaOlhos.add(bacia);
  const raloLO = cilindro(0.028, 0.028, 0.01, 'inoxEscuro', 0x1e293b, 16);
  raloLO.position.set(xLO, 0.992, zLO);
  grpLavaOlhos.add(raloLO);
  const sifaoLO = tubo([V(xLO, 0.98, zLO), V(xLO, 0.85, zLO), V(xLO * 0.5, 0.82, zLO * 0.45), V(0, 0.8, 0)], { raio: 0.014, chave: 'inoxEscuro', flanges: false });
  grpLavaOlhos.add(sifaoLO);

  const matAguaChuv = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 2 bicos arejadores alinhados ao longo de X (lado esquerdo/direito do rosto voltado para a coluna) com tampas que APENAS ROTACIONAM!
  const tampasLO = [];
  const jatosLO = [];
  for (const sx of [-0.072, 0.072]) {
    const bx = xLO + sx;
    const bicoBase = cilindro(0.012, 0.014, 0.052, 'latao', null, 12);
    bicoBase.position.set(bx, 1.035, zLO);
    grpLavaOlhos.add(bicoBase);
    const aerador = cilindro(0.016, 0.013, 0.018, 'pinturaVerde', 0x16a34a, 12);
    aerador.position.set(bx, 1.066, zLO);
    grpLavaOlhos.add(aerador);

    // Tampa protetora articulada na borda externa do bico (rotação pura em Z ao abrir!)
    const tampaPiv = new THREE.Group();
    tampaPiv.position.set(bx + Math.sign(sx) * 0.016, 1.076, zLO);
    const tp = cilindro(0.017, 0.017, 0.006, 'pinturaAmarela', 0xfacc15, 12);
    tp.position.x = -Math.sign(sx) * 0.016;
    tampaPiv.add(tp);
    grpLavaOlhos.add(tampaPiv);
    tampasLO.push({ piv: tampaPiv, dir: Math.sign(sx) });

    // Arco parabólico contínuo e estável de água saindo do arejador para o centro da bacia (SEM escalar/pular!)
    const curvaJ = new THREE.CatmullRomCurve3([
      V(bx, 1.076, zLO),
      V(xLO + sx * 0.55, 1.22, zLO),
      V(xLO + sx * 0.14, 1.18, zLO),
      V(xLO, 1.005, zLO),
    ]);
    const jato = new THREE.Mesh(new THREE.TubeGeometry(curvaJ, 22, 0.0095, 10, false), matAguaChuv);
    jato.visible = false;
    jato.userData.ignorarRaio = true;
    ch.add(jato);
    jatosLO.push(jato);
  }
  // Lâmina d'água com anéis suaves giratórios na bacia (animação puramente rotacional!)
  const laminaLO = new THREE.Group();
  laminaLO.position.set(xLO, 1.008, zLO);
  laminaLO.visible = false;
  laminaLO.userData.ignorarRaio = true;
  const discoAguaLO = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.088, 0.014, 24), matAguaChuv);
  laminaLO.add(discoAguaLO);
  const redLO = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.005, 6, 20, Math.PI * 1.4), matAguaChuv);
  redLO.rotation.x = Math.PI / 2;
  redLO.position.y = 0.009;
  laminaLO.add(redLO);
  ch.add(laminaLO);

  // --- CHUVEIRO DE EMERGÊNCIA SUPERIOR COM CRIVO OCO (deslocado para +X = 0.44, -Z = -0.14, longe do lava-olhos!) ---
  const xCh = 0.44, zCh = -0.14;
  const br = tubo([V(0, 2.34, 0), V(xCh * 0.5, 2.34, zCh * 0.5), V(xCh, 2.34, zCh), V(xCh, 2.24, zCh)], { raio: 0.02, chave: 'pinturaVerde', cor: 0x16a34a, flanges: false });
  grpChuveiro.add(br);
  const valvCh = cilindro(0.028, 0.028, 0.06, 'latao', null, 12);
  valvCh.rotation.z = Math.PI / 2;
  valvCh.position.set(0.2, 2.34, -0.06);
  grpChuveiro.add(valvCh);

  const perfilCrivo = [
    [0.022, 0.11],
    [0.026, 0.11],
    [0.145, 0.008],
    [0.145, 0.0],
    [0.132, 0.0],
    [0.022, 0.095],
  ];
  const crivo = torno(perfilCrivo, 'pinturaAmarela', 0xfacc15, 28);
  crivo.position.set(xCh, 2.13, zCh);
  grpChuveiro.add(crivo);
  const crivoDisco = cilindro(0.125, 0.125, 0.006, 'inoxEscuro', 0x334155, 24);
  crivoDisco.position.set(xCh, 2.142, zCh);
  grpChuveiro.add(crivoDisco);

  const hastePux = new THREE.Group();
  hastePux.position.set(0.2, 2.34, 0.02);
  grpChuveiro.add(hastePux);
  const varao = cilindro(0.007, 0.007, 0.72, 'inox', null, 8);
  varao.position.y = -0.36;
  hastePux.add(varao);
  const triang = malha(new THREE.TorusGeometry(0.062, 0.01, 8, 3), 'pinturaAmarela', 0xfacc15);
  triang.rotation.z = Math.PI / 2;
  triang.position.y = -0.76;
  hastePux.add(triang);

  const cortina = new THREE.Group();
  cortina.position.set(xCh, 2.13, zCh);
  cortina.visible = false;
  cortina.userData.ignorarRaio = true;
  ch.add(cortina);
  const fios = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = i < 6 ? 0.048 : 0.105;
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.013, 2.11, 8), matAguaChuv);
    fio.position.set(Math.cos(a) * rad, -1.055, Math.sin(a) * rad);
    fio.userData.ignorarRaio = true;
    cortina.add(fio);
    fios.push(fio);
  }
  const ondasChao = [];
  for (let i = 0; i < 2; i++) {
    const onda = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.009, 8, 28), matAguaChuv);
    onda.rotation.x = Math.PI / 2;
    onda.position.set(0, -2.115, 0);
    onda.userData.ignorarRaio = true;
    cortina.add(onda);
    ondasChao.push(onda);
  }

  aoAtualizar(ch, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    if (chuveiroOn) {
      tempoChuv += dt;
      if (tempoChuv > 6.0) { chuveiroOn = false; tempoChuv = 0; }
    }
    if (lavaOlhosOn) {
      tempoLO += dt;
      if (tempoLO > 6.0) { lavaOlhosOn = false; tempoLO = 0; }
    }
    if (!chuveiroOn || !lavaOlhosOn) pedalOn = false;
    cortina.visible = chuveiroOn;
    laminaLO.visible = lavaOlhosOn;
    // Jatos do lava-olhos estáveis (sem pular/escalar) + rotação pura nas tampas, alavanca, pedal e água na bacia!
    for (const j of jatosLO) j.visible = lavaOlhosOn;
    if (lavaOlhosOn) {
      laminaLO.rotation.y += dt * 4.5;
    }
    if (chuveiroOn) {
      fios.forEach((f, idx) => {
        const s = 0.82 + 0.24 * Math.sin(t * 26 + idx * 1.4);
        f.scale.set(s, 1, s);
      });
      ondasChao.forEach((o, idx) => {
        const u = (t * 2.0 + idx * 0.5) % 1;
        o.scale.setScalar(0.65 + u * 2.2);
      });
    }
    const k = Math.min(1, dt * 12);
    hastePux.position.y += ((chuveiroOn ? 2.27 : 2.34) - hastePux.position.y) * k;
    placaEmp.rotation.x += ((lavaOlhosOn ? -0.52 : 0) - placaEmp.rotation.x) * k;
    pedalPiv.rotation.x += ((pedalOn ? 0.25 : 0) - pedalPiv.rotation.x) * k;
    for (const tp of tampasLO) {
      const alvo = lavaOlhosOn ? -tp.dir * 1.55 : 0;
      tp.piv.rotation.z += (alvo - tp.piv.rotation.z) * k;
    }
  });

  interativo(grpChuveiro, {
    id: 'lab:chuveiro_ducha',
    instr: null,
    titulo: () => 'Chuveiro de Emergência (Ducha superior)',
    dica: () => (chuveiroOn ? 'Ducha ligada · Clique na alça triangular ou crivo para desligar' : 'Clique na alça triangular amarela ou no crivo para acionar SOMENTE o chuveiro'),
    acao: () => {
      chuveiroOn = !chuveiroOn;
      tempoChuv = 0;
      lab3d?.som?.tocar('jato');
    },
  });

  interativo(pedalPiv, {
    id: 'lab:pedal_emergencia', instr: null,
    titulo: 'Pedal de emergência',
    dica: () => pedalOn ? 'Clique para desligar a ducha e o lava-olhos' : 'Clique para acionar a ducha e o lava-olhos juntos',
    acao: () => {
      pedalOn = !pedalOn;
      chuveiroOn = lavaOlhosOn = pedalOn;
      tempoChuv = tempoLO = 0;
      lab3d?.som?.tocar('jato');
      lab3d?.app?.lab?.avisar(pedalOn ? 'Ducha e lava-olhos acionados pelo pedal.' : 'Ducha e lava-olhos desligados.');
    },
  });
  interativo(grpLavaOlhos, {
    id: 'lab:lava_olhos',
    instr: null,
    titulo: () => 'Lava-olhos de Emergência (Bacia oca)',
    dica: () => lavaOlhosOn ? 'Clique na bacia ou na placa EMPURRE para fechar o lava-olhos' : 'Clique na bacia ou na placa EMPURRE para acionar o lava-olhos',
    acao: () => {
      lavaOlhosOn = !lavaOlhosOn;
      tempoLO = 0;
      lab3d?.som?.tocar('jato');
    },
  });

  return ch;
}

export function ambiente(tipo = 'fabrica', { largura = 16, prof = 12, lab3d = null, integrado = false } = {}) {
  const g = grupo(`ambiente:${tipo}`);

  if (tipo === 'campo') {
    if (!integrado) {
      g.add(piso(90, 'grama'));
      g.add(montarCeuEFloresta({ raio: 145, excluir: { xMin: -18, xMax: 18, zMin: -14, zMax: 14 }, incluirChao: false }));
    }
    const fimCerca = integrado ? 3 : 5;
    const vaoCerca = integrado ? 2.68 : 2.6;
    for (let i = -fimCerca; i <= fimCerca; i++) {
      const p = cilindro(0.06, 0.07, 1.15, 'madeira', null, 6);
      p.position.set(i * vaoCerca, 0.57, -7.2);
      g.add(p);
    }
    for (const y of [0.42, 0.88]) {
      const trav = caixa(2*fimCerca*vaoCerca+.18,0.055,0.04,'madeira');
      trav.position.set(0, y, -7.2);
      g.add(trav);
    }
    return g;
  }

  const h = tipo === 'adega' ? 4.2 : 5.2;

  if (tipo === 'lab') {
    const zFundo = -prof / 2;       // -4.20 m (mantém toda a bancada, capelas e cartazes no alinhamento exato!)
    const zFrente = 6.6;            // +6.60 m (fecha o laboratório com folga confortável para a câmera geral dentro da sala!)
    const profTotal = zFrente - zFundo; // 10.80 m
    const zMid = (zFundo + zFrente) / 2;
    const zPar = zFundo + 0.12;
    const hw = largura / 2;

    // Cenário florestal externo ao redor de todo o laboratório fechado: céu em gradiente, sol, nuvens e mata!
    const paisagem = montarCeuEFloresta({
      raio: 145,
      excluir: { xMin: -hw - 2.8, xMax: hw + 2.8, zMin: zFundo - 2.8, zMax: zFrente + 3.2 },
      incluirChao: true,
      animar: false,
    });
    g.add(paisagem);

    // Piso epóxi interno cobrindo toda a sala fechada + pequena calçada externa diante da porta dupla
    const pisoInt = caixa(largura + 0.4, 0.06, profTotal + 1.6, 'pisoLab');
    pisoInt.position.set(0, -0.029, zMid + 0.6);
    pisoInt.receiveShadow = true;
    pisoInt.castShadow = false;
    g.add(pisoInt);

    // --- PAREDE ESQUERDA FECHADA (x = -hw) ---
    const latEsqG = grupo('Parede Esquerda');
    g.add(latEsqG);
    const latEsq = caixa(0.22, h, profTotal, 'parede');
    latEsq.position.set(-hw, h / 2, zMid);
    latEsq.castShadow = false;
    latEsqG.add(latEsq);
    const dadoL = caixa(0.03, 2.45, profTotal - 0.1, 'azulejoLab');
    dadoL.position.set(-hw + 0.12, 1.225, zMid);
    dadoL.castShadow = false;
    latEsqG.add(dadoL);
    const frisoL = caixa(0.045, 0.035, profTotal - 0.1, 'inox');
    frisoL.position.set(-hw + 0.13, 2.46, zMid);
    latEsqG.add(frisoL);

    // --- PAREDE TRASEIRA COM VÃOS REAIS DE JANELAS PANORÂMICAS PARA A FLORESTA (sem tampar a vista!) ---
    // Faixa inferior contínua (y = 0..2.45) + barrado azulejado + friso inox
    const parTrInf = caixa(largura, 2.46, 0.22, 'parede');
    parTrInf.position.set(0, 1.23, zFundo);
    parTrInf.castShadow = false;
    g.add(parTrInf);
    const dadoF = caixa(largura - 0.1, 2.45, 0.03, 'azulejoLab');
    dadoF.position.set(0, 1.225, zPar);
    dadoF.castShadow = false;
    g.add(dadoF);
    const frisoF = caixa(largura - 0.1, 0.035, 0.045, 'inox');
    frisoF.position.set(0, 2.46, zPar + 0.01);
    g.add(frisoF);

    // Pilares de canto traseiros (esquerda e direita) + viga superior contínua (y = 4.92..5.2)
    for (const sx of [-1, 1]) {
      const pilTr = caixa(0.55, h - 2.46, 0.22, 'parede');
      pilTr.position.set(sx * (hw - 0.275), 2.46 + (h - 2.46) / 2, zFundo);
      pilTr.castShadow = false;
      g.add(pilTr);
    }
    const vigaTr = caixa(largura, 0.28, 0.22, 'parede');
    vigaTr.position.set(0, h - 0.14, zFundo);
    vigaTr.castShadow = false;
    g.add(vigaTr);

    // Helper para caixilhos de janela panorâmica de alumínio + vidro transparente real!
    const montantesFundo = new Set();
    const criarJanelaFundo = (x1, x2, y1, y2, nDiv = 3) => {
      const wJ = x2 - x1, hJ = y2 - y1, xc = (x1 + x2) / 2, yc = (y1 + y2) / 2;
      const vid = caixa(wJ - 0.06, hJ - 0.06, 0.018, 'vidro');
      vid.position.set(xc, yc, zFundo);
      vid.castShadow = false;
      vid.userData.ignorarRaio = true;
      g.add(vid);
      for (const yy of [y1 + 0.03, y2 - 0.03]) {
        const tr = caixa(wJ, 0.06, 0.14, 'aluminio'); tr.position.set(xc, yy, zFundo); g.add(tr);
      }
      for (let k = 0; k <= nDiv; k++) {
        const x = x1 + (k / nDiv) * wJ;
        const chave = x.toFixed(4);
        if (montantesFundo.has(chave)) continue;
        montantesFundo.add(chave);
        const mont = caixa(0.055, hJ, 0.14, 'aluminio');
        mont.position.set(x, yc, zFundo);
        g.add(mont);
      }
    };
    // Faixa envidraçada contínua acima do revestimento, incluindo os antigos vãos dos quadros.
    for (const [x1, x2, divisoes] of [
      [-hw + 0.55, -4.45, 2], [-4.45, -3.3, 1], [-3.3, -1.3, 2],
      [-1.3, 1.3, 2], [1.3, 2.95, 2], [2.95, 4.25, 1], [4.25, hw - 0.55, 3],
    ]) criarJanelaFundo(x1, x2, 2.46, h - 0.28, divisoes);

    // --- PAREDE DIREITA COM GRANDE JANELA PANORÂMICA REAL VOLTADA PARA A FLORESTA E O SOL! ---
    const latDirG = grupo('Parede Direita');
    g.add(latDirG);
    const zJan1 = -2.5, zJan2 = 5.4, yJan1 = 1.42, yJan2 = 4.35;
    const dirInf = caixa(0.22, yJan1, profTotal, 'parede'); dirInf.position.set(hw, yJan1 / 2, zMid); dirInf.castShadow = false; latDirG.add(dirInf);
    const dadoDInf = caixa(0.03, yJan1, profTotal - 0.1, 'azulejoLab'); dadoDInf.position.set(hw - 0.12, yJan1 / 2, zMid); dadoDInf.castShadow = false; latDirG.add(dadoDInf);
    const dirSup = caixa(0.22, h - yJan2, profTotal, 'parede'); dirSup.position.set(hw, yJan2 + (h - yJan2) / 2, zMid); dirSup.castShadow = false; latDirG.add(dirSup);
    const dTras = zJan1 - zFundo;
    const dirTras = caixa(0.22, yJan2 - yJan1, dTras, 'parede'); dirTras.position.set(hw, (yJan1 + yJan2) / 2, zFundo + dTras / 2); dirTras.castShadow = false; latDirG.add(dirTras);
    const dFrente = zFrente - zJan2;
    const dirFrente = caixa(0.22, yJan2 - yJan1, dFrente, 'parede'); dirFrente.position.set(hw, (yJan1 + yJan2) / 2, zJan2 + dFrente / 2); dirFrente.castShadow = false; latDirG.add(dirFrente);
    const wJD = zJan2 - zJan1, hJD = yJan2 - yJan1, zcD = (zJan1 + zJan2) / 2, ycD = (yJan1 + yJan2) / 2;
    const vidDir = caixa(0.018, hJD - 0.06, wJD - 0.06, 'vidro');
    vidDir.position.set(hw, ycD, zcD);
    vidDir.castShadow = false;
    vidDir.userData.ignorarRaio = true;
    latDirG.add(vidDir);
    for (const yy of [yJan1 + 0.03, ycD + 0.25, yJan2 - 0.03]) {
      const trD = caixa(0.14, 0.06, wJD, 'aluminio'); trD.position.set(hw, yy, zcD); latDirG.add(trD);
    }
    for (let k = 0; k <= 5; k++) {
      const mtD = caixa(0.14, hJD, 0.055, 'aluminio');
      mtD.position.set(hw, ycD, zJan1 + (k / 5) * wJD);
      latDirG.add(mtD);
    }

    // --- PAREDE FRONTAL FECHADA (z = +6.60) COM JANELAS PANORÂMICAS + PORTA DUPLA DE LABORATÓRIO ABRÍVEL! ---
    const parFrenteG = grupo('Parede Frontal e Porta');
    g.add(parFrenteG);
    const wPortaVao = 2.24, hPortaVao = 2.38;
    const xP1 = -wPortaVao / 2, xP2 = wPortaVao / 2;
    // Paredes inferiores à esquerda e à direita do vão da porta + barrado azulejado interno
    const wLatFr = hw - xP2;
    for (const sx of [-1, 1]) {
      const cxFr = sx * (xP2 + wLatFr / 2);
      const pFrInf = caixa(wLatFr, 2.46, 0.22, 'parede'); pFrInf.position.set(cxFr, 1.23, zFrente); pFrInf.castShadow = false; parFrenteG.add(pFrInf);
      const dadFr = caixa(wLatFr - 0.08, 2.45, 0.03, 'azulejoLab'); dadFr.position.set(cxFr, 1.225, zFrente - 0.12); dadFr.castShadow = false; parFrenteG.add(dadFr);
      const frisFr = caixa(wLatFr - 0.08, 0.035, 0.045, 'inox'); frisFr.position.set(cxFr, 2.46, zFrente - 0.13); parFrenteG.add(frisFr);
      // Pilares laterais emoldurando o vão da porta e os cantos frontais
      const pilCanto = caixa(0.65, h - 2.46, 0.22, 'parede'); pilCanto.position.set(sx * (hw - 0.325), 2.46 + (h - 2.46) / 2, zFrente); pilCanto.castShadow = false; parFrenteG.add(pilCanto);
      const pilPorta = caixa(0.55, h - 2.46, 0.22, 'parede'); pilPorta.position.set(sx * (xP2 + 0.275), 2.46 + (h - 2.46) / 2, zFrente); pilPorta.castShadow = false; parFrenteG.add(pilPorta);
      // Grande janela panorâmica frontal olhando para a floresta externa!
      const jx1 = sx < 0 ? -hw + 0.65 : xP2 + 0.55;
      const jx2 = sx < 0 ? xP1 - 0.55 : hw - 0.65;
      const wJF = jx2 - jx1, hJF = h - 0.28 - 2.46, xJF = (jx1 + jx2) / 2, yJF = (2.46 + h - 0.28) / 2;
      const vidFr = caixa(wJF - 0.06, hJF - 0.06, 0.018, 'vidro'); vidFr.position.set(xJF, yJF, zFrente); vidFr.castShadow = false; vidFr.userData.ignorarRaio = true; parFrenteG.add(vidFr);
      for (const yy of [2.49, h - 0.31]) {
        const trF = caixa(wJF, 0.06, 0.14, 'aluminio'); trF.position.set(xJF, yy, zFrente); parFrenteG.add(trF);
      }
      for (let k = 0; k <= 3; k++) {
        const mtF = caixa(0.055, hJF, 0.14, 'aluminio'); mtF.position.set(jx1 + (k / 3) * wJF, yJF, zFrente); parFrenteG.add(mtF);
      }
    }
    // Bandeira sólida acima da porta + viga frontal superior contínua + placa luminosa SAÍDA
    const pSobrePorta = caixa(wPortaVao, h - hPortaVao, 0.22, 'parede'); pSobrePorta.position.set(0, hPortaVao + (h - hPortaVao) / 2, zFrente); pSobrePorta.castShadow = false; parFrenteG.add(pSobrePorta);
    const vigaFr = caixa(largura, 0.28, 0.22, 'parede'); vigaFr.position.set(0, h - 0.14, zFrente); vigaFr.castShadow = false; parFrenteG.add(vigaFr);
    // Batente metálico da porta dupla
    for (const sx of [-1, 1]) {
      const batV = caixa(0.06, hPortaVao, 0.25, 'aluminio'); batV.position.set(sx * (wPortaVao / 2 - 0.02), hPortaVao / 2, zFrente); parFrenteG.add(batV);
    }
    const batSup = caixa(wPortaVao + 0.04, 0.06, 0.25, 'aluminio'); batSup.position.set(0, hPortaVao - 0.02, zFrente); parFrenteG.add(batSup);
    // Placa luminosa verde SAÍDA / EXIT voltada para o interior do laboratório
    const cxSaida = caixa(0.56, 0.22, 0.055, 'plasticoEscuro', 0x0f293a); cxSaida.position.set(0, hPortaVao + 0.24, zFrente - 0.13); parFrenteG.add(cxSaida);
    const visSaida = visorTexto({ w: 0.5, h: 0.17, px: 280, fundo: '#15803d', cor: '#ffffff', linhas: () => [{ t: 'SAÍDA  ➔', big: true }, { t: 'EMERGÊNCIA · LAB', cor: '#bbf7d0' }] });
    visSaida.rotation.y = Math.PI;
    visSaida.position.set(0, hPortaVao + 0.24, zFrente - 0.16);
    parFrenteG.add(visSaida);

    // 2 Folhas articuladas da Porta Dupla de Laboratório (com visor de vidro oco real, barra antipânico e dobradiças!)
    let portaLabAberta = false;
    let angPortaLab = 0;
    let passagemMapa = null;
    const folhasPorta = [];
    for (const sx of [-1, 1]) {
      const wF = wPortaVao / 2 - 0.055, hF = hPortaVao - 0.05;
      const piv = new THREE.Group();
      piv.position.set(sx * (wPortaVao / 2 - 0.045), 0, zFrente);
      parFrenteG.add(piv);
      const dir = -sx; // cresce em direção ao centro
      // Folha vazada com janela vertical real (montante dobradiça, montante fecho, travessa inferior, travessa superior + vidro)
      const wVis = 0.28, hVis = 1.05, yVis1 = 1.02, yVis2 = yVis1 + hVis;
      const xVisC = dir * (wF * 0.56);
      const wHinge = wF * 0.56 - wVis / 2;
      const wFecho = wF - wHinge - wVis;
      const corP = 0xf1f5f9;
      const pInf = caixa(wF, yVis1, 0.052, 'plastico', corP); pInf.position.set(dir * wF / 2, yVis1 / 2, 0); piv.add(pInf);
      const pSup = caixa(wF, hF - yVis2, 0.052, 'plastico', corP); pSup.position.set(dir * wF / 2, yVis2 + (hF - yVis2) / 2, 0); piv.add(pSup);
      const m1 = caixa(wHinge, hVis, 0.052, 'plastico', corP); m1.position.set(dir * (wHinge / 2), yVis1 + hVis / 2, 0); piv.add(m1);
      const m2 = caixa(wFecho, hVis, 0.052, 'plastico', corP); m2.position.set(dir * (wF - wFecho / 2), yVis1 + hVis / 2, 0); piv.add(m2);
      // Moldura alumínio + vidro transparente real do visor da porta
      const vidP = caixa(wVis - 0.02, hVis - 0.02, 0.014, 'vidro'); vidP.position.set(xVisC, yVis1 + hVis / 2, 0); vidP.castShadow = false; piv.add(vidP);
      // Chapa bate-maca em aço inox na base + barra antipânico horizontal interna + puxador externo
      const kick = caixa(wF - 0.04, 0.28, 0.06, 'inoxEscovado'); kick.position.set(dir * wF / 2, 0.16, 0); piv.add(kick);
      const barraPan = caixa(wF * 0.72, 0.048, 0.04, 'inox'); barraPan.position.set(dir * wF / 2, 0.96, -0.05); piv.add(barraPan);
      const puxExt = cilindro(0.011, 0.011, 0.34, 'inox', null, 12); puxExt.position.set(dir * (wF - 0.14), 1.05, 0.055); piv.add(puxExt);
      // 3 dobradiças inox
      for (const yh of [0.32, 1.18, 2.02]) {
        const dob = cilindro(0.012, 0.012, 0.09, 'inoxEscuro', null, 10);
        dob.position.set(0, yh, 0.026);
        piv.add(dob);
      }
      folhasPorta.push({ piv, sx });
      if (lab3d) {
        interativo(piv, {
          id: `lab:porta:${sx < 0 ? 'esq' : 'dir'}`,
          instr: null,
          titulo: () => `Porta Dupla do Laboratório (${portaLabAberta ? 'Aberta' : 'Fechada'})`,
          dica: () => (portaLabAberta ? 'Clique para fechar a porta dupla de saída' : 'Clique para ABRIR a porta dupla para a área florestal externa'),
          acao: () => {
            portaLabAberta = !portaLabAberta;
            lab3d.som.tocar('vidro');
            lab3d.app?.lab?.avisar(portaLabAberta ? 'Porta dupla do laboratório aberta!' : 'Porta dupla do laboratório fechada.');
          },
        });
      }
    }

    // --- TETO ACÚSTICO FECHADO (y = h = 5.2 m) COM PERFIS METÁLICOS, GRELHAS DE AR E ROSÁCEAS ---
    const tetoG = grupo('Teto do Laboratório');
    g.add(tetoG);
    const lajeTeto = caixa(largura + 0.45, 0.16, profTotal + 0.45, 'parede');
    lajeTeto.position.set(0, h + 0.08, zMid);
    lajeTeto.castShadow = false;
    lajeTeto.userData.neveSuperficie='telhado';
    tetoG.add(lajeTeto);
    // Perfis longitudinais e transversais do forro modular acústico + 3 grelhas de insuflamento HVAC
    for (let gx = -6; gx <= 6; gx += 3) {
      const perfZ = caixa(0.04, 0.028, profTotal - 0.2, 'aluminio');
      perfZ.position.set(gx, h - 0.014, zMid);
      perfZ.castShadow = false;
      tetoG.add(perfZ);
    }
    for (let gz = -2.4; gz <= 5.4; gz += 2.6) {
      const perfX = caixa(largura - 0.2, 0.028, 0.04, 'aluminio');
      perfX.position.set(0, h - 0.014, gz);
      perfX.castShadow = false;
      tetoG.add(perfX);
    }
    for (const ax of [-4.5, 0, 4.5]) {
      const difAr = caixa(0.62, 0.032, 0.62, 'inoxEscovado');
      difAr.position.set(ax, h - 0.016, 2.2);
      difAr.castShadow = false;
      tetoG.add(difAr);
    }

    // 4 Luminárias LED lineares suspensas (bancada + capelas) + 2 luminárias frontais (corredor da porta)
    const posLum = [[-3.4, -0.95], [0.0, -0.95], [3.4, -0.95], [6.7, -0.95], [-2.8, 3.3], [2.8, 3.3]];
    for (const [lx, lz] of posLum) {
      const calha = caixa(2.2, 0.055, 0.24, 'aluminio');
      calha.position.set(lx, 4.45, lz);
      calha.castShadow = false;
      tetoG.add(calha);
      const dif = new THREE.Mesh(
        new THREE.PlaneGeometry(2.12, 0.19),
        new THREE.MeshBasicMaterial({ color: 0xfff5db }),
      );
      dif.rotation.x = Math.PI / 2;
      dif.position.set(lx, 4.421, lz);
      tetoG.add(dif);
      for (const dx of [-0.9, 0.9]) {
        const cabo = cilindro(0.004, 0.004, 0.75, 'inoxEscuro', null, 6);
        cabo.position.set(lx + dx, 4.82, lz);
        tetoG.add(cabo);
      }
    }

    // A visibilidade das paredes precisa acompanhar a câmera mesmo na vista geral.
    const tonsMapa = {parede:0x566261,azulejoLab:0x71827e,pisoLab:0x798784};
    g.userData.integrarAoMapa = passagem => {
      passagemMapa = passagem;
      paisagem.visible = !passagem;
      tetoG.visible = parFrenteG.visible = latEsqG.visible = latDirG.visible = true;
      g.traverse(o => {
        const chave = o.userData.matKey;
        if (!tonsMapa[chave]) return;
        if (!Object.hasOwn(o.userData,'corOriginalLab')) o.userData.corOriginalLab = o.userData.cor;
        o.userData.cor = passagem ? tonsMapa[chave] : o.userData.corOriginalLab;
        o.material = material(chave,undefined,o.userData.cor);
      });
    };
    g.userData.portaLivre = () => angPortaLab > .93;
    g.userData.atualizarCameraLab = true;
    aoAtualizar(g, (anim) => {
      const dt = anim?.dt ?? 0.016;
      angPortaLab += (((passagemMapa ? passagemMapa() : portaLabAberta) ? 1.58 : 0) - angPortaLab) * Math.min(1, dt * 7.5);
      for (const f of folhasPorta) f.piv.rotation.y = f.sx * angPortaLab;
      const cam = anim?.camera?.position;
      if (cam && !passagemMapa) {
        tetoG.visible = cam.y < h - 0.12;
        parFrenteG.visible = cam.z < zFrente - 0.16;
        latEsqG.visible = cam.x > -hw + 0.16;
        latDirG.visible = cam.x < hw - 0.16;
      }
    });

    // Cartazes científicos/segurança centralizados nos 3 pilares arquitetônicos da parede de fundo
    const texPer = texturaCartazLab('periodica');
    if (texPer) {
      const quadroP = caixa(2.28, 1.44, 0.035, 'aluminio');
      quadroP.position.set(0, 1.69, zPar + 0.02);
      g.add(quadroP);
      const faceP = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 1.36),
        new THREE.MeshPhysicalMaterial({ map: texPer, roughness: 0.28, clearcoat: 0.55, clearcoatRoughness: 0.15 }),
      );
      faceP.position.set(0, 1.69, zPar + 0.04);
      g.add(faceP);
    }
    const texSeg = texturaCartazLab('normas');
    if (texSeg) {
      const quadroN = caixa(1.04, 0.78, 0.025, 'aluminio');
      quadroN.position.set(2.45, 2.04, zPar + 0.02);
      g.add(quadroN);
      const faceN = new THREE.Mesh(
        new THREE.PlaneGeometry(0.98, 0.72),
        new THREE.MeshStandardMaterial({ map: texSeg, roughness: 0.48 }),
      );
      faceN.position.set(2.45, 2.04, zPar + 0.036);
      g.add(faceN);
    }
    const texChuv = texturaCartazLab('seguranca');
    if (texChuv) {
      // Fixada na parede lateral esquerda bem acima do chuveiro/lava-olhos
      const placaC = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.51),
        new THREE.MeshStandardMaterial({ map: texChuv, roughness: 0.35 }),
      );
      placaC.rotation.y = Math.PI / 2;
      placaC.position.set(-hw + 0.15, 2.13, -1.75);
      g.add(placaC);
    }

    // Escorredor de vidrarias (pegboard inclinado de polipropileno com pinos) no pilar esquerdo sobre a pia
    const escG = grupo('Escorredor de vidrarias');
    escG.position.set(-4.48, 1.99, zPar + 0.04);
    g.add(escG);
    const placaEsc = caixa(0.76, 0.62, 0.026, 'plastico', 0xe2e8f0);
    escG.add(placaEsc);
    const calhaEsc = caixa(0.76, 0.04, 0.08, 'plasticoAzul', 0x1d58c8);
    calhaEsc.position.set(0, -0.31, 0.03);
    escG.add(calhaEsc);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const pino = cilindro(0.006, 0.008, 0.11, 'plastico', 0xf8fafc, 8);
        pino.rotation.x = Math.PI / 2 - 0.52;
        pino.position.set(-0.28 + c * 0.14, -0.16 + r * 0.16, 0.055);
        escG.add(pino);
      }
    }

    // Chuveiro e lava-olhos de emergência ancorado à parede esquerda (com lava-olhos deslocado para o lado!)
    const ch = montarChuveiroEmergencia(lab3d);
    ch.position.set(-hw + 0.95, 0, -1.75);
    g.add(ch);
    return g;
  }

  const chave = tipo === 'adega' ? 'cimento' : 'piso';
  if (integrado) {
    const pisoLocal = caixa(largura,.12,prof,'pedraVinicola',0x9c8f7a);
    pisoLocal.position.y = -.06;
    g.add(pisoLocal);
  } else g.add(piso(Math.max(largura, prof) * 2.2, chave));
  if (tipo === 'fabrica') {
    if (!integrado) g.add(montarCeuEFloresta({
      raio: 145,
      excluir: { xMin: -largura / 2 - 4, xMax: largura / 2 + 4, zMin: -prof / 2 - 4, zMax: prof / 2 + 6 },
      incluirChao: false,
    }));
  }

  const corPar = tipo === 'adega' ? 'tijolo' : integrado ? 'rebocoVinicola' : 'parede';
  const tinta = integrado ? 0x65726c : null;
  const parede = caixa(largura, h, 0.22, corPar,tinta);
  parede.position.set(0, h / 2, -prof / 2);
  parede.castShadow = false;
  g.add(parede);
  const lat = caixa(0.22, h, prof, corPar,tinta);
  lat.position.set(-largura / 2, h / 2, 0);
  lat.castShadow = false;
  g.add(lat);

  if (tipo === 'fabrica') {
    const dadoF = caixa(largura - 0.1, 1.65, 0.04, 'ceramica', integrado ? 0x626e66 : 0xf3f6f8);
    dadoF.position.set(0, 0.825, -prof / 2 + 0.12);
    dadoF.castShadow = false;
    g.add(dadoF);
    const dadoL = caixa(0.04, 1.65, prof - 0.1, 'ceramica', integrado ? 0x626e66 : 0xf3f6f8);
    dadoL.position.set(-largura / 2 + 0.12, 0.825, 0);
    dadoL.castShadow = false;
    g.add(dadoL);
    const faixa = caixa(largura * 0.88, 0.012, 0.12, 'pinturaAmarela');
    faixa.position.set(0, 0.006, prof / 2 - 1.4);
    g.add(faixa);
    const can = caixa(largura * 0.82, 0.018, 0.24, 'inoxEscuro');
    can.position.set(0, 0.009, -prof / 2 + 0.65);
    g.add(can);
    for (let i = -2; i <= 2; i++) {
      const px = (i * largura) / 5;
      const pil = caixa(0.18, h, 0.18, 'pintura', 0x6f8396);
      pil.position.set(px, h / 2, -prof / 2 + 0.22);
      g.add(pil);
    }
    for (const wx of [-largura * 0.28, largura * 0.28]) {
      const jan = caixa(2.6, 1.1, 0.08, 'vidro', 0xd8eeff);
      jan.position.set(wx, 3.3, -prof / 2 + 0.11);
      g.add(jan);
      const mold = caixa(2.72, 0.08, 0.12, 'inoxEscuro');
      mold.position.set(wx, 2.75, -prof / 2 + 0.12);
      g.add(mold);
    }
    const viga = caixa(largura, 0.16, 0.16, 'pinturaVermelha', 0x9e3a2e);
    viga.position.set(0, h - 0.2, -prof / 2 + 0.25);
    g.add(viga);
  } else if (tipo === 'adega') {
    for (let i = -2; i <= 2; i++) {
      const px = (i * largura) / 5;
      const pil = caixa(0.24, h, 0.24, 'madeira');
      pil.position.set(px, h / 2, -prof / 2 + 0.22);
      g.add(pil);
    }
    const viga = caixa(largura, 0.24, 0.24, 'madeira');
    viga.position.set(0, h - 0.15, -prof / 2 + 0.22);
    g.add(viga);
    for (const ax of [-3.2, 3.2]) {
      const sup = caixa(0.12, 0.22, 0.12, 'ferro');
      sup.position.set(ax, 2.6, -prof / 2 + 0.18);
      g.add(sup);
      const luz = esfera(0.11, 'brasa', 0xffc864);
      luz.position.set(ax, 2.72, -prof / 2 + 0.26);
      g.add(luz);
    }
  }

  return g;
}

/** Placa explicativa no cenário (ex.: “Esta rota começa no recebimento”). */
export function placa(texto, { w = 3, h = 0.9 } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#7a5a1a'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
  ctx.fillStyle = '#2a2210'; ctx.font = 'bold 44px system-ui, sans-serif';
  const palavras = texto.split(' '); let linha = '', y = 70;
  for (const p of palavras) {
    const t = linha + p + ' ';
    if (ctx.measureText(t).width > c.width - 60) { ctx.fillText(linha, 30, y); y += 54; linha = p + ' '; } else linha = t;
  }
  ctx.fillText(linha, 30, y);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  return m;
}
