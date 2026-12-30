// Estúdio: luzes refletidas (mapa de ambiente), ruído 3D, parede de fundo e bancada polida.
import * as THREE from 'three';

/** Camadas de desenho: opacos, vidros, e os dois tipos que não aparecem no reflexo da bancada. */
export const CAMADA = { OPACO: 0, VIDRO: 1, OPACO_SEM_REFLEXO: 2, VIDRO_SEM_REFLEXO: 3 };

/** Direção da luz principal (da cena para a lâmpada), igual à da sombra e à das manchas de luz. */
export const LUZ_DIR = new THREE.Vector3(6, 11, 7.5).normalize();

function sorteador(semente) {
    let s = semente >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Ruído 3D que se repete sem emenda: R = nuvem, G = outra nuvem, B = grumos (células), A = grão fino. */
export function criarRuido3D() {
    const N = 32;
    const dados = new Uint8Array(N * N * N * 4);
    const rnd = sorteador(1924);
    const grade = (p) => Float32Array.from({ length: p * p * p }, rnd);
    const oitavas = (bases) => bases.map(([p, a]) => ({ p, a, g: grade(p) }));
    const suave = (t) => t * t * (3 - 2 * t);
    const amostra = ({ p, g }, x, y, z) => {
        const X = (x / N) * p, Y = (y / N) * p, Z = (z / N) * p;
        const x0 = Math.floor(X), y0 = Math.floor(Y), z0 = Math.floor(Z);
        const fx = suave(X - x0), fy = suave(Y - y0), fz = suave(Z - z0);
        const v = (i, j, k) => g[((x0 + i) % p) + ((y0 + j) % p) * p + ((z0 + k) % p) * p * p];
        const l = (a, b, t) => a + (b - a) * t;
        return l(l(l(v(0, 0, 0), v(1, 0, 0), fx), l(v(0, 1, 0), v(1, 1, 0), fx), fy), l(l(v(0, 0, 1), v(1, 0, 1), fx), l(v(0, 1, 1), v(1, 1, 1), fx), fy), fz);
    };
    const nuvemR = oitavas([[4, 0.55], [8, 0.3], [16, 0.15]]);
    const nuvemG = oitavas([[5, 0.5], [10, 0.32], [16, 0.18]]);
    const C = 5;
    const pontos = Array.from({ length: C * C * C }, () => [rnd(), rnd(), rnd()]);
    let i = 0;
    for (let z = 0; z < N; z++) {
        for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
                const r = nuvemR.reduce((s, o) => s + o.a * amostra(o, x, y, z), 0);
                const g = nuvemG.reduce((s, o) => s + o.a * amostra(o, x, y, z), 0);
                const cx = (x / N) * C, cy = (y / N) * C, cz = (z / N) * C;
                const ix = Math.floor(cx), iy = Math.floor(cy), iz = Math.floor(cz);
                let d = 9;
                for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
                    const q = pontos[((ix + a + C) % C) + ((iy + b + C) % C) * C + ((iz + c + C) % C) * C * C];
                    const dx = ix + a + q[0] - cx, dy = iy + b + q[1] - cy, dz = iz + c + q[2] - cz;
                    d = Math.min(d, dx * dx + dy * dy + dz * dz);
                }
                dados[i++] = Math.max(0, Math.min(255, ((r - 0.5) * 1.7 + 0.5) * 255));
                dados[i++] = Math.max(0, Math.min(255, ((g - 0.5) * 1.7 + 0.5) * 255));
                dados[i++] = Math.max(0, Math.min(255, (1 - Math.sqrt(d)) * 255));
                dados[i++] = rnd() * 255;
            }
        }
    }
    const tex = new THREE.Data3DTexture(dados, N, N, N);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
    return tex;
}

// O que o vidro e o metal enxergam ao redor: janela fria à esquerda, difusor quente à direita, lâmina de recorte e luminária.
const ESTUDIO_GLSL = /* glsl */ `
float painel(vec3 d, vec3 c, vec3 u, vec3 v, vec2 meia, float borda, out vec2 q) {
  vec3 n = cross(u, v);
  float t = dot(c, n) / dot(d, n);
  vec3 p = d * t - c;
  q = vec2(dot(p, u), dot(p, v));
  vec2 a = abs(q) - meia;
  return t > 0.0 ? smoothstep(borda, -borda, max(a.x, a.y)) : 0.0;
}
vec3 estudio(vec3 d) {
  vec3 c = mix(vec3(0.075, 0.078, 0.085), vec3(0.190, 0.175, 0.155), smoothstep(-0.1, 1.0, d.y));
  c = mix(c, vec3(0.040, 0.034, 0.029), smoothstep(0.02, -0.12, d.y));
  vec2 q;
  // parede iluminada atrás da bancada
  float atras = max(-d.z, 0.0);
  c += vec3(0.30, 0.205, 0.12) * pow(atras, 3.0) * smoothstep(-0.05, 0.12, d.y) * smoothstep(1.0, 0.1, d.y);
  // janela alta de seis vidros
  float j = painel(d, vec3(-6.4, 3.6, 4.2), normalize(vec3(4.2, 0.0, 6.4)), vec3(0.0, 1.0, 0.0), vec2(1.75, 2.9), 0.05, q);
  float caixilho = smoothstep(0.07, 0.13, abs(q.x)) * smoothstep(0.07, 0.13, abs(abs(q.y) - 0.97));
  c += vec3(0.70, 0.86, 1.0) * j * caixilho * mix(6.0, 11.0, smoothstep(-2.6, 2.6, q.y));
  // difusor quente, o mesmo lado da luz principal
  float s = painel(d, vec3(5.4, 6.4, 5.6), normalize(vec3(5.6, 0.0, -5.4)), normalize(vec3(-0.45, 0.78, -0.47)), vec2(1.7, 2.3), 0.35, q);
  c += vec3(1.0, 0.80, 0.56) * s * 13.0;
  // lâmina de recorte atrás, à direita
  float r = painel(d, vec3(6.5, 3.2, -4.0), normalize(vec3(4.0, 0.0, 6.5)), vec3(0.0, 1.0, 0.0), vec2(0.35, 3.0), 0.08, q);
  c += vec3(1.0, 0.86, 0.68) * r * 9.0;
  // luminária do teto
  float o = painel(d, vec3(0.0, 7.0, -0.6), vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, 1.0), vec2(4.2, 0.32), 0.10, q);
  c += vec3(1.0, 0.90, 0.76) * o * 7.0;
  return c;
}`;

/** Mapa de reflexos nítido (para os vidros) e a versão filtrada do three (para metal, madeira e papel). */
export function criarAmbiente(renderer, tamanho = 256) {
    const cubo = new THREE.WebGLCubeRenderTarget(tamanho, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cena = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec3 vD; ${ESTUDIO_GLSL} void main(){ gl_FragColor = vec4(estudio(normalize(vD)), 1.0); }`,
    });
    const geo = new THREE.SphereGeometry(5, 48, 32);
    cena.add(new THREE.Mesh(geo, mat));
    new THREE.CubeCamera(0.1, 20, cubo).update(renderer, cena);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const filtrado = pmrem.fromScene(cena, 0.0);
    pmrem.dispose();
    mat.dispose();
    geo.dispose();
    return { nitido: cubo.texture, filtrado: filtrado.texture, descartar() { cubo.dispose(); filtrado.dispose(); } };
}

/** Prateleiras de botica fora de foco: pintadas pequenas e borradas, para o fundo ter profundidade sem disputar atenção. */
function pintarBotica() {
    const L = 1024, A = 512;
    const tela = document.createElement('canvas');
    tela.width = L;
    tela.height = A;
    const c = tela.getContext('2d');
    const rnd = sorteador(77);
    c.fillStyle = '#131715';
    c.fillRect(0, 0, L, A);
    const vidros = ['#7a3d10', '#5c2c0a', '#8a4a16', '#23463a', '#2f5a48', '#1f3a63', '#5b5a50', '#8d8a7a', '#6b1f16'];
    [118, 246, 374].forEach((base, f) => {
        c.fillStyle = '#0a0b0a';
        c.fillRect(0, base - 116, L, 116);
        let x = 10;
        while (x < L - 20) {
            const larg = 18 + rnd() * 26, alt = 44 + rnd() * 46;
            if (rnd() < 0.16) { x += 26 + rnd() * 50; continue; }
            if (rnd() < 0.18) {
                for (let k = 0; k < 3 + rnd() * 4; k++) {
                    const lw = 8 + rnd() * 9, la = 56 + rnd() * 30;
                    c.fillStyle = ['#3a2118', '#4a3a22', '#23302c', '#51291f'][Math.floor(rnd() * 4)];
                    c.fillRect(x, base - la, lw, la);
                    x += lw + 1;
                }
                x += 10;
                continue;
            }
            const cor = vidros[Math.floor(rnd() * vidros.length)];
            const g = c.createLinearGradient(x, 0, x + larg, 0);
            g.addColorStop(0, '#0b0a08');
            g.addColorStop(0.3, cor);
            g.addColorStop(0.55, cor);
            g.addColorStop(1, '#0b0a08');
            c.fillStyle = g;
            c.beginPath();
            c.roundRect(x, base - alt, larg, alt, 5);
            c.fill();
            c.fillRect(x + larg * 0.32, base - alt - 14, larg * 0.36, 16);
            c.fillStyle = 'rgba(255,226,180,0.55)';
            c.fillRect(x + larg * 0.2, base - alt + 8, 2.5, alt * 0.55);
            if (rnd() < 0.7) {
                c.fillStyle = 'rgba(214,200,168,0.42)';
                c.fillRect(x + larg * 0.18, base - alt * 0.62, larg * 0.64, alt * 0.3);
            }
            x += larg + 5 + rnd() * 9;
        }
        const t = c.createLinearGradient(0, base, 0, base + 12);
        t.addColorStop(0, '#6b4322');
        t.addColorStop(1, '#22140a');
        c.fillStyle = t;
        c.fillRect(0, base, L, 12);
        // cada prateleira tem suas lâmpadas pequenas
        [[0.16, 0.8], [0.5, 1], [0.83, 0.7]].forEach(([u, f2]) => {
            const lx = L * (u + 0.03 * f), ly = base - 108;
            const lg = c.createRadialGradient(lx, ly, 2, lx, ly, 150);
            lg.addColorStop(0, `rgba(255,190,110,${0.40 * f2})`);
            lg.addColorStop(1, 'rgba(255,170,90,0)');
            c.globalCompositeOperation = 'lighter';
            c.fillStyle = lg;
            c.fillRect(lx - 150, ly - 40, 300, 200);
            c.globalCompositeOperation = 'source-over';
        });
    });
    // desfoque por reduções seguidas (funciona em todos os navegadores)
    let atual = tela;
    for (const [w, h] of [[512, 256], [256, 128], [160, 80]]) {
        const m = document.createElement('canvas');
        m.width = w;
        m.height = h;
        const k = m.getContext('2d');
        k.imageSmoothingQuality = 'high';
        k.drawImage(atual, 0, 0, w, h);
        k.globalAlpha = 0.5;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.drawImage(m, dx, dy);
        atual = m;
    }
    const tex = new THREE.CanvasTexture(atual);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export function criarParede(ruido) {
    const mat = new THREE.ShaderMaterial({
        uniforms: {
            tBotica: { value: pintarBotica() },
            tRuido: { value: ruido },
            uFocoX: { value: 0 },
            uCorFoco: { value: new THREE.Color(0xffd9a0) },
            uChama: { value: new THREE.Color(0, 0, 0) },
            uChamaX: { value: 6.55 },
            uForca: { value: 1 },
        },
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: /* glsl */ `
      precision highp sampler3D;
      uniform sampler2D tBotica; uniform sampler3D tRuido;
      uniform float uFocoX, uChamaX, uForca; uniform vec3 uCorFoco, uChama;
      varying vec3 vW;
      void main() {
        vec2 uv = vec2(vW.x / 30.0 + 0.48, (vW.y + 0.6) / 13.5);
        vec3 botica = texture2D(tBotica, uv).rgb;
        float g = texture(tRuido, vec3(vW.xy * 0.13, 0.3)).r;
        // reboco verde-escuro com um facho quente vindo de cima
        vec3 reboco = mix(vec3(0.020, 0.030, 0.036), vec3(0.031, 0.044, 0.050), g);
        vec2 d = vec2((vW.x - uFocoX * 0.55) / 8.5, (vW.y - 4.4) / 5.2);
        float facho = exp(-dot(d, d) * 1.25);
        vec3 c = reboco * (0.45 + 2.3 * facho * uCorFoco) + botica * (0.26 + 1.05 * facho) * 0.80 * uCorFoco;
        vec2 f = vec2(vW.x - uChamaX, vW.y - 3.0) / 4.6;
        c += uChama * exp(-dot(f, f)) * (reboco * 6.0 + botica * 0.7);
        c *= uForca * smoothstep(-0.2, 1.2, vW.y);
        // grão que esconde as faixas do degradê escuro
        float r = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(c * (0.985 + 0.03 * r), 1.0);
      }`,
    });
    const malha = new THREE.Mesh(new THREE.PlaneGeometry(64, 26), mat);
    malha.position.set(1.2, 11.5, -8.6);
    return malha;
}

/** Painel de vidro opalino aceso atrás dos tubos: é ele que faz as soluções brilharem na própria cor. */
export function criarPainel(largura, altura) {
    const mat = new THREE.ShaderMaterial({
        uniforms: { uFocoX: { value: 0 }, uForca: { value: 1 }, uMeia: { value: new THREE.Vector2(largura / 2, altura / 2) } },
        vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
      uniform float uFocoX, uForca; uniform vec2 uMeia; varying vec2 vQ;
      void main() {
        vec2 b = uMeia - abs(vQ);
        float beira = smoothstep(0.0, 0.55, b.x) * smoothstep(0.0, 0.40, b.y);
        float v = vQ.y / uMeia.y * 0.5 + 0.5;
        float d = (vQ.x - uFocoX) / 2.3;
        float l = (0.34 + 0.62 * exp(-d * d)) * mix(0.22, 1.0, smoothstep(0.0, 0.85, v)) * (0.35 + 0.65 * beira);
        float r = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.64), vec3(1.0, 0.96, 0.90), smoothstep(0.05, 0.5, l)) * l * uForca * (0.985 + 0.03 * r), 1.0);
      }`,
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), mat);
}

/** Bancada de pedra-sabão polida: veios no próprio shader e reflexo real, mais nítido perto do contato. */
export function criarBancada(ruido) {
    const uniforms = {
        tRuido: { value: ruido },
        tEspelho: { value: null },
        tEspelhoZ: { value: null },
        uMatEspelho: { value: new THREE.Matrix4() },
        uInvEspelho: { value: new THREE.Matrix4() },
        uTemEspelho: { value: 0 },
        uLodMax: { value: 5 },
    };
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, uniforms);
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
            .replace('#include <fog_vertex>', '#include <fog_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', /* glsl */ `#include <common>
        precision highp sampler3D;
        uniform sampler3D tRuido; uniform sampler2D tEspelho; uniform highp sampler2D tEspelhoZ;
        uniform mat4 uMatEspelho, uInvEspelho; uniform float uTemEspelho, uLodMax;
        varying vec3 vMundo;`)
            .replace('#include <map_fragment>', /* glsl */ `
        vec3 q = vMundo * vec3(0.045, 1.0, 0.055);
        vec4 n1 = texture(tRuido, q);
        vec4 n2 = texture(tRuido, q * 3.1 + n1.xyz * 0.16);
        float veio = 1.0 - smoothstep(0.0, 0.035, abs(n2.r - 0.5 + (n1.g - 0.5) * 0.35));
        float fino = 1.0 - smoothstep(0.0, 0.018, abs(n2.g - 0.52));
        float grao = texture(tRuido, vMundo * vec3(1.3, 1.0, 1.3)).a;
        diffuseColor.rgb = mix(vec3(0.022, 0.026, 0.030), vec3(0.042, 0.048, 0.053), n1.r);
        diffuseColor.rgb += vec3(0.075, 0.082, 0.086) * veio * n1.g * 0.14 + vec3(0.05, 0.053, 0.055) * fino * 0.07;
        diffuseColor.rgb *= 0.90 + 0.20 * grao;`)
            .replace('#include <opaque_fragment>', /* glsl */ `
        outgoingLight += diffuseColor.rgb * vec3(0.30, 0.29, 0.28);
        vec3 V = normalize(cameraPosition - vMundo);
        float fres = 0.045 + 0.90 * pow(1.0 - clamp(V.y, 0.0, 1.0), 4.2);
        if (uTemEspelho > 0.5) {
          vec4 e = uMatEspelho * vec4(vMundo, 1.0);
          vec2 uv = e.xy / e.w + (n2.xy - 0.5) * 0.0035;
          float z = textureLod(tEspelhoZ, uv, 0.0).r;
          vec4 h = uInvEspelho * vec4(vec3(uv, z) * 2.0 - 1.0, 1.0);
          float dist = z > 0.9999 ? 9.0 : distance(h.xyz / h.w, vMundo);
          float lod = clamp(log2(1.0 + dist * 2.6), 0.0, uLodMax);
          vec2 px = exp2(lod) / vec2(textureSize(tEspelho, 0)) * 0.6;
          vec3 r = textureLod(tEspelho, uv, lod).rgb * 0.4
            + textureLod(tEspelho, uv + vec2(px.x, px.y * 0.6), lod).rgb * 0.15
            + textureLod(tEspelho, uv + vec2(-px.x, px.y * 0.6), lod).rgb * 0.15
            + textureLod(tEspelho, uv + vec2(0.0, -px.y), lod).rgb * 0.15
            + textureLod(tEspelho, uv + vec2(0.0, px.y * 1.6), lod).rgb * 0.15;
          outgoingLight = outgoingLight * (1.0 - fres) + r * fres * 1.25;
        } else {
          outgoingLight = outgoingLight * (1.0 - fres) + vec3(0.05, 0.042, 0.034) * fres;
        }
        #include <opaque_fragment>`);
    };
    const malha = new THREE.Mesh(new THREE.PlaneGeometry(64, 26), mat);
    malha.rotation.x = -Math.PI / 2;
    malha.position.set(1.2, 0, 4.4);
    malha.receiveShadow = true;
    malha.layers.set(CAMADA.OPACO_SEM_REFLEXO);
    return { malha, uniforms };
}

/** Nogueira encerada: anéis e poros calculados no volume da peça, sem emenda de textura. */
export function criarMadeira(ruido) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, envMapIntensity: 0.9 });
    mat.onBeforeCompile = (s) => {
        s.uniforms.tRuido = { value: ruido };
        s.vertexShader = s.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vMad;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMad = position;');
        s.fragmentShader = s.fragmentShader
            .replace('#include <common>', '#include <common>\nprecision highp sampler3D;\nuniform sampler3D tRuido;\nvarying vec3 vMad;')
            .replace('#include <map_fragment>', /* glsl */ `
        vec4 m1 = texture(tRuido, vMad * vec3(0.035, 0.22, 0.22));
        float anel = length(vMad.yz * vec2(1.0, 0.8) + vec2(2.3, 0.7) + (m1.rg - 0.5) * 0.9);
        float veioM = 0.5 + 0.5 * sin(anel * 30.0 + m1.b * 3.0);
        float poro = texture(tRuido, vMad * vec3(0.16, 3.4, 3.4)).a;
        float tom = texture(tRuido, vMad * vec3(0.09, 0.8, 0.8) + 0.37).r;
        diffuseColor.rgb = mix(vec3(0.052, 0.022, 0.010), vec3(0.185, 0.086, 0.038), veioM * 0.62 + tom * 0.38);
        diffuseColor.rgb *= 0.80 + 0.30 * poro;`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness + (poro - 0.5) * 0.16 - veioM * 0.05;');
    };
    return mat;
}
