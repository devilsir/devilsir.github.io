import * as THREE from '../../vendor/three.module.js';

const acabamento = {
  inox:[0xb4c4c8,.65], grafite:[0x354349,.22], creme:[0xe4ddc9,.08], verde:[0x547663,.12],
  madeira:[0x885538,.02], carvalho:[0xbd8f60,.02], cobre:[0xc48450,.55], latao:[0xcbab75,.53],
  vidro:[0xb5e3e3,.08,.29], tela:[0x287794,.20], papel:[0xd4b080,.02], terracota:[0xa85f46,.02],
  terra:[0x514031,.04], folha:[0x47773f,.03], broto:[0x86a950,.04], bordô:[0x824158,.10],
  vinho:[0x6a6241,.20], mel:[0xc88a32,.14], branco:[0xf1f1e8,.10], roxo:[0x665374,.05],
};

export function materiaisCatalogoJogo() {
  return Object.fromEntries(Object.entries(acabamento).map(([nome,[color,metalness,opacity=1]]) => [nome,
    new THREE.MeshStandardMaterial({color,metalness,roughness:nome === 'vidro' ? .22 : .55,
      opacity,transparent:opacity < 1,depthWrite:opacity === 1})]));
}

import { modeloArmarioVinhos } from './moveis_vinho_decorativos.js';

export function modeloCatalogoJogo(id,materiais) {
  if (id==='cristaleira') return modeloArmarioVinhos();
  const raiz = new THREE.Group();
  const peca = (geo,x,y,z,mat) => {
    const obj = new THREE.Mesh(geo,materiais[mat]);
    obj.position.set(x,y,z);
    raiz.add(obj);
    return obj;
  };
  const caixa = (w,h,d,x,y,z,mat) => peca(new THREE.BoxGeometry(w,h,d),x,y,z,mat);
  const redondo = (r1,r2,h,x,y,z,mat) => peca(new THREE.CylinderGeometry(r1,r2,h,20),x,y,z,mat);
  const bola = (x,y,z,sx,sy,sz,mat) => {
    const obj = peca(new THREE.SphereGeometry(1,12,8),x,y,z,mat);
    obj.scale.set(sx,sy,sz);
    return obj;
  };
  const perfil = (pontos,x,y,z,mat) => peca(new THREE.LatheGeometry(pontos.map(([r,h]) => new THREE.Vector2(r,h)),24),x,y,z,mat);
  const tubo = (pontos,r,mat) => {
    const curva = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
    return peca(new THREE.TubeGeometry(curva,20,r,6,false),0,0,0,mat);
  };

  function pernas(w,d,h,mat='grafite') {
    for (const x of [-w/2,w/2]) for (const z of [-d/2,d/2]) caixa(.09,h,.09,x,h/2,z,mat);
  }
  function bancada(mat='inox') {
    pernas(1.55,.68,.68);
    caixa(1.78,.095,.91,0,.70,0,mat);
    caixa(1.56,.055,.72,0,.23,0,mat);
  }
  function garrafa(x,y,z,mat='vinho',s=.65) {
    perfil([[.15,0],[.17,.05],[.17,.53],[.15,.6],[.073,.71],[.055,.79],[.055,.94],[.073,.95],[.073,1]],x,y,z,mat).scale.setScalar(s);
    redondo(.055*s,.055*s,.08*s,x,y+1.01*s,z,'latao');
    redondo(.174*s,.174*s,.25*s,x,y+.35*s,z,'creme');
  }
  function tanque(x,z,r=.57,h=1.48,mat='inox') {
    for (const dx of [-.68,.68]) for (const dz of [-.58,.58]) caixa(.074,.34,.074,x+dx*r,.17,z+dz*r,'grafite');
    perfil([[0,.28],[r*.65,.28],[r,.41],[r,h],[r*.88,h+.09],[.12,h+.14],[0,h+.14]],x,0,z,mat);
    for (const y of [.58,h-.16]) redondo(r+.014,r+.014,.035,x,y,z,'grafite');
    redondo(.12,.12,.08,x,h+.16,z,'grafite');
    caixa(.21,.14,.045,x,h-.24,z+r+.02,'tela');
    return h+.18;
  }
  function tela(x,y,z,w=.44,h=.24) {
    caixa(w,h,.065,x,y,z,'grafite');
    caixa(w-.067,h-.058,.012,x,y,z+.04,'tela');
    for (const i of [0,1]) caixa(w*.50,.014,.009,x-.04,y-.024+i*.044,z+.05,'branco');
  }
  function console(x,y,z,cor='creme') {
    caixa(.56,.24,.37,x,y+.12,z,cor);
    tela(x-.04,y+.15,z+.194,.37,.16);
    redondo(.04,.04,.035,x+.21,y+.26,z+.07,'grafite');
  }
  function vaso(x,z,r) {
    redondo(r,r*.69,r*1.24,x,r*.62,z,'terracota');
    redondo(r*1.055,r*1.055,.075,x,r*1.21,z,'terracota');
    redondo(r*.91,r*.91,.022,x,r*1.25,z,'terra');
    for (const [a,h] of [[0,2.65],[1.35,2.06],[2.7,2.3],[4.05,1.87],[5.36,2.17]]) {
      const dx = Math.cos(a)*r*.61, dz = Math.sin(a)*r*.61;
      tubo([[x,r*1.23,z],[x+dx*.36,r*1.64,z+dz*.36],[x+dx,r*h,z+dz]],.022,'folha');
      const folha = bola(x+dx,r*h,z+dz,r*.52,r*.16,r*.28,h > 2.2 ? 'broto' : 'folha');
      folha.rotation.y = -a;
      folha.rotation.z = .31;
    }
  }
  function caixaCultivo(x,z,w=.8,d=.6) {
    caixa(w,.13,d,x,.065,z,'madeira');
    caixa(w-.05,.03,d-.045,x,.138,z,'terra');
  }
  function pacote(cor='papel') {
    caixa(.77,.84,.29,-.22,.46,-.13,cor);
    caixa(.70,.065,.30,-.22,.88,-.13,'carvalho');
    caixa(.46,.32,.012,-.22,.48,.023,'creme');
    for (let i=0;i<3;i++) caixa(.24,.019,.013,-.22,.415+i*.052,.034,'grafite');
  }
  function frigorifico(vitrine=false) {
    const w = vitrine ? 1.72 : .95, h = vitrine ? 1.16 : 1.84;
    caixa(w,.19,.67,0,.13,0,'grafite');
    caixa(w,.13,.67,0,h,0,'inox');
    caixa(w,h-.25,.08,0,h*.55,-.29,'verde');
    for (const x of [-w/2+.046,w/2-.046]) caixa(.09,h-.1,.64,x,h*.55,0,'inox');
    for (const y of vitrine ? [.35,.68] : [.39,.83,1.27]) {
      caixa(w-.15,.05,.56,0,y,0,'inox');
      for (const x of [-1,0,1]) garrafa(x*w*.26,y+.027,-.038,x ? 'vinho' : 'roxo',vitrine ? .23 : .29);
    }
    caixa(w-.16,h-.24,.028,0,h*.55,.314,'vidro');
    caixa(.05,h*.29,.06,w*.37,h*.63,.35,'grafite');
  }

  switch (id) {
    case 'cultivo':
      caixaCultivo(0,0,1.6,.92);
      for (const x of [-.54,0,.54]) for (const z of [-.23,.23]) {
        redondo(.022,.028,.33,x,.28,z,'folha');
        bola(x-.08,.38,z,.14,.039,.062,'broto');
        bola(x+.08,.45,z+.04,.13,.035,.071,'folha');
      }
      tubo([[-.91,.22,-.46],[-.64,.48,-.38],[.46,.44,-.40],[.91,.23,-.34]],.043,'tela');
      break;
    case 'prensa':
      pernas(1.4,.86,.29); caixa(1.57,.11,1.04,0,.35,0,'grafite');
      perfil([[.53,.02],[.53,.54],[.59,.55],[.59,.61],[.52,.62]],-.25,.40,0,'inox');
      for (const x of [-.8,.30]) caixa(.10,1.42,.13,x,1.08,0,'bordô');
      caixa(1.21,.16,.20,-.25,1.78,0,'bordô');
      redondo(.056,.056,.61,-.25,1.47,0,'grafite'); redondo(.28,.28,.09,-.25,1.17,0,'inox');
      tanque(.87,-.16,.36,1.27); break;
    case 'brassagem':
      tanque(-.13,0,.71,1.22,'cobre');
      tubo([[.48,1.31,0],[.94,1.33,0],[.96,.55,0],[.69,.55,.25]],.058,'inox');
      console(.83,.24,.34); break;
    case 'engenho':
    case 'alambique':
      tanque(-.30,0,.56,1.25,'cobre');
      tubo([[-.30,1.42,0],[-.28,1.90,0],[.38,1.91,0],[.81,1.41,0],[.83,1.18,0]],.085,'cobre');
      tanque(.84,0,.33,1.06,id === 'engenho' ? 'grafite' : 'inox');
      if (id === 'engenho') for (const z of [.40,.58]) redondo(.11,.11,.69,-.40,.50,z,'inox').rotation.z = Math.PI/2;
      break;
    case 'misturador':
    case 'extrator':
    case 'tanqueCha': {
      const mel = id === 'extrator', cha = id === 'tanqueCha';
      tanque(-.30,0,mel ? .67 : .58,cha ? 1.18 : 1.55,mel ? 'cobre' : 'inox');
      caixa(.28,.20,.22,-.30,cha ? 1.44 : 1.80,0,cha ? 'verde' : 'grafite');
      tubo([[.22,.64,.18],[.52,.58,.18],[.69,.75,.18],[.91,.75,.18]],.047,mel ? 'cobre' : 'inox');
      if (cha || mel) garrafa(.76,.14,.42,'mel',.56);
      else tanque(.74,-.22,.30,1.23,'tela');
      break;
    }
    case 'cafeteira':
      caixa(1.28,.13,.82,0,.12,0,'grafite'); caixa(1.18,.71,.46,0,.53,-.15,'grafite');
      caixa(1.22,.24,.77,0,.95,.008,'inox'); tela(0,.91,.40,.34,.14);
      for (const x of [-.32,.29]) {
        redondo(.10,.10,.28,x,.70,.22,'grafite');
        redondo(.126,.092,.18,x,.30,.23,'creme');
        redondo(.098,.098,.013,x,.396,.23,'madeira');
        peca(new THREE.TorusGeometry(.079,.019,8,14),x+.13,.32,.23,'creme');
      }
      redondo(.17,.13,.31,.39,1.24,-.16,'vidro'); break;
    case 'vidraria':
      bancada('carvalho'); redondo(.027,.027,.83,-.59,1.16,-.11,'grafite');
      redondo(.041,.033,.70,-.34,1.25,-.10,'vidro'); redondo(.021,.02,.56,-.34,1.26,-.10,'tela');
      perfil([[.15,0],[.17,.05],[.045,.29],[.041,.38],[.06,.39]],-.34,.76,-.10,'vidro');
      perfil([[.10,0],[.12,.04],[.12,.35],[.13,.36]],.48,.76,.19,'vidro'); break;
    case 'labPh':
    case 'labBalanca':
    case 'labCromato':
      bancada('creme'); console(-.36,.75,.08,id === 'labCromato' ? 'inox' : 'creme');
      if (id === 'labCromato') {
        caixa(.74,.62,.52,.44,1.06,-.08,'creme'); tela(.44,1.18,.19,.54,.16);
        for (let i=0;i<5;i++) caixa(.30,.018,.024,.41,.91+i*.047,.19,'grafite');
        garrafa(.62,.75,.32,'vidro',.32);
      } else if (id === 'labBalanca') {
        caixa(.57,.09,.48,.45,.82,.10,'inox'); caixa(.54,.31,.44,.45,1,.10,'vidro');
        perfil([[.12,0],[.14,.04],[.14,.12],[.045,.23],[.04,.27]],.45,.87,.1,'creme');
      } else {
        redondo(.037,.037,.65,.43,1.06,-.16,'inox'); tubo([[.01,.85,.04],[.24,1.39,-.12],[.46,1.31,-.13]],.023,'grafite');
        redondo(.13,.10,.26,.48,.91,.16,'vidro'); redondo(.09,.08,.15,.48,.87,.16,'tela');
      }
      break;
    case 'labMetodos':
    case 'labPreparo':
      bancada(id === 'labPreparo' ? 'carvalho' : 'creme'); console(.55,.75,.10);
      for (const x of [-.58,-.18]) {
        redondo(.024,.024,.72,x,1.07,-.13,'inox');
        perfil([[.075,0],[.145,.16],[.10,.27],[.042,.34],[.041,.62]],x+.12,.76,.04,'vidro');
        redondo(.046,.038,.39,x+.12,1.18,.04,'tela');
      }
      tubo([[-.46,1.35,.04],[-.25,1.51,.04],[-.06,1.33,.04]],.026,'grafite'); break;
    case 'labFrio': frigorifico(); break;
    case 'labCapelas':
      for (const x of [-.65,.65]) {
        caixa(1.17,.73,.76,x,.39,0,'verde'); caixa(1.21,.085,.79,x,.79,0,'inox');
        caixa(1.18,.73,.08,x,1.18,-.32,'creme');
        for (const dx of [-.55,.55]) caixa(.08,.82,.74,x+dx,1.20,0,'inox');
        caixa(1.19,.27,.78,x,1.70,0,'verde'); caixa(1.00,.48,.031,x,1.28,.364,'vidro');
        caixa(.78,.041,.055,x,1.05,.37,'inox'); garrafa(x-.18,.85,0,'tela',.32);
      }
      break;
    case 'labOptica':
      bancada('creme'); console(.42,.75,.03);
      caixa(.50,.075,.39,-.37,.80,.13,'grafite');
      tubo([[-.33,.82,-.04],[-.59,1.03,-.14],[-.57,1.31,-.09],[-.37,1.44,.05]],.092,'creme');
      redondo(.095,.095,.33,-.30,1.45,.11,'grafite').rotation.x = -.49;
      caixa(.40,.055,.28,-.37,1.03,.10,'inox'); break;
    case 'envase':
      bancada(); caixa(1.79,.15,.43,0,.83,.17,'grafite');
      for (const x of [-.67,.68]) caixa(.075,.76,.09,x,1.08,-.14,'inox');
      caixa(1.47,.20,.44,0,1.53,-.13,'verde');
      for (const x of [-.48,-.14,.20,.53]) {
        redondo(.028,.028,.17,x,1.34,.19,'inox'); garrafa(x,.91,.21,'vinho',.29);
      }
      break;
    case 'barris':
      caixa(1.46,.09,.82,0,.08,0,'madeira');
      for (const x of [-.38,.37]) caixa(.12,.20,.78,x,.16,0,'grafite');
      perfil([[0,-.49],[.40,-.49],[.48,-.27],[.52,0],[.48,.27],[.40,.49],[0,.49]],0,.70,0,'carvalho').rotation.x = Math.PI/2;
      for (const z of [-.30,-.16,.16,.30]) redondo(Math.abs(z) > .2 ? .48 : .51,Math.abs(z) > .2 ? .48 : .51,.047,0,.70,z,'grafite').rotation.x = Math.PI/2;
      redondo(.087,.087,.039,0,.69,.51,'latao').rotation.x = Math.PI/2; break;
    case 'caixa':
      caixa(1.70,.54,.77,0,.29,0,'verde'); caixa(1.78,.083,.84,0,.59,0,'carvalho');
      for (let i=0;i<11;i++) caixa(.053,.40,.035,(i-5)*.138,.29,.40,'madeira');
      caixa(.10,.24,.084,.29,.74,-.03,'grafite'); tela(.29,.94,-.03,.65,.41);
      caixa(.45,.042,.22,.29,.652,.24,'grafite'); caixa(.31,.073,.31,-.51,.66,.11,'inox');
      caixa(.21,.018,.23,-.51,.70,.11,'tela'); break;
    case 'vitrine': frigorifico(true); break;
    case 'circulador':
      caixa(.87,.09,.57,0,.08,0,'grafite'); redondo(.053,.082,.65,0,.34,0,'inox');
      for (const r of [.43,.34,.22]) peca(new THREE.TorusGeometry(r,.019,8,28),0,.96,.095,'inox');
      for (const a of [0,2.094,4.189]) {
        const pa = bola(Math.sin(a)*.19,.96+Math.cos(a)*.19,.074,.112,.24,.038,'verde'); pa.rotation.z = -a-.45;
      }
      redondo(.11,.11,.14,0,.96,.10,'grafite').rotation.x = Math.PI/2; break;
    case 'climatizador':
      caixa(1.23,.71,.59,0,.39,0,'creme'); tela(.38,.58,.31,.32,.15);
      caixa(1.06,.32,.04,0,.27,.30,'grafite');
      for (let i=0;i<6;i++) caixa(1.01,.022,.056,0,.144+i*.052,.334,'inox'); break;
    case 'higrometro':
      caixa(.79,.93,.24,0,.50,0,'grafite'); caixa(.72,.85,.07,0,.50,.14,'creme');
      tela(0,.64,.19,.61,.32); for (const x of [-.16,0,.16]) caixa(.09,.062,.04,x,.32,.19,'verde'); break;
    case 'lavagem':
      bancada(); caixa(1.29,.12,.55,0,.76,.02,'grafite'); caixa(1.22,.08,.49,0,.78,.02,'inox');
      tubo([[.31,.75,-.30],[.31,1.15,-.30],[.31,1.24,-.11],[.31,1.13,.065]],.039,'inox');
      garrafa(-.59,.75,-.15,'tela',.31); break;
    case 'plantas': vaso(-.40,.09,.28); vaso(.37,-.11,.35); break;
    case 'tapete':
      caixa(1.93,.032,1.13,0,.032,0,'verde');
      for (const z of [-.49,.49]) caixa(1.83,.009,.035,0,.053,z,'latao');
      for (const x of [-.89,.89]) caixa(.032,.010,.98,x,.053,0,'latao');
      for (let i=0;i<5;i++) caixa(.16,.011,.16,(i-2)*.23,.052,0,'carvalho').rotation.y = Math.PI/4;
      for (const z of [-.55,.55]) for (let i=0;i<17;i++) caixa(.021,.012,.11,(i-8)*.106,.022,z+.043*Math.sign(z),'papel');
      break;
    case 'quadros':
    case 'fachada': {
      const quadro = id === 'quadros';
      const molduras = quadro ? [[-.46,.57,.72,.86],[.39,.48,.64,.68]] : [[0,.55,1.88,.69]];
      for (const [x,y,w,h] of molduras) {
        caixa(w,h,.15,x,y,0,'madeira'); caixa(w-.12,h-.12,.02,x,y,.083,quadro ? 'creme' : 'verde');
        if (quadro) {
          caixa(w-.18,h*.28,.015,x,y-h*.14,.10,'broto');
          redondo(.12,.12,.014,x+.075,y+.13,.109,'mel').rotation.x = Math.PI/2;
          for (const dx of [-.13,0,.12]) caixa(.11,.020,.014,x+dx,y-.10,.113,'folha').rotation.z = -.40;
        } else {
          for (const dx of [-.29,-.17,-.05,.07,.19,.31]) caixa(.072,.13,.018,x+dx,y+.055,.11,'latao');
          caixa(.94,.023,.021,x,y-.10,.11,'latao');
        }
      }
      break;
    }
    case 'pendentes':
      for (const [x,y] of [[-.53,.57],[.02,.32],[.53,.65]]) {
        perfil([[.29,0],[.30,.035],[.24,.17],[.12,.28],[.075,.29]],x,y,0,'latao');
        bola(x,y+.028,0,.14,.079,.14,'creme');
        redondo(.019,.019,1.13-y-.28,x,(1.13+y+.28)/2,0,'grafite');
      }
      caixa(1.46,.07,.20,0,1.16,0,'grafite'); break;
    case 'banco':
      pernas(1.44,.39,.53,'madeira'); caixa(1.67,.13,.54,0,.59,0,'carvalho');
      for (const x of [-.72,.72]) caixa(.075,.52,.082,x,.78,-.24,'madeira');
      for (const y of [.81,.99]) caixa(1.63,.11,.074,0,y,-.24,'carvalho');
      for (const x of [-.52,0,.52]) caixa(.47,.08,.44,x,.69,.026,'bordô'); break;
    case 'degustacao':
      bancada('carvalho'); garrafa(-.44,.75,.10,'vinho',.67); garrafa(.02,.75,-.23,'bordô',.55);
      for (const x of [.22,.54]) perfil([[.10,0],[.10,.023],[.023,.028],[.021,.19],[.083,.20],[.13,.31],[.118,.40]],x,.75,.13,'vidro');
      break;
    case 'analises':
      caixa(1.18,.17,.66,0,.11,0,'creme');
      for (const [x,mat] of [[-.42,'mel'],[-.14,'tela'],[.14,'vidro'],[.42,'roxo']]) garrafa(x,.20,.01,mat,.55);
      break;
    case 'embalagens':
      caixa(1.31,.13,.79,0,.085,0,'carvalho');
      for (const x of [-.62,.62]) caixa(.074,.46,.78,x,.28,0,'madeira');
      for (const z of [-.37,.37]) caixa(1.31,.34,.06,0,.23,z,'carvalho');
      for (const x of [-.40,0,.40]) for (const z of [-.19,.19]) garrafa(x,.16,z,z > 0 ? 'vinho' : 'vidro',.73); break;
    case 'limpeza':
      redondo(.42,.34,.52,-.24,.29,.05,'verde'); redondo(.437,.437,.048,-.24,.56,.05,'inox');
      tubo([[-.65,.52,.05],[-.55,.95,.05],[-.24,1.03,.05],[.08,.92,.05],[.18,.52,.05]],.023,'grafite');
      garrafa(.50,.06,-.09,'tela',.64); caixa(.40,.085,.28,.44,.066,.33,'mel'); break;
    default: {
      const cores = {vinho:'roxo',cerveja:'papel',cachaca:'verde',refrigerante:'bordô',hidromel:'mel',uisque:'carvalho',vodca:'tela',gim:'verde',kombucha:'mel',cafe:'madeira'};
      const cor = cores[id] ?? 'papel';
      pacote(cor);
      caixaCultivo(.31,.24,.60,.51);
      for (let i=0;i<10;i++) {
        const x = .10+i%3*.18, z = .05+Math.floor(i/3)*.105;
        if (id === 'vinho') {
          for (const [dx,dy] of [[0,.04],[.03,.09],[-.045,.09]]) bola(x+dx,.17+dy,z,.044,.043,.043,'roxo');
        } else if (['cachaca','gim'].includes(id)) {
          redondo(.015,.023,.2,x,.26,z,'folha'); bola(x+.027,.36,z,.063,.019,.035,'broto');
        } else bola(x,.18,z,.057,.028,.041,cor);
      }
    }
  }
  return raiz;
}
