/*
 * O retrato: lê o modelo, monta olhos, pálpebras, boca, óculos e busto, e
 * expõe um objeto simples para o resto da página comandar.
 */
(function () {
  "use strict";

  const { MathUtils: M, Vector3 } = THREE;
  const L = window.Luzes;

  /* ------------------------------------------------------------ carregamento */

  function base64ParaBuffer(texto) {
    const bruto = atob(texto), saida = new Uint8Array(bruto.length);
    for (let i = 0; i < bruto.length; i++) saida[i] = bruto.charCodeAt(i);
    return saida.buffer;
  }

  // Aberta com dois cliques, a página não pode ler arquivos vizinhos: usa a cópia em texto.
  function buscarLocal(caminho) {
    return new Promise((ok, erro) => {
      const s = document.createElement("script");
      s.src = caminho;
      s.onload = () => (window.PERSONAGEM_LOCAL ? ok(base64ParaBuffer(window.PERSONAGEM_LOCAL)) : erro(new Error("cópia local vazia")));
      s.onerror = () => erro(new Error("cópia local não encontrada"));
      document.head.appendChild(s);
    }).finally(() => { window.PERSONAGEM_LOCAL = null; });
  }

  async function buscar(config, aoProgresso) {
    if (location.protocol === "file:") return buscarLocal(config.modeloLocal);
    const r = await fetch(config.modelo);
    if (!r.ok) throw new Error(`modelo respondeu ${r.status}`);
    const total = Number(r.headers.get("Content-Length")) || config.tamanho;
    if (!r.body || !r.body.getReader) return r.arrayBuffer();
    const leitor = r.body.getReader(), partes = [];
    let lido = 0;
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      partes.push(value);
      lido += value.length;
      aoProgresso(Math.min(1, lido / total));
    }
    const tudo = new Uint8Array(lido);
    let p = 0;
    for (const parte of partes) { tudo.set(parte, p); p += parte.length; }
    return tudo.buffer;
  }

  // Leitor de GLB só com o que este modelo usa: malhas estáticas e texturas JPEG.
  async function lerGLB(buffer) {
    const dv = new DataView(buffer);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("arquivo do modelo inválido");
    const tam = dv.getUint32(12, true);
    const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, tam)));
    const inicio = 20 + tam + 8;
    const tipos = { 5122: Int16Array, 5123: Uint16Array, 5126: Float32Array }, itens = { SCALAR: 1, VEC2: 2, VEC3: 3 };
    const atributo = (i) => {
      const a = doc.accessors[i], v = doc.bufferViews[a.bufferView], T = tipos[a.componentType];
      const n = v.byteStride ? v.byteStride / T.BYTES_PER_ELEMENT : itens[a.type];
      return new THREE.BufferAttribute(new T(buffer, inicio + (v.byteOffset || 0), a.count * n), n, !!a.normalized);
    };
    const textura = (i) => new Promise((ok, erro) => {
      const im = doc.images[doc.textures[i].source], v = doc.bufferViews[im.bufferView];
      const url = URL.createObjectURL(new Blob([new Uint8Array(buffer, inicio + v.byteOffset, v.byteLength)], { type: im.mimeType }));
      const img = new Image();
      img.onload = () => {
        const t = new THREE.Texture(img);
        t.flipY = false; t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
        URL.revokeObjectURL(url);
        ok(t);
      };
      img.onerror = () => erro(new Error("textura do modelo não abriu"));
      img.src = url;
    });
    const texturas = await Promise.all(doc.textures.map((_, i) => textura(i)));
    const nos = {};
    for (const no of doc.nodes) {
      const malha = doc.meshes[no.mesh], p = malha.primitives[0], g = new THREE.BufferGeometry();
      g.setAttribute("position", atributo(p.attributes.POSITION));
      g.setAttribute("normal", atributo(p.attributes.NORMAL));
      g.setAttribute("uv", atributo(p.attributes.TEXCOORD_0));
      g.setIndex(atributo(p.indices));
      nos[no.name] = { geometria: g, posicao: no.translation || [0, 0, 0], extras: malha.extras || {}, textura: texturas[doc.materials[p.material].pbrMetallicRoughness.baseColorTexture.index] };
    }
    return nos;
  }

  /* --------------------------------------------------------------- materiais */

  const boca = { value: 0 };

  // Todo material do retrato recebe os reflexos do globo; o do rosto também abre a boca.
  function receberGlobo(material, { rosto = false, ganho = 1 } = {}) {
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, L.uniforms, { uBoca: boca });
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vMundo;${rosto ? "\nattribute float aBoca; uniform float uBoca;" : ""}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>${rosto ? "\ntransformed.y+=aBoca*uBoca; transformed.z-=abs(aBoca)*uBoca*.25;" : ""}`)
        .replace("#include <project_vertex>", "#include <project_vertex>\nvMundo=(modelMatrix*vec4(transformed,1.)).xyz;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vMundo; ${L.GLSL}`)
        .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>${rosto ? `
          // a textura não separa os materiais: armação escura brilha, prata dos piercings vira metal
          { float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)), mn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
            float preto=1.-smoothstep(.006,.022,mx); float cinza=(1.-smoothstep(.10,.26,(mx-mn)/max(mx,.001)))*smoothstep(.10,.22,mx);
            roughnessFactor=mix(roughnessFactor,.24,preto); roughnessFactor=mix(roughnessFactor,.22,cinza); metalnessFactor=mix(metalnessFactor,.85,cinza); }` : ""}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          vec3 nM=inverseTransformDirection(normal,viewMatrix);
          ${rosto ? `{ // sala refletida, só no que brilha: armação, alargador e piercings
            vec3 R=reflect(normalize(vMundo-cameraPosition),nM); float brilho=1.-smoothstep(.24,.5,roughnessFactor);
            vec3 sala=vec3(.016,.026,.023)+vec3(1.,.90,.78)*1.7*smoothstep(.80,.93,dot(R,vec3(-.60,.50,.624)))+uCores[2]*1.1*smoothstep(.74,.95,dot(R,vec3(.90,.24,-.36)))+uCores[1]*.9*smoothstep(.74,.95,dot(R,vec3(-.90,.10,-.42)))+vec3(.8,.9,.86)*.5*smoothstep(.90,.97,dot(R,vec3(.25,.85,.464)));
            float F=.05+.5*pow(1.-max(dot(nM,normalize(cameraPosition-vMundo)),0.),4.);
            totalEmissiveRadiance+=sala*mix(vec3(F),diffuseColor.rgb*1.5,metalnessFactor)*brilho*(.35+.65*uPenumbra); }` : ""}
          { // no retrato os reflexos chegam de frente; vindos de cima eles só riscariam a testa
            vec3 origem=vec3(0.,.12,2.1), dG=normalize(uGlobo+origem-vMundo);
            float w=max(0.,(dot(nM,dG)+.1)/1.1);
            totalEmissiveRadiance+=(diffuseColor.rgb*2.1+.02)*luzDoGlobo(vMundo-origem)*w*${ganho.toFixed(2)}; }`);
    };
    material.customProgramCacheKey = () => `globo-${rosto}-${ganho}`;
    return material;
  }

  /* -------------------------------------------------------------------- boca */

  // Um só campo de deslocamento para lábios e pele: abre no meio, morre nos cantos.
  function prepararBoca(no) {
    const p = no.geometria.attributes.position, n = p.count, d = new Float32Array(n);
    const [s0, sn] = no.extras.labioSuperior, [i0, inn] = no.extras.labioInferior;
    const linha = 0.249, meia = 0.128, abertura = 0.038;
    const suave = (a, b, x) => { const t = M.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n; i++) {
      const x = p.getX(i) - 0.006, y = p.getY(i), z = p.getZ(i);
      const lateral = Math.pow(Math.max(0, 1 - (x * x) / (meia * meia)), 0.8);
      const superior = i >= s0 && i < s0 + sn, inferior = i >= i0 && i < i0 + inn;
      if (!superior && !inferior && (z < 0.12 || y > 0.36 || lateral === 0)) continue;
      const frente = superior || inferior ? 1 : suave(0.12, 0.24, z);
      if (inferior || (!superior && y < linha)) d[i] = -abertura * lateral * suave(0.07, 0.205, y) * frente;
      else d[i] = abertura * 0.16 * lateral * (1 - suave(0.285, 0.34, y)) * frente;
    }
    no.geometria.setAttribute("aBoca", new THREE.BufferAttribute(d, 1));
  }

  /* ----------------------------------------------------------------- pálpebras */

  function criarPalpebra(raio, cima, pele) {
    const g = new THREE.SphereGeometry(raio, 40, 14, 0, Math.PI * 2, cima ? 0 : Math.PI / 2, Math.PI / 2);
    const grupo = new THREE.Group();
    grupo.add(new THREE.Mesh(g, pele));
    if (cima) {
      const cilios = new THREE.Mesh(new THREE.TorusGeometry(raio * 1.004, 0.0034, 6, 36, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1a0d08, roughness: 0.7 }));
      cilios.rotation.x = Math.PI / 2;
      grupo.add(cilios);
    }
    return grupo;
  }

  /* -------------------------------------------------------------------- busto */

  // Seções elípticas empilhadas: [y, meia-largura, meia-profundidade]
  function tubo(secoes, lados, relevo) {
    const P = [], I = [];
    secoes.forEach(([y, rx, rz], i) => {
      for (let j = 0; j <= lados; j++) {
        const a = (j / lados) * Math.PI * 2, k = relevo(i, a);
        P.push(Math.sin(a) * (rx + k), y, Math.cos(a) * (rz + k));
      }
    });
    const w = lados + 1;
    for (let i = 0; i < secoes.length - 1; i++) for (let j = 0; j < lados; j++) {
      const a = i * w + j;
      I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
    const fundo = P.length / 3;
    P.push(0, secoes[0][0], 0);
    for (let j = 0; j < lados; j++) I.push(fundo, j, j + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    // fecha a costura entre o primeiro e o último lado
    const n = g.attributes.normal;
    for (let i = 0; i < secoes.length; i++) {
      const a = i * w, b = a + lados;
      const v = new Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  }

  function amostrar(pontos, quantos) {
    const curva = new THREE.CatmullRomCurve3(pontos.map(([y, rx, rz]) => new Vector3(rx, y, rz)), false, "centripetal");
    return Array.from({ length: quantos + 1 }, (_, i) => {
      const v = curva.getPoint(i / quantos);
      return [v.y, v.x, v.z];
    });
  }

  const eixoGola = new Vector3(0.008, 0, -0.068);

  function articularPescoco(geometria, pele, busto, cabeca) {
    const { position: p, normal: n } = geometria.attributes;
    const indices = new THREE.BufferAttribute(new Uint8Array(p.count * 4), 4);
    const pesos = new THREE.BufferAttribute(new Float32Array(p.count * 4), 4);
    const radial = new Vector3(), normal = new Vector3();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // A base do GLB tem um corte oblíquo. A mandíbula fica rígida à frente dele.
      const altura = y + 0.30 * z;
      const queixo = M.smoothstep(z, 0.098, 0.165);
      const movel = Math.max(queixo, M.smoothstep(altura, 0.066, 0.177));
      indices.setX(i, 1);
      pesos.setXY(i, movel, 1 - movel);
      const base = 1 - Math.max(queixo, M.smoothstep(altura, 0.05, 0.151));
      if (!base) continue;
      const dx = x - eixoGola.x, dz = z + 0.074;
      p.setXYZ(i, x - base * dx * 0.12, M.lerp(y, altura - 0.113, base), M.lerp(z, eixoGola.z + dz * 0.88, base));
      radial.set(dx, 0, dz).normalize();
      normal.fromBufferAttribute(n, i).normalize().lerp(radial, base).normalize().multiplyScalar(32767).round();
      n.setXYZ(i, normal.x, normal.y, normal.z);
    }
    geometria.setAttribute("skinIndex", indices);
    geometria.setAttribute("skinWeight", pesos);
    const rosto = new THREE.SkinnedMesh(geometria, pele);
    busto.updateMatrixWorld(true);
    rosto.bind(new THREE.Skeleton([busto, cabeca]));
    return rosto;
  }

  function criarBusto() {
    const malha = receberGlobo(new THREE.MeshPhongMaterial({ color: 0x060908, specular: 0x000000, shininess: 1 }), { ganho: 2.2 });
    const gola = amostrar([
      [-0.114, 0.196, 0.188], [-0.028, 0.196, 0.188], [-0.012, 0.206, 0.198], [-0.008, 0.220, 0.212],
      [-0.02, 0.231, 0.223], [-0.05, 0.236, 0.228], [-0.087, 0.238, 0.23], [-0.102, 0.234, 0.226], [-0.106, 0.226, 0.218]
    ], 24);
    const corpo = amostrar([
      gola[gola.length - 1], [-0.112, 0.243, 0.222], [-0.132, 0.31, 0.244], [-0.182, 0.435, 0.265],
      [-0.26, 0.555, 0.285], [-0.37, 0.615, 0.30], [-0.60, 0.625, 0.31], [-1.5, 0.60, 0.31]
    ], 24);
    const canelado = (i, a) => i >= gola.length - 1 ? 0 :
      0.0042 * Math.pow(Math.abs(Math.cos(a * 34)), 0.7) * Math.sin(Math.PI * i / (gola.length - 1));
    const camisa = new THREE.Mesh(tubo(gola.concat(corpo.slice(1)), 340, canelado), malha);
    camisa.position.copy(eixoGola);
    return camisa;
  }

  /* ------------------------------------------------------------------- lentes */

  function criarLente(x, y, z, raio, rot) {
    const material = new THREE.ShaderMaterial({
      uniforms: Object.assign({ uEscuro: { value: 0 } }, L.uniforms),
      transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vU; varying vec3 vP; varying vec3 vN; void main(){ vU=uv*2.-1.; vec4 m=modelMatrix*vec4(position,1.); vP=m.xyz; vN=mat3(modelMatrix)*vec3(0.,0.,1.); gl_Position=projectionMatrix*viewMatrix*m; }`,
      fragmentShader: `precision highp float; varying vec2 vU; varying vec3 vP; varying vec3 vN; uniform float uEscuro; ${L.GLSL}
        void main(){
          vec3 V=normalize(cameraPosition-vP), N=normalize(vN+vec3(vU*.16,0.)), R=reflect(-V,N);
          float f=pow(1.-max(dot(N,V),0.),3.);
          // janela de luz macia, na diagonal, como em foto de estúdio
          float j=smoothstep(.10,.16,R.y+R.x*.55)*(1.-smoothstep(.20,.30,R.y+R.x*.55));
          vec3 c=vec3(.75,.88,.86)*j*.10+uCores[0]*pow(max(dot(R,normalize(vec3(-.1,.62,.78))),0.),26.)*.25*uForca;
          c+=vec3(1.)*uFlash*.25*(1.-uEscuro*.6)+vec3(.01,.02,.02)*f;
          c+=uEscuro*(vec3(.10,.16,.15)*smoothstep(-.4,1.,vU.y)*.30);
          float a=max(max(c.r,c.g),c.b); float esc=uEscuro*mix(.80,.97,smoothstep(-1.,.8,vU.y));
          float alfa=1.-(1.-esc)*(1.-min(1.,a));
          gl_FragColor=vec4(c/max(alfa,.001),alfa);
          #include <encodings_fragment>
        }`
    });
    const lente = new THREE.Mesh(new THREE.CircleGeometry(raio, 48), material);
    lente.position.set(x, y, z);
    lente.rotation.set(rot[0], rot[1], 0, "YXZ");
    lente.renderOrder = 8;
    return lente;
  }

  /* ---------------------------------------------------------------- montagem */

  async function carregar(config, aoProgresso) {
    const nos = await lerGLB(await buscar(config, aoProgresso));
    prepararBoca(nos.Cabeca);

    const busto = new THREE.Bone();
    const cabeca = new THREE.Bone();
    const base = new Vector3(eixoGola.x, 0.16, -0.018);
    cabeca.position.copy(base);
    const dentro = new THREE.Group();
    dentro.position.copy(base).negate();
    cabeca.add(dentro);
    busto.add(cabeca, criarBusto());

    const pele = receberGlobo(new THREE.MeshStandardMaterial({ map: nos.Cabeca.textura, roughness: 0.66, metalness: 0, skinning: true }), { rosto: true });
    busto.add(articularPescoco(nos.Cabeca.geometria, pele, busto, cabeca));

    const fundoBoca = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x140403 }));
    fundoBoca.scale.set(0.128, 0.056, 0.085);
    fundoBoca.position.set(0.006, 0.236, 0.205);
    const dentes = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0.9, 1.1), new THREE.MeshBasicMaterial({ color: 0x8f877a }));
    dentes.scale.set(0.078, 0.022, 0.090);
    dentes.position.set(0.006, 0.262, 0.212);
    dentro.add(fundoBoca, dentes);

    const matIris = receberGlobo(new THREE.MeshStandardMaterial({ map: nos.OlhoDireito.textura, roughness: 0.16, metalness: 0 }), { ganho: 0.5 });
    const matPalpebra = receberGlobo(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.50, 0.325, 0.150), roughness: 0.66, side: THREE.DoubleSide }));
    const olhos = [];
    for (const [nome, raio] of [["OlhoDireito", 0.0722], ["OlhoEsquerdo", 0.0746]]) {
      const no = nos[nome], globoOcular = new THREE.Group();
      globoOcular.position.fromArray(no.posicao);
      globoOcular.add(new THREE.Mesh(no.geometria, matIris));
      const cima = criarPalpebra(raio, true, matPalpebra), baixo = criarPalpebra(raio * 0.996, false, matPalpebra);
      cima.position.copy(globoOcular.position);
      baixo.position.copy(globoOcular.position);
      dentro.add(globoOcular, cima, baixo);
      olhos.push({ globoOcular, cima, baixo, centro: globoOcular.position.clone() });
    }

    const lentes = [criarLente(...config.lentes[0]), criarLente(...config.lentes[1])];
    dentro.add(...lentes);

    /* ---------------------------------------------------------------- estado */

    const estado = { arrasto: 0, vArrasto: 0, inclina: 0, vInclina: 0, segurando: false, yaw: 0, pitch: 0, roll: 0, olhar: new Vector3(0, 0.6, 4), palpebra: 0, aperto: 0, escuro: 0, piscaEm: 1.6, pisca: -1, falaAte: 0, volume: 0 };
    const alvoOlhar = new Vector3(0, 0.6, 4), tmp = new Vector3(), q = new THREE.Quaternion();

    const retrato = {
      grupo: busto, cabeca, lentes, olhos,
      estado,
      olharPara(v) { alvoOlhar.copy(v); },
      segurar() { estado.segurando = true; estado.vArrasto = estado.vInclina = 0; },
      arrastar(dx, dy) { estado.arrasto += dx * 0.0085; estado.inclina = M.clamp(estado.inclina + dy * 0.0045, -0.32, 0.34); },
      soltar() { estado.segurando = false; estado.arrasto = M.euclideanModulo(estado.arrasto + Math.PI, Math.PI * 2) - Math.PI; },
      piscar() { if (estado.pisca < 0) estado.pisca = 0; },
      falar(segundos) { estado.falaAte = Math.max(estado.falaAte, segundos); },
      calar() { estado.falaAte = 0; },

      // raio contra uma elipse do tamanho da cabeça: antes eram 629 mil triângulos por movimento do mouse
      acerta(raio) {
        cabeca.updateMatrixWorld();
        const inversa = new THREE.Matrix4();
        const r = raio.clone().applyMatrix4(inversa.copy(dentro.matrixWorld).invert());
        const testa = (cx, cy, cz, rx, ry, rz) => {
          const o = new Vector3((r.origin.x - cx) / rx, (r.origin.y - cy) / ry, (r.origin.z - cz) / rz), d = new Vector3(r.direction.x / rx, r.direction.y / ry, r.direction.z / rz);
          const a = d.dot(d), b = o.dot(d), c = o.dot(o) - 1;
          return b * b - a * c >= 0;
        };
        if (testa(0.006, 0.53, 0, 0.315, 0.49, 0.36) || testa(0.006, 0.45, -0.02, 0.385, 0.12, 0.1)) return true;
        r.copy(raio).applyMatrix4(inversa.copy(busto.matrixWorld).invert());
        return testa(eixoGola.x, 0.09, eixoGola.z, 0.19, 0.13, 0.18);
      },

      atualizar(tempo, dt, { calmo, estrobo, balanco }) {
        const e = estado;
        // mola da base: solta com um leve balanço, como um boneco de painel
        if (!e.segurando) {
          const k = calmo ? 40 : 58, c = calmo ? 13 : 7.2;
          for (let i = 0; i < 2; i++) {
            const h = dt / 2;
            e.vArrasto += (-k * e.arrasto - c * e.vArrasto) * h; e.arrasto += e.vArrasto * h;
            e.vInclina += (-k * 1.4 * e.inclina - c * e.vInclina) * h; e.inclina += e.vInclina * h;
          }
        }
        const inclinacaoTronco = e.inclina * 0.85;
        busto.rotation.set(inclinacaoTronco, e.arrasto, 0, "YXZ");

        // a cabeça acompanha com um terço do movimento, os olhos fazem o resto
        e.olhar.lerp(alvoOlhar, 1 - Math.exp(-dt * 9));
        cabeca.getWorldPosition(tmp);
        tmp.y += 0.48 - base.y;
        tmp.subVectors(e.olhar, tmp);
        const yaw = Math.atan2(tmp.x, Math.max(0.4, tmp.z)), pitch = Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z));
        const s = 1 - Math.exp(-dt * (calmo ? 3.2 : 5));
        e.yaw += (M.clamp(yaw * 0.62, -0.42, 0.42) - e.yaw) * s;
        e.pitch += (M.clamp(-pitch * 0.5, -0.22, 0.2) - e.pitch) * s;
        const respira = Math.sin(tempo * 1.1) * 0.006;
        cabeca.rotation.set(e.pitch + e.inclina - inclinacaoTronco + respira + (balanco || 0), e.yaw, -e.yaw * 0.10 + (calmo ? 0 : Math.sin(tempo * 0.7) * 0.008), "YXZ");
        busto.updateMatrixWorld(true);

        for (const o of olhos) {
          tmp.copy(e.olhar);
          dentro.worldToLocal(tmp).sub(o.centro);
          const oy = M.clamp(Math.atan2(tmp.x, Math.max(0.2, tmp.z)), -0.46, 0.46), op = M.clamp(Math.atan2(tmp.y, Math.max(0.2, Math.hypot(tmp.x, tmp.z))), -0.34, 0.34);
          q.setFromEuler(new THREE.Euler(-op, oy, 0, "YXZ"));
          o.globoOcular.quaternion.slerp(q, 1 - Math.exp(-dt * 16));
        }

        // piscadas irregulares, às vezes duplas
        if (e.pisca < 0 && tempo > e.piscaEm) e.pisca = 0;
        let fecha = 0;
        if (e.pisca >= 0) {
          e.pisca += dt;
          const d = 0.17;
          fecha = e.pisca < d ? Math.sin((e.pisca / d) * Math.PI) : 0;
          if (e.pisca >= d) { e.pisca = -1; e.piscaEm = tempo + (Math.random() < 0.16 ? 0.12 : 1.8 + Math.random() * 3.4); }
        }
        e.aperto += ((estrobo ? 0.46 : 0) - e.aperto) * (1 - Math.exp(-dt * 7));
        const p = Math.max(Math.pow(fecha, 0.6), e.aperto);
        for (const o of olhos) {
          o.cima.visible = o.baixo.visible = p > 0.02;
          o.cima.rotation.x = M.lerp(-1.42, 0.42, p);
          o.baixo.rotation.x = M.lerp(1.0, 0.42, Math.min(1, p * 1.05));
        }

        // óculos escurecem enquanto o estroboscópio está ligado
        e.escuro += ((estrobo ? 1 : 0) - e.escuro) * (1 - Math.exp(-dt * 3.2));
        for (const l of lentes) l.material.uniforms.uEscuro.value = e.escuro;

        // a boca só mexe enquanto há fala
        let alvo = 0;
        if (e.falaAte > 0) {
          e.falaAte -= dt;
          const silaba = Math.max(0, Math.sin(tempo * 17.5 + Math.sin(tempo * 3.1) * 2)), frase = 0.55 + 0.45 * Math.sin(tempo * 4.3 + 1);
          alvo = Math.min(1, silaba * frase * 0.95 + 0.06) * M.clamp(e.falaAte * 6, 0, 1);
        }
        e.volume += (alvo - e.volume) * (1 - Math.exp(-dt * 24));
        boca.value = e.volume < 0.002 ? 0 : e.volume;
        fundoBoca.visible = dentes.visible = boca.value > 0.01;
      }
    };
    return retrato;
  }

  window.Personagem = { carregar };
})();
