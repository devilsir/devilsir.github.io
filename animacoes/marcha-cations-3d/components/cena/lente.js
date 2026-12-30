// Lente molecular: íons hidratados que perdem a água e se encaixam no retículo.
import * as THREE from 'three';
import { CAMADA } from './estudio.js';

const IONS = 18, AGUAS = 4;
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _y = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3();
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _o = new THREE.Vector3();
const _h = new THREE.Vector3();
// direções dos vértices de um tetraedro
const TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => new THREE.Vector3(...v).normalize());

function etiqueta(simbolo, cor, papel) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(7, 12, 20, 0.86)';
    x.strokeStyle = 'rgba(236, 214, 170, 0.34)';
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(8, 14, 368, 100, 50);
    x.fill();
    x.stroke();
    const g = x.createRadialGradient(52, 54, 3, 60, 64, 27);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.4, cor);
    g.addColorStop(1, '#0b1220');
    x.fillStyle = g;
    x.beginPath();
    x.arc(60, 64, 25, 0, Math.PI * 2);
    x.fill();
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    x.font = '700 50px "IBM Plex Mono", monospace';
    x.fillText(simbolo, 104, 66, 160);
    const l = Math.min(160, x.measureText(simbolo).width);
    x.fillStyle = 'rgba(236, 214, 170, 0.92)';
    x.font = '500 25px "Plus Jakarta Sans", sans-serif';
    x.fillText(papel, 122 + l, 69, 236 - l);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function barraDeEscala() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const x = c.getContext('2d');
    x.strokeStyle = x.fillStyle = 'rgba(214, 232, 246, 0.85)';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(20, 66);
    x.lineTo(20, 82);
    x.moveTo(20, 74);
    x.lineTo(236, 74);
    x.moveTo(236, 66);
    x.lineTo(236, 82);
    x.stroke();
    x.font = '600 34px "IBM Plex Mono", monospace';
    x.textAlign = 'center';
    x.fillText('0,5 nm', 128, 48);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

export function criarLente(comuns, latao, vidro) {
    const grupo = new THREE.Group();
    grupo.position.set(0, 2.15, 1.46);
    grupo.visible = false;
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.045, 24, 96), latao);
    const friso = new THREE.Mesh(new THREE.TorusGeometry(0.878, 0.018, 14, 96), new THREE.MeshStandardMaterial({ color: 0x0d0f12, metalness: 0.4, roughness: 0.4 }));
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.885, 72), new THREE.ShaderMaterial({
        uniforms: { tRuido: comuns.tRuido, uTempo: comuns.uTempo },
        vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy / 0.885; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
      precision highp sampler3D; uniform sampler3D tRuido; uniform float uTempo; varying vec2 vQ;
      void main() {
        float r = length(vQ);
        vec4 n = texture(tRuido, vec3(vQ * 0.32, uTempo * 0.018));
        vec4 m = texture(tRuido, vec3(vQ * 0.9 + n.rg * 0.4, uTempo * 0.03 + 0.4));
        vec3 c = mix(vec3(0.018, 0.060, 0.105), vec3(0.004, 0.012, 0.028), smoothstep(0.1, 1.0, r));
        c += vec3(0.020, 0.075, 0.110) * smoothstep(0.45, 0.80, m.r) * (1.0 - r);
        // partículas de solvente fora de foco
        c += vec3(0.10, 0.22, 0.30) * smoothstep(0.80, 0.95, m.b) * 0.22 * (1.0 - r * r);
        float a = atan(vQ.y, vQ.x) * 11.459156;
        float risco = smoothstep(0.10, 0.02, abs(fract(a) - 0.5)) * smoothstep(0.925, 0.935, r) * smoothstep(0.975, 0.965, r);
        c += vec3(0.30, 0.26, 0.18) * risco * 0.8;
        gl_FragColor = vec4(c, 1.0);
      }`,
    }));
    fundo.position.z = -0.32;
    // 0,277 nm entre Ag e Cl valem 0,236 na cena: meio nanômetro mede 0,426
    const escala = new THREE.Mesh(new THREE.PlaneGeometry(0.505, 0.189), new THREE.MeshBasicMaterial({ map: barraDeEscala(), transparent: true, depthWrite: false }));
    escala.position.set(0, -0.68, -0.30);
    escala.renderOrder = 23;
    // cúpula de vidro: só reflexo, por cima de tudo
    const R = 1.9, abre = Math.asin(0.875 / R);
    const cupulaGeo = new THREE.SphereGeometry(R, 56, 16, 0, Math.PI * 2, 0, abre);
    cupulaGeo.rotateX(Math.PI / 2);
    cupulaGeo.translate(0, 0, -R * Math.cos(abre) + 0.02);
    const cupula = new THREE.Mesh(cupulaGeo, vidro);
    cupula.renderOrder = 26;
    grupo.add(aro, friso, fundo, escala, cupula);

    const cores = { cation: new THREE.MeshStandardMaterial({ roughness: 0.26 }), anion: new THREE.MeshStandardMaterial({ roughness: 0.26 }) };
    const esfera = new THREE.SphereGeometry(0.084, 36, 24);
    const ions = Array.from({ length: IONS }, (_, i) => {
        const gx = i % 3, gy = Math.floor(i / 3) % 3, gz = Math.floor(i / 9);
        const anion = (gx + gy + gz) % 2 === 1; // tabuleiro 3D, como no sal-gema
        const malha = new THREE.Mesh(esfera, anion ? cores.anion : cores.cation);
        const k = (i * 7) % IONS, r = 0.63 * Math.sqrt((k + 0.55) / IONS), t = k * 2.39996;
        grupo.add(malha);
        return {
            malha, anion, gx, gy, gz,
            livre: new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, i % 2 ? 0.10 : -0.10),
            rede: new THREE.Vector3((gx - 1) * 0.236, (gy - 1) * 0.236, (gz - 0.5) * 0.236),
        };
    });
    const matLigacao = new THREE.MeshStandardMaterial({ color: 0xd9e6ee, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0 });
    const pares = [];
    ions.forEach((a, i) => ions.forEach((b, j) => {
        if (j > i && Math.abs(a.gx - b.gx) + Math.abs(a.gy - b.gy) + Math.abs(a.gz - b.gz) === 1) pares.push([a, b]);
    }));
    const ligacoes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.010, 0.010, 1, 10), matLigacao, pares.length);
    const nAguas = IONS * AGUAS;
    const oxigenios = new THREE.InstancedMesh(new THREE.SphereGeometry(0.031, 18, 12), new THREE.MeshStandardMaterial({ color: 0xc4261f, roughness: 0.3 }), nAguas);
    const hidrogenios = new THREE.InstancedMesh(new THREE.SphereGeometry(0.020, 14, 10), new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.3 }), nAguas * 2);
    for (const m of [ligacoes, oxigenios, hidrogenios]) {
        m.frustumCulled = false;
        grupo.add(m);
    }
    const criarSprite = (x, y) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.02 }));
        s.position.set(x, y, 0.34);
        s.scale.set(0.57, 0.19, 1);
        s.renderOrder = 28;
        grupo.add(s);
        return s;
    };
    const etqCation = criarSprite(-0.80, 0.76), etqAnion = criarSprite(0.80, -0.76);
    grupo.traverse((o) => o.layers.set(CAMADA.VIDRO_SEM_REFLEXO));

    let faseAtual = '';
    /** reacao: 0 = íons livres e hidratados; 1 = retículo formado. */
    function atualizar(tempo, fase, reacao) {
        const cation = fase.ions.find((i) => i.role === 'cation') || fase.ions[0];
        const anion = fase.ions.find((i) => i.role === 'reagent_anion') || fase.ions[1] || cation;
        if (faseAtual !== fase.id) {
            faseAtual = fase.id;
            for (const [s, ion, papel, mat] of [[etqCation, cation, 'cátion', cores.cation], [etqAnion, anion, 'ânion', cores.anion]]) {
                s.material.map?.dispose();
                s.material.map = etiqueta(ion.symbol, ion.colorHex, papel);
                s.material.needsUpdate = true;
                mat.color.set(ion.colorHex).multiplyScalar(0.82);
            }
        }
        grupo.rotation.y = Math.sin(tempo * 0.48) * 0.10;
        const agua = Math.max(0, 1 - reacao * 1.45);
        const giro = reacao * Math.sin(tempo * 0.35) * 0.45;
        const cg = Math.cos(giro), sg = Math.sin(giro);
        let n = 0;
        ions.forEach((ion, i) => {
            const e = ion.anion ? anion.radius * 0.84 : cation.radius * 0.78;
            ion.malha.scale.setScalar(e);
            const f = ion.livre, d = ion.rede, p = ion.malha.position;
            // o retículo gira devagar, para se ver que ele tem profundidade
            p.set(d.x * cg + d.z * sg, d.y, d.z * cg - d.x * sg);
            _a.set(f.x + Math.sin(tempo * 0.9 + i) * 0.035, f.y + Math.cos(tempo * 0.8 + i * 1.3) * 0.035, f.z + Math.sin(tempo * 0.7 + i * 0.7) * 0.03);
            p.lerpVectors(_a, p, reacao);
            for (let k = 0; k < AGUAS; k++, n++) {
                if (agua < 0.02) continue;
                _q.setFromAxisAngle(_v.set(Math.sin(i * 1.7), Math.cos(i * 2.3), 0.6).normalize(), tempo * (0.22 + (i % 3) * 0.05) + i * 1.1);
                _v.copy(TETRA[k]).applyQuaternion(_q);
                _w.crossVectors(_v, _y).normalize();
                const longe = 0.084 * e + (ion.anion ? 0.056 : 0.032) + (1 - agua) * 0.42;
                _o.copy(p).addScaledVector(_v, longe);
                const s = Math.min(1, agua * 1.8);
                oxigenios.setMatrixAt(n, _m.makeScale(s, s, s).setPosition(_o));
                // cátion atrai o oxigênio; ânion atrai um dos hidrogênios
                const [a1, b1, a2, b2] = ion.anion ? [-1, 0, 0.25, 0.968] : [0.612, 0.791, 0.612, -0.791];
                _h.copy(_o).addScaledVector(_v, a1 * 0.036).addScaledVector(_w, b1 * 0.036);
                hidrogenios.setMatrixAt(n * 2, _m.makeScale(s, s, s).setPosition(_h));
                _h.copy(_o).addScaledVector(_v, a2 * 0.036).addScaledVector(_w, b2 * 0.036);
                hidrogenios.setMatrixAt(n * 2 + 1, _m.makeScale(s, s, s).setPosition(_h));
            }
        });
        oxigenios.visible = hidrogenios.visible = agua >= 0.02;
        oxigenios.instanceMatrix.needsUpdate = hidrogenios.instanceMatrix.needsUpdate = true;
        const forca = Math.min(1, Math.max(0, (reacao - 0.45) / 0.4));
        matLigacao.opacity = forca * 0.85;
        ligacoes.visible = forca > 0.02;
        if (ligacoes.visible) {
            pares.forEach(([a, b], i) => {
                _v.subVectors(b.malha.position, a.malha.position);
                const l = _v.length();
                _q.setFromUnitVectors(_y, _v.divideScalar(l || 1));
                _o.addVectors(a.malha.position, b.malha.position).multiplyScalar(0.5);
                ligacoes.setMatrixAt(i, _m.compose(_o, _q, _w.set(1, l, 1)));
            });
            ligacoes.instanceMatrix.needsUpdate = true;
        }
    }
    return { grupo, atualizar };
}
