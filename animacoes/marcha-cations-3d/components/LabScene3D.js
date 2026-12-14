import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CATION_MARCH_STAGES, FLAME_TEST_ELEMENTS, FIRST_DROP_IMPACT_PROGRESS, GROUP5_TUBE_END_PROGRESS, getCueIndexForProgress, getFlameTestChoreography, getGroup5FlameTimelineState, getSceneLightingMood, getStageById, } from '../chemistry/marchaData.js';
import { POEM_REAGENT_SPECS, } from '../chemistry/poemaData.js';
import { getDatasheetForFreeStage, getDatasheetForPoemReagent, } from '../chemistry/reagentSpecs.js';
import { createExodoCapSealTexture, createPerforatedRackDeckGeometry, createSupplierBottleLabelTexture, } from './reagentBottleTextures.js';
import { labAudio } from '../utils/audioNarrator.js';
// Pre-allocated math helpers at module scope (Zero GC in render loop)
const _dummyObj = new THREE.Object3D();
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _quatBond = new THREE.Quaternion();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _colorC = new THREE.Color();
const TUBE_X_POSITIONS = [-3.6, -1.8, 0.0, 1.8, 3.6];
const BOTTLE_Z = -1.78;
const SHELF_TOP_Y = 3.48; // Elevated iron mini-shelf cleanly above test tube rims (y=3.32)
const BUNSEN_X = 6.55; // Spaced generously to the right of the test tube rack
function createLabBenchTexture(maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#12110F';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const size = Math.random() * 2.2;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(214, 200, 174, 0.045)' : 'rgba(24, 21, 17, 0.38)';
        ctx.fillRect(x, y, size, size);
    }
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.055)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    texture.anisotropy = maxAnisotropy;
    return texture;
}
function createGraduationTexture(groupNum, maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 512);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.68)';
    ctx.lineWidth = 3;
    const romans = ['I', 'II', 'III', 'IV', 'V'];
    ctx.font = 'bold 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.95)';
    ctx.fillText(`G-${romans[groupNum - 1] || 'I'}`, 92, 68);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    const mlMarks = [
        { y: 140, label: '15mL' },
        { y: 230, label: '10mL' },
        { y: 320, label: ' 5mL' },
        { y: 410, label: ' 2mL' },
    ];
    for (let y = 110; y <= 430; y += 18) {
        const isMajor = mlMarks.some((m) => Math.abs(m.y - y) < 6);
        ctx.beginPath();
        ctx.moveTo(105, y);
        ctx.lineTo(isMajor ? 152 : 128, y);
        ctx.stroke();
    }
    for (const mark of mlMarks) {
        ctx.fillText(mark.label, 156, mark.y + 5);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = maxAnisotropy;
    return texture;
}
function createIonBadgeTexture(symbol, colorHex, roleLabel = 'ÍON') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 192);
    // High-contrast dark optical plaque with crisp border
    ctx.fillStyle = 'rgba(6, 11, 22, 0.94)';
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(16, 16, 480, 160, 28);
    ctx.fill();
    ctx.stroke();
    // Inner subtle highlight rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, 24, 464, 144, 22);
    ctx.stroke();
    // Shaded 3D-like ion color orb on the left
    ctx.save();
    const grad = ctx.createRadialGradient(84, 82, 6, 94, 96, 36);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.32, colorHex);
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(94, 96, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    // Role eyebrow (CÁTION / ÂNION)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '700 28px "IBM Plex Mono", monospace';
    ctx.fillText(roleLabel, 152, 62, 316);
    // Crisp, ultra-bold ion symbol
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 68px "IBM Plex Mono", monospace';
    ctx.fillText(symbol, 152, 122, 320);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
}
function createLensHeaderPlaqueTexture(maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 640, 128);
    ctx.fillStyle = 'rgba(6, 12, 24, 0.94)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(14, 14, 612, 100, 22);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E0F2FE';
    ctx.font = '800 34px "IBM Plex Mono", monospace';
    ctx.fillText('LENTE 3D · 10⁷× · ESCALA 0,5 nm', 320, 66, 560);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
}
function createLensDarkfieldBackdropTexture(maxAnisotropy) {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.485;
    ctx.clearRect(0, 0, size, size);
    // Clip to circular optical aperture
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    // Deep darkfield microscopy chamber gradient so 3D ions & crystal bonds pop cleanly
    const bgGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, radius);
    bgGrad.addColorStop(0, 'rgba(5, 12, 26, 0.92)');
    bgGrad.addColorStop(0.68, 'rgba(6, 15, 32, 0.89)');
    bgGrad.addColorStop(0.92, 'rgba(11, 28, 54, 0.84)');
    bgGrad.addColorStop(1, 'rgba(56, 189, 248, 0.45)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);
    // Precision optical reticle crosshairs
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.20)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();
    ctx.setLineDash([]);
    // Concentric nanometer scale rings (0.5 nm & 1.0 nm)
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    // Perimeter Vernier degree graduation ticks (72 ticks)
    for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const isMajor = i % 6 === 0;
        const r0 = radius - (isMajor ? 28 : 14);
        const r1 = radius - 4;
        ctx.strokeStyle = isMajor ? 'rgba(186, 230, 253, 0.55)' : 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = isMajor ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
    }
    // Nanometer scale bar at bottom of reticle
    const barY = cy + radius * 0.80;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 72, barY);
    ctx.lineTo(cx + 72, barY);
    ctx.moveTo(cx - 72, barY - 10);
    ctx.lineTo(cx - 72, barY + 10);
    ctx.moveTo(cx + 72, barY - 10);
    ctx.lineTo(cx + 72, barY + 10);
    ctx.stroke();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.86)';
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('0,5 nm', cx, barY - 10);
    // Subtle top-left anti-reflective curved glass sheen
    const sheenGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx, cy);
    sheenGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
    sheenGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.03)');
    sheenGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.beginPath();
    ctx.arc(cx - radius * 0.22, cy - radius * 0.28, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
}
function createSmallBenchPlaqueTexture(title, subtitle) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 504, 152);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 44px "IBM Plex Mono", monospace';
    ctx.fillText(title, 256, 60, 460);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle, 256, 116, 460);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function createPrecipitateBedTexture(primaryHex, secondaryHex, maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 256, 256);
    // Fine granular crystalline speckles so settled precipitate looks powdery/flocculent, never smooth plastic
    for (let i = 0; i < 2400; i++) {
        const x = (i * 53) % 256;
        const y = ((i * 97) + Math.floor(i / 11) * 19) % 256;
        const r = 0.8 + (i % 4) * 0.75;
        if (i % 5 === 0) {
            ctx.fillStyle = secondaryHex;
            ctx.globalAlpha = 0.45;
        }
        else if (i % 2 === 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = 0.14;
        }
        else {
            ctx.fillStyle = '#020617';
            ctx.globalAlpha = 0.16;
        }
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.anisotropy = maxAnisotropy;
    return tex;
}
function createFlameElementLabelTexture(elementName, symbol, wavelength, colorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 640, 200);
    // Soft radial luminous aura behind text matching flame emission color
    const grad = ctx.createRadialGradient(320, 96, 12, 320, 96, 250);
    grad.addColorStop(0, `${colorHex}44`);
    grad.addColorStop(0.55, `${colorHex}18`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 200);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Primary element name + ion symbol in exact same luminous flame color
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 18;
    ctx.fillStyle = colorHex;
    ctx.font = '800 68px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${elementName} (${symbol})`, 320, 82, 600);
    // Wavelength & emission tag underneath
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.92;
    ctx.font = '600 32px "IBM Plex Mono", monospace';
    ctx.fillText(`λ = ${wavelength}`, 320, 146, 560);
    ctx.globalAlpha = 1.0;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
}
function createContactShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
// Custom Organic Volumetric Bunsen Flame GLSL Shader
function createFlameShaderMaterial(baseColorHex, tipColorHex, opacityScale) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uExcitation: { value: 0 },
            uBaseColor: { value: new THREE.Color(baseColorHex) },
            uTipColor: { value: new THREE.Color(tipColorHex) },
            uOpacity: { value: opacityScale },
        },
        vertexShader: `
      uniform float uTime;
      uniform float uExcitation;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Smooth rising laminar + turbulent sway stronger toward flame tip
        float heightFactor = smoothstep(0.0, 1.0, uv.y);
        float swayX = sin(uTime * 11.0 - uv.y * 5.2) * 0.048 * heightFactor * (1.0 + uExcitation * 0.7);
        float swayZ = cos(uTime * 9.5 - uv.y * 4.4) * 0.036 * heightFactor * (1.0 + uExcitation * 0.7);
        float flutter = sin(uTime * 23.0 + uv.y * 10.0) * 0.014 * heightFactor;

        pos.x += swayX + flutter;
        pos.z += swayZ;

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vNormalDir = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
        fragmentShader: `
      uniform float uTime;
      uniform float uExcitation;
      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        // Rising turbulent plasma wisps
        vec2 flowUv = vec2(vUv.x * 3.0, vUv.y * 4.2 - uTime * 3.8);
        float n = noise(flowUv) * 0.6 + noise(flowUv * 2.1 + vec2(1.7, -uTime * 2.2)) * 0.4;

        // Soft Fresnel rim falloff so flame never has sharp geometric edges
        float ndotv = abs(dot(normalize(vNormalDir), normalize(vViewDir)));
        float coreDensity = pow(ndotv, 1.35);

        // Smooth fade at bottom nozzle and flickering wispy tip
        float bottomFade = smoothstep(0.0, 0.16, vUv.y);
        float tipFade = 1.0 - smoothstep(0.45, 0.98, vUv.y + (n - 0.5) * 0.25);

        // Color gradient from hot luminous blue/white core to emission spectrum color (Na+ gold / K+ violet)
        vec3 hotWhite = vec3(1.0, 0.98, 0.94);
        vec3 col = mix(uBaseColor, uTipColor, smoothstep(0.12, 0.68, vUv.y));
        col = mix(col, hotWhite, pow(coreDensity, 2.5) * (1.0 - vUv.y * 0.65) * 0.55);

        float alpha = coreDensity * bottomFade * tipFade * (0.72 + n * 0.45) * uOpacity;
        gl_FragColor = vec4(col * (1.25 + uExcitation * 0.65), clamp(alpha, 0.0, 0.95));
      }
    `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
    });
}
// Custom Organic Volumetric Colloidal Turbidity & Stokes Settling Shader
// Conforms smoothly to the entire interior liquid volume (zero hard geometric cones!)
function createTurbidityShaderMaterial(primaryHex, secondaryHex) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uBloom: { value: 0 }, // 0 -> 1: colloidal cloud cascades down from meniscus after drop impact
            uClarify: { value: 0 }, // 0 -> 1: sedimentation front sinks downward leaving translucent supernatant
            uDensity: { value: 0.9 },
            uPrimaryColor: { value: new THREE.Color(primaryHex) },
            uSecondaryColor: { value: new THREE.Color(secondaryHex) },
        },
        vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalDir = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
        fragmentShader: `
      uniform float uTime;
      uniform float uBloom;
      uniform float uClarify;
      uniform float uDensity;
      uniform vec3 uPrimaryColor;
      uniform vec3 uSecondaryColor;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.55;
        for (int i = 0; i < 3; i++) {
          v += amp * noise(p);
          p = p * 2.05 + vec2(1.7, 3.1);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        if (uBloom <= 0.002) discard;

        // Normalized height inside the liquid column (0.0 = rounded bottom, 1.0 = meniscus)
        float h = clamp(vLocalPos.y / 1.88, 0.0, 1.0);

        // Swirling downward-drifting colloidal flocculent plumes
        float angle = atan(vLocalPos.z, vLocalPos.x);
        vec2 swirlUv = vec2(angle * 1.45 + uTime * 0.22, h * 3.8 + uTime * 0.34);
        float n1 = fbm(swirlUv);
        float n2 = fbm(swirlUv * 1.8 - vec2(uTime * 0.18, -uTime * 0.26));
        float cloudNoise = mix(n1, n2, 0.45);

        // 1. Top-down diffusion front right after first drop strikes the meniscus
        float diffusionBottom = mix(1.06, -0.18, uBloom);
        float diffusedMask = smoothstep(diffusionBottom - 0.22, diffusionBottom + 0.16, h + (cloudNoise - 0.5) * 0.24);

        // 2. Stokes gravitational sedimentation front descending from top to bottom during clarification
        float settleFront = mix(1.18, 0.20, uClarify);
        float belowSettleFront = 1.0 - smoothstep(settleFront - 0.26, settleFront + 0.12, h + (cloudNoise - 0.5) * 0.16);

        // Extra compaction density near the sinking front & bottom zone
        float settlingConcentration = smoothstep(0.65, 0.0, h) * 0.32 * uClarify;

        // Soft volumetric cylindrical depth (thicker in middle, gently softened at glass edges)
        float ndotv = abs(dot(normalize(vNormalDir), normalize(vViewDir)));
        float volumeProfile = 0.48 + 0.52 * pow(ndotv, 0.65);

        // Fade out residual haze completely as clarification completes (uClarify -> 1.0) so supernatant is crystal-clear!
        float upperClear = 1.0 - smoothstep(0.45, 0.94, uClarify);
        float bottomBand = smoothstep(0.26, 0.04, h) * (1.0 - uClarify * 0.72);
        float settleFade = clamp(upperClear + bottomBand * 0.45, 0.0, 1.0);

        vec3 col = mix(uPrimaryColor, uSecondaryColor, clamp(cloudNoise * 0.85, 0.0, 1.0));
        // Subtle top lighting gradient for realistic translucent depth
        col *= (0.86 + 0.24 * h + 0.12 * cloudNoise);

        float alpha = diffusedMask * belowSettleFront * settleFade * volumeProfile;
        alpha *= (0.58 + 0.42 * cloudNoise + settlingConcentration) * uDensity * uBloom;
        alpha = clamp(alpha, 0.0, 0.90);

        if (alpha <= 0.005) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
    });
}
// Optical Borosilicate Glass Fresnel & Studio Softbox Specular Highlight Shader
// Produces realistic transparent glass center with crisp studio rim reflections on both GPU & SwiftShader!
function createGlassRimShaderMaterial(tintHex, rimIntensity) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTint: { value: new THREE.Color(tintHex) },
            uIntensity: { value: rimIntensity },
        },
        vertexShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalDir = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
        fragmentShader: `
      uniform vec3 uTint;
      uniform float uIntensity;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec2 vUv;
      void main() {
        vec3 N = normalize(vNormalDir);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);

        // Strong Schlick-like optical Fresnel rim at grazing angles (crystal clear center!)
        float fresnel = pow(1.0 - ndotv, 2.8);

        // Two crisp vertical studio softbox specular reflection strips on curved borosilicate wall
        vec3 L1 = normalize(vec3(0.62, 0.35, 0.70));
        vec3 L2 = normalize(vec3(-0.68, 0.25, 0.68));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);
        float spec1 = pow(max(dot(N, H1), 0.0), 96.0);
        float spec2 = pow(max(dot(N, H2), 0.0), 64.0) * 0.55;

        vec3 col = uTint * (fresnel * 1.15) + vec3(0.96, 0.99, 1.0) * (spec1 * 1.35 + spec2 * 0.85);
        float alpha = clamp((fresnel * 0.58 + spec1 * 0.82 + spec2 * 0.45) * uIntensity, 0.0, 0.88);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
    });
}
// Photorealistic Mirror-Glossy Deep Dark-Amber Blown Glass Shader:
// Combines deep UV-protective dark mahogany-amber optical absorption, authentic glass double-wall
// TIR (bright Fresnel crystal edge -> pitch-dark refractive glass thickness -> glowing dark amber core),
// razor-sharp curving studio window/softbox reflections, and crisp shoulder catchlights.
function createSemiTransparentAmberGlassMaterial(sideMode) {
    const isFront = sideMode === 'front';
    return new THREE.ShaderMaterial({
        uniforms: {
            uLiquidY: { value: 1.72 },
            uIsFront: { value: isFront ? 1.0 : 0.0 },
        },
        vertexShader: `
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalDir = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
        fragmentShader: `
      uniform float uLiquidY;
      uniform float uIsFront;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      // High-contrast studio glass reflection environment (sharp-edged softbox windows -> unmistakable glass!)
      vec3 sampleStudioGlassReflection(vec3 R, float localY, float ndotv) {
        // Dark neutral studio room backdrop so reflections have razor-sharp mirror contrast
        float horiz = smoothstep(-0.20, 0.70, R.y);
        vec3 env = mix(vec3(0.05, 0.055, 0.06), vec3(0.32, 0.34, 0.37), horiz);

        // 1. Razor-sharp primary curving vertical studio window strip on the left side (cylinder -> shoulder -> 48° cone!)
        float leftWindowX = smoothstep(-0.75, -0.725, R.x) * (1.0 - smoothstep(-0.60, -0.575, R.x));
        float leftWindowY = smoothstep(-0.32, -0.24, R.y) * (1.0 - smoothstep(0.88, 0.94, R.y));
        float leftWindowZ = smoothstep(-0.18, 0.12, R.z);
        // Subtle crisp horizontal mullion split so it reads unmistakably as a real reflected lab/studio window
        float mullionGap = 1.0 - 0.55 * exp(-pow((R.y - 0.34) / 0.022, 2.0));
        float leftStrip = leftWindowX * leftWindowY * leftWindowZ * mullionGap;

        // 2. Ultra-thin crisp secondary parallel specular pinstripe just beside the left window
        float leftPinX = smoothstep(-0.495, -0.480, R.x) * (1.0 - smoothstep(-0.455, -0.440, R.x));
        float leftPin = leftPinX * leftWindowY * smoothstep(0.25, 0.55, R.z);

        // 3. Razor-sharp slender vertical studio reflector strip on the right flank (heel -> body -> conical neck)
        float rightWindowX = smoothstep(0.66, 0.682, R.x) * (1.0 - smoothstep(0.775, 0.798, R.x));
        float rightWindowY = smoothstep(-0.28, -0.20, R.y) * (1.0 - smoothstep(0.86, 0.93, R.y));
        float rightStrip = rightWindowX * rightWindowY * smoothstep(-0.15, 0.15, R.z);

        // 4. Crisp glossy overhead skylight crescent curving across the 48-degree conical shoulder
        float coneMask = smoothstep(1.74, 1.83, localY) * (1.0 - smoothstep(2.26, 2.32, localY));
        float coneLeftSpec  = smoothstep(-0.68, -0.64, R.x) * (1.0 - smoothstep(-0.48, -0.44, R.x)) * smoothstep(0.48, 0.62, R.y) * coneMask;
        float coneRightSpec = smoothstep(0.50, 0.54, R.x) * (1.0 - smoothstep(0.68, 0.72, R.x)) * smoothstep(0.46, 0.60, R.y) * coneMask;

        env += vec3(0.86, 0.89, 0.94) * (leftStrip * 0.64 + rightStrip * 0.50 + leftPin * 0.36);
        env += vec3(0.92, 0.94, 0.97) * (coneLeftSpec * 0.52 + coneRightSpec * 0.42);

        // Hairline bright crystal-glass outer Fresnel rim right outside the dark TIR wall
        float crystalRim = pow(1.0 - ndotv, 6.2) * smoothstep(0.06, 0.18, localY);
        env += vec3(0.90, 0.93, 0.97) * crystalRim * 0.78;

        return env;
      }

      // Crisp pure-white direct studio specular catchlights calibrated to exodoShoulderBend normals
      float sampleStudioCatchlights(vec3 R, float localY) {
        float spec = 0.0;

        // 1. Signature crisp hollow white studio ring-light "O" on upper-right rounded shoulder right below meniscus
        vec3 ringCenter = normalize(vec3(0.28, 0.27, 0.92));
        vec3 ringRight  = normalize(cross(vec3(0.0, 1.0, 0.0), ringCenter));
        vec3 ringUp     = normalize(cross(ringCenter, ringRight));
        vec3 dRing      = R - ringCenter;
        float rx = dot(dRing, ringRight) / 1.85;
        float ry = dot(dRing, ringUp)    / 0.85;
        float rDist = length(vec2(rx, ry));
        float ringMask = smoothstep(1.48, 1.56, localY) * (1.0 - smoothstep(1.70, 1.74, localY)) * smoothstep(0.35, 0.75, R.z);
        float ringO = exp(-pow((rDist - 0.095) / 0.020, 2.0)) * ringMask;
        spec += ringO * 1.25;

        // 2. Two crisp tiny white studio ceiling-lamp dashes on upper-left rounded shoulder below meniscus
        vec3 d1Center = normalize(vec3(-0.18, 0.34, 0.92));
        vec3 d1Delta  = R - d1Center;
        float dash1 = exp(-pow((d1Delta.x + d1Delta.y * 0.45) / 0.015, 2.0) - pow(d1Delta.y / 0.060, 2.0)) * smoothstep(0.4, 0.8, R.z) * ringMask;

        vec3 d2Center = normalize(vec3(-0.46, 0.26, 0.85));
        vec3 d2Delta  = R - d2Center;
        float dash2 = exp(-pow((d2Delta.x - d2Delta.y * 0.55) / 0.032, 2.0) - pow(d2Delta.y / 0.015, 2.0)) * smoothstep(0.3, 0.8, R.z) * ringMask;
        spec += (dash1 * 0.92 + dash2 * 0.65);

        // 3. Sharp bright pinpoint glint right below the white shrink-seal cap on the glass neck
        float neckGlint = exp(-pow((R.x - 0.14) / 0.050, 2.0)) * smoothstep(0.55, 0.92, R.y) * smoothstep(2.12, 2.24, localY) * 1.15;
        spec += neckGlint;

        // 4. Razor-thin specular gleam along the curved bottom glass heel bevel
        float heelSpec = exp(-pow((localY - 0.082) / 0.016, 2.0)) * smoothstep(0.42, 0.85, R.z) * smoothstep(-0.75, -0.25, R.x) * 0.48;
        spec += heelSpec;

        return spec;
      }

      void main() {
        vec3 N = normalize(vNormalDir);
        if (uIsFront < 0.5) N = -N;
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);

        float aboveLiquid = smoothstep(uLiquidY - 0.016, uLiquidY + 0.022, vLocalPos.y);
        float meniscusLine = exp(-pow((vLocalPos.y - uLiquidY) / 0.014, 2.0));
        float meniscusGlint = exp(-pow((vLocalPos.y - (uLiquidY - 0.020)) / 0.014, 2.0)) * pow(ndotv, 1.4);

        // Beer-Lambert optical wall thickness + heavy glossy obsidian-amber bottom heel (y = 0..0.32)
        float wallThick = pow(1.0 - ndotv, 1.25);
        float heelPool = 1.0 - smoothstep(0.05, 0.32, vLocalPos.y);

        // Deep, dark UV-protective pharmaceutical/analytical amber glass palette:
        // Darker, denser liquid-filled interior below meniscus -> sleek smoky hollow cone -> pitch-dark TIR walls!
        vec3 darkAmberCore  = vec3(0.17, 0.064, 0.004); // Deeper, darker amber liquid-filled interior
        vec3 darkConeCore   = vec3(0.16, 0.068, 0.009); // Very dark sleek smoky-amber hollow conical shoulder
        vec3 tirDarkWall    = vec3(0.022, 0.008, 0.001); // Pitch-dark total-internal-reflection thick glass wall
        vec3 heelObsidian   = vec3(0.007, 0.0025, 0.0005); // Heavy glossy black-amber bottom glass heel

        // Focused cylindrical optical caustic: deep rich glowing amber right through the center axis
        float causticCore = pow(ndotv, 1.85);
        vec3 centerCol = mix(darkAmberCore, darkConeCore, aboveLiquid);
        centerCol *= mix(0.58, 1.15, causticCore);

        // Subtle warm deep-amber backlit glow in the lower exposed glass window (y=0.25..0.52)
        float lowerWindow = smoothstep(0.20, 0.34, vLocalPos.y) * (1.0 - smoothstep(0.46, 0.56, vLocalPos.y));
        centerCol += vec3(0.028, 0.009, 0.0005) * lowerWindow * causticCore;

        vec3 bodyCol = mix(centerCol, tirDarkWall, smoothstep(0.04, 0.56, wallThick));
        bodyCol = mix(bodyCol, heelObsidian, smoothstep(0.03, 0.74, heelPool));

        // Razor-crisp dark refractive meniscus line + crisp bright amber-white meniscus specular glint
        bodyCol = mix(bodyCol, vec3(0.010, 0.003, 0.0005), meniscusLine * 0.96);
        bodyCol += vec3(0.24, 0.11, 0.020) * meniscusGlint * 0.54;

        if (uIsFront < 0.5) {
          // Hollow inner back wall pass: deeper dark-amber interior behind liquid & inside cone
          float backAlpha = mix(0.48, 0.78, wallThick);
          gl_FragColor = vec4(bodyCol * 0.76, backAlpha);
          return;
        }

        // Physical mirror reflection ray & true dielectric glass Schlick Fresnel (IOR = 1.52)
        vec3 R = reflect(-V, N);
        vec3 glassRefl = sampleStudioGlassReflection(R, vLocalPos.y, ndotv);
        float catchlight = sampleStudioCatchlights(R, vLocalPos.y);

        // True polished glass Fresnel: clear dark-amber middle (0.06), mirror-like specular reflection on curved flanks & grazing rim!
        float fresnel = 0.06 + 0.82 * pow(1.0 - ndotv, 3.1);
        float reflPeak = max(glassRefl.r, max(glassRefl.g, glassRefl.b));
        // Sharp studio window strips reflect visibly even across mid-angles (like real polished glass over dark liquid!)
        float reflStrength = clamp(fresnel * 0.72 + smoothstep(0.38, 0.88, reflPeak) * 0.54, 0.0, 0.86);

        // Front wall translucency: darker denser liquid body (0.89) vs semi-transparent hollow cone (0.64) -> dense reflective walls (0.98)
        float baseAlpha = mix(0.89, 0.64, aboveLiquid);
        float alpha = mix(baseAlpha, 0.98, smoothstep(0.08, 0.72, max(wallThick, heelPool)));
        alpha = clamp(max(alpha, max(reflStrength * 0.88, clamp(catchlight, 0.0, 1.0) * 0.99)), 0.0, 0.99);

        // Composite razor-sharp dark-mirror glass reflections + pure-white specular catchlights over the deep dark-amber body
        vec3 finalCol = mix(bodyCol, min(glassRefl, vec3(1.0)), reflStrength);
        finalCol = mix(finalCol, vec3(1.0, 0.996, 0.990), clamp(catchlight, 0.0, 1.0));
        finalCol = clamp(finalCol, 0.0, 1.0);

        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        side: isFront ? THREE.FrontSide : THREE.BackSide,
    });
}
function smoothstep01(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
}
export const LabScene3D = ({ appMode, poemDirectives, activeStageId, progress, isPlaying, playbackSpeed, cameraPreset, molecularLensOpen, cobaltFilterEnabled, cobaltFilterOverride, selectedFlameElement, dofEnabled, onSelectStage, onInjectReagentBoost, }) => {
    const canvasMountRef = useRef(null);
    const stateRef = useRef({
        appMode,
        poemDirectives,
        activeStageId,
        progress,
        isPlaying,
        playbackSpeed,
        cameraPreset,
        molecularLensOpen,
        cobaltFilterEnabled,
        cobaltFilterOverride,
        selectedFlameElement,
        dofEnabled,
        onSelectStage,
        onInjectReagentBoost,
        lastStageId: activeStageId,
        lastCameraPreset: cameraPreset,
        lastMolecularOpen: molecularLensOpen,
        lastPoemCueId: poemDirectives?.cue.id ?? '',
        userControllingCamera: false,
        lastDropCycle: -1,
        playedSuctionForStage: '',
    });
    useEffect(() => {
        const prev = stateRef.current;
        const stageChanged = prev.activeStageId !== activeStageId;
        const presetChanged = prev.cameraPreset !== cameraPreset;
        const lensChanged = prev.molecularLensOpen !== molecularLensOpen;
        const modeChanged = prev.appMode !== appMode;
        const poemCueId = poemDirectives?.cue.id ?? '';
        const poemCueChanged = prev.lastPoemCueId !== poemCueId;
        prev.appMode = appMode;
        prev.poemDirectives = poemDirectives;
        prev.activeStageId = activeStageId;
        prev.progress = progress;
        prev.isPlaying = isPlaying;
        prev.playbackSpeed = playbackSpeed;
        prev.cameraPreset = cameraPreset;
        prev.molecularLensOpen = molecularLensOpen;
        prev.cobaltFilterEnabled = cobaltFilterEnabled;
        prev.cobaltFilterOverride = cobaltFilterOverride;
        prev.selectedFlameElement = selectedFlameElement;
        prev.dofEnabled = dofEnabled;
        prev.onSelectStage = onSelectStage;
        prev.onInjectReagentBoost = onInjectReagentBoost;
        if (stageChanged || presetChanged || lensChanged || modeChanged || poemCueChanged) {
            prev.userControllingCamera = false;
            prev.lastStageId = activeStageId;
            prev.lastCameraPreset = cameraPreset;
            prev.lastMolecularOpen = molecularLensOpen;
            prev.lastPoemCueId = poemCueId;
        }
        if (stageChanged || modeChanged) {
            prev.playedSuctionForStage = '';
        }
    }, [
        appMode,
        poemDirectives,
        activeStageId,
        progress,
        isPlaying,
        playbackSpeed,
        cameraPreset,
        molecularLensOpen,
        cobaltFilterEnabled,
        cobaltFilterOverride,
        selectedFlameElement,
        dofEnabled,
        onSelectStage,
        onInjectReagentBoost,
    ]);
    useEffect(() => {
        const container = canvasMountRef.current;
        if (!container)
            return;
        const isSoftwareGl = (() => {
            const gl = document.createElement('canvas').getContext('webgl2');
            if (!gl)
                return true;
            const ext = gl.getExtension('WEBGL_debug_renderer_info');
            const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
            const gpu = String(gl.getParameter(param));
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();
        const isMobileDevice = (() => {
            if (typeof window === 'undefined')
                return false;
            const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
            const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
            return coarse || mobileUa || (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024);
        })();
        const isLowEndMobile = isMobileDevice &&
            ((typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
                (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4));
        const useKeyShadows = !isSoftwareGl && !isLowEndMobile;
        const useSecondaryShadows = !isSoftwareGl && !isMobileDevice;
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        const renderer = new THREE.WebGLRenderer({
            antialias: !isSoftwareGl && !isLowEndMobile,
            powerPreference: 'high-performance',
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        const dpr = window.devicePixelRatio || 1;
        renderer.setPixelRatio(isSoftwareGl ? 1 : isMobileDevice ? Math.min(dpr, 1.25) : Math.min(dpr, 2));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = useKeyShadows;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.style.touchAction = 'none';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
        // Scene & Studio Environment Map (Subtly Warm Halogen-Tinted Laboratory Backdrop)
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0d0b09);
        scene.fog = new THREE.FogExp2(0x0d0b09, 0.023);
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        pmremGenerator.dispose();
        // Camera & OrbitControls
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
        camera.position.set(0.78, 4.15, 13.7);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = !isSoftwareGl;
        controls.dampingFactor = 0.06;
        controls.maxPolarAngle = Math.PI * 0.49;
        controls.minDistance = 2.2;
        controls.maxDistance = 26;
        controls.target.set(0.78, 2.58, -0.45);
        const onControlStart = () => {
            stateRef.current.userControllingCamera = true;
        };
        controls.addEventListener('start', onControlStart);
        // Three-Point Studio Lighting + Softboxes (Subtly Warmer / Slightly Yellowish Ambient Light)
        const hemiLight = new THREE.HemisphereLight(0xfdecc8, 0x1c1813, 0.84);
        hemiLight.position.set(0, 18, 0);
        scene.add(hemiLight);
        const keyLight = new THREE.DirectionalLight(0xfff0d1, 2.38);
        keyLight.position.set(6, 11, 7.5);
        keyLight.castShadow = useKeyShadows;
        const keyShadowSize = isMobileDevice ? 512 : 1024;
        keyLight.shadow.mapSize.width = keyShadowSize;
        keyLight.shadow.mapSize.height = keyShadowSize;
        const d = 9;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 28;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0xfde6ba, 0.62);
        fillLight.position.set(-7, 5, 4);
        scene.add(fillLight);
        const rimLight = new THREE.DirectionalLight(0xfef3c7, 1.48);
        rimLight.position.set(0, 6.5, -7.5);
        scene.add(rimLight);
        if (!isSoftwareGl) {
            RectAreaLightUniformsLib.init();
            const softboxLeft = new THREE.RectAreaLight(0xfffaf0, 2.6, 4.5, 6);
            softboxLeft.position.set(-6.5, 4.5, 3);
            softboxLeft.lookAt(0, 2, 0);
            scene.add(softboxLeft);
            const softboxRight = new THREE.RectAreaLight(0xfff6e5, 2.8, 4.5, 6);
            softboxRight.position.set(6.5, 4.5, 3);
            softboxRight.lookAt(0, 2, 0);
            scene.add(softboxRight);
        }
        const activeTubeLight = new THREE.PointLight(0xfde68a, 2.2, 7.5, 2);
        activeTubeLight.position.set(-3.6, 2.0, 1.35);
        scene.add(activeTubeLight);
        // Dynamic Overhead Theatrical Spotlight that tracks each scene & narration strophe (casts soft shadows on GPU)
        const stropheSpotTarget = new THREE.Object3D();
        stropheSpotTarget.position.set(TUBE_X_POSITIONS[0], 4.2, BOTTLE_Z);
        scene.add(stropheSpotTarget);
        const stropheSpotLight = new THREE.SpotLight(0xfef3c7, 6.2, 22, Math.PI / 5.0, 0.68, 1.4);
        stropheSpotLight.position.set(0, 9.8, 3.6);
        stropheSpotLight.target = stropheSpotTarget;
        stropheSpotLight.castShadow = useSecondaryShadows;
        stropheSpotLight.shadow.mapSize.width = 1024;
        stropheSpotLight.shadow.mapSize.height = 1024;
        stropheSpotLight.shadow.bias = -0.0005;
        scene.add(stropheSpotLight);
        const flameLight = new THREE.PointLight(0xf59e0b, 1.6, 10, 2);
        flameLight.position.set(BUNSEN_X, 2.85, 0.2);
        scene.add(flameLight);
        // Real Optical Depth-of-Field Post-Processing (BokehPass) on desktop hardware GPUs (bypassed on Mobile & Software WebGL)
        let composer = null;
        let bokehPass = null;
        if (!isSoftwareGl && !isMobileDevice) {
            composer = new EffectComposer(renderer);
            composer.addPass(new RenderPass(scene, camera));
            bokehPass = new BokehPass(scene, camera, {
                focus: 13.0,
                aperture: 0.00022,
                maxblur: 0.0075,
            });
            composer.addPass(bokehPass);
            composer.addPass(new OutputPass());
        }
        // Laboratory Bench & Contact Shadows
        const benchTexture = createLabBenchTexture(maxAnisotropy);
        const benchMesh = new THREE.Mesh(new THREE.PlaneGeometry(48, 38), new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: benchTexture,
            roughness: 0.32,
            metalness: 0.24,
        }));
        benchMesh.rotation.x = -Math.PI / 2;
        benchMesh.receiveShadow = true;
        scene.add(benchMesh);
        const shadowTex = createContactShadowTexture();
        const contactShadowMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.65,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        });
        const rackShadow = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 3.4), contactShadowMat);
        rackShadow.rotation.x = -Math.PI / 2;
        rackShadow.position.set(0, 0.015, 0);
        scene.add(rackShadow);
        const shelfShadow = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 2.4), contactShadowMat);
        shelfShadow.rotation.x = -Math.PI / 2;
        shelfShadow.position.set(0, 0.015, BOTTLE_Z);
        scene.add(shelfShadow);
        const bunsenShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), contactShadowMat);
        bunsenShadow.rotation.x = -Math.PI / 2;
        bunsenShadow.position.set(BUNSEN_X, 0.015, 0);
        scene.add(bunsenShadow);
        // Shared Metallic & Glass Materials
        const rackDarkMetalMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e293b,
            metalness: 0.88,
            roughness: 0.24,
            anisotropy: 0.7,
            clearcoat: 0.3,
        });
        const rackBrushedSteelMat = new THREE.MeshPhysicalMaterial({
            color: 0x94a3b8,
            metalness: 0.92,
            roughness: 0.2,
            anisotropy: 0.85,
        });
        const rackBrassMat = new THREE.MeshPhysicalMaterial({
            color: 0xd97706,
            metalness: 0.94,
            roughness: 0.18,
        });
        const rubberFootMat = new THREE.MeshStandardMaterial({
            color: 0x090d16,
            roughness: 0.85,
            metalness: 0.05,
        });
        // Unified Transparent Borosilicate Clear Glass (transmission: 0 keeps ALL clear & amber glass in Three.js's
        // single transparent pass so renderOrder is 100% respected on real GPUs — prevents amber bottle glass from
        // ever drawing on top of the pipette or test tubes!)
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xf0f9ff,
            metalness: 0.04,
            roughness: 0.02,
            transmission: 0,
            transparent: true,
            opacity: 0.16,
            ior: 1.52,
            reflectivity: 1.0,
            envMapIntensity: 2.5,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            depthWrite: false,
            side: THREE.FrontSide,
        });
        // True Semi-Transparent Type-III Amber Glass (2-pass BackSide + FrontSide hollow blown glass)
        const amberGlassBackMat = createSemiTransparentAmberGlassMaterial('back');
        const amberGlassFrontMat = createSemiTransparentAmberGlassMaterial('front');
        // Authentic Dinâmica Química Translucent Milky-White Natural HDPE Plastic Bottle Material
        const dinamicaWhiteHdpeMat = new THREE.MeshPhysicalMaterial({
            color: 0xe6ecf0,
            metalness: 0.01,
            roughness: 0.40,
            transparent: true,
            opacity: 0.92,
            clearcoat: 0.24,
            clearcoatRoughness: 0.44,
            reflectivity: 0.45,
            envMapIntensity: 1.1,
        });
        // Authentic Dinâmica Química Opaque Matte-Black UV-Block HDPE Plastic Bottle Material
        const dinamicaBlackHdpeMat = new THREE.MeshPhysicalMaterial({
            color: 0x1a1c20,
            metalness: 0.04,
            roughness: 0.46,
            clearcoat: 0.22,
            clearcoatRoughness: 0.48,
            reflectivity: 0.50,
            envMapIntensity: 1.15,
        });
        // Optical studio specular shaders for clear test tubes and HDPE bottles
        const clearGlassRimMat = createGlassRimShaderMaterial('#FEF3C7', 0.90);
        const whiteHdpeRimMat = createGlassRimShaderMaterial('#F8FAFC', 0.22);
        const blackHdpeRimMat = createGlassRimShaderMaterial('#94A3B8', 0.20);
        // =========================================================================
        // 1. ELEVATED WROUGHT-IRON MINI REAGENT SHELF ("MINI ESTANTE DE FERRO")
        //    Same X & Z behind the rack, elevated above the test tubes (y = 3.48)
        // =========================================================================
        const reagentShelfGroup = new THREE.Group();
        scene.add(reagentShelfGroup);
        const wroughtIronMat = new THREE.MeshPhysicalMaterial({
            color: 0x161c26,
            metalness: 0.86,
            roughness: 0.42,
            clearcoat: 0.15,
        });
        // Main top iron shelf plate at y = SHELF_TOP_Y (expanded slightly to cradle larger GL45 reagent bottles)
        const shelfDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 1.68), wroughtIronMat);
        shelfDeck.position.set(0, SHELF_TOP_Y - 0.07, BOTTLE_Z);
        shelfDeck.castShadow = !isSoftwareGl;
        shelfDeck.receiveShadow = true;
        reagentShelfGroup.add(shelfDeck);
        // Subtle brass edge strip along front lip of iron shelf
        const shelfTrim = new THREE.Mesh(new THREE.BoxGeometry(10.54, 0.04, 0.05), rackBrassMat);
        shelfTrim.position.set(0, SHELF_TOP_Y - 0.02, BOTTLE_Z + 0.84);
        reagentShelfGroup.add(shelfTrim);
        // 4 Vertical Tubular Iron Legs + Grounded Flanged Feet (y = 0 -> SHELF_TOP_Y)
        const ironLegGeo = new THREE.CylinderGeometry(0.085, 0.095, SHELF_TOP_Y - 0.1, 18);
        const ironFootGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.08, 18);
        const ironCollarGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16);
        [-4.95, 4.95].forEach((lx) => {
            [-0.66, 0.66].forEach((lzOff) => {
                const lz = BOTTLE_Z + lzOff;
                const leg = new THREE.Mesh(ironLegGeo, wroughtIronMat);
                leg.position.set(lx, (SHELF_TOP_Y - 0.1) / 2 + 0.04, lz);
                leg.castShadow = !isSoftwareGl;
                reagentShelfGroup.add(leg);
                const foot = new THREE.Mesh(ironFootGeo, wroughtIronMat);
                foot.position.set(lx, 0.04, lz);
                reagentShelfGroup.add(foot);
                const topCollar = new THREE.Mesh(ironCollarGeo, rackBrassMat);
                topCollar.position.set(lx, SHELF_TOP_Y - 0.16, lz);
                reagentShelfGroup.add(topCollar);
            });
            // Side structural iron crossbars
            const sideBarMid = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.34), wroughtIronMat);
            sideBarMid.position.set(lx, 1.75, BOTTLE_Z);
            reagentShelfGroup.add(sideBarMid);
            const sideBarLow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 1.34), wroughtIronMat);
            sideBarLow.position.set(lx, 0.45, BOTTLE_Z);
            reagentShelfGroup.add(sideBarLow);
        });
        // Rear horizontal iron stabilizer beams
        [0.55, 1.95, 3.15].forEach((by) => {
            const rearBeam = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.08, 0.08), wroughtIronMat);
            rearBeam.position.set(0, by, BOTTLE_Z - 0.66);
            reagentShelfGroup.add(rearBeam);
        });
        // Low decorative back & side guardrails on top of the iron shelf (leaves front 100% open for reading bottle labels!)
        const backGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 9.9, 12), wroughtIronMat);
        backGuard.rotation.z = Math.PI / 2;
        backGuard.position.set(0, SHELF_TOP_Y + 0.28, BOTTLE_Z - 0.76);
        reagentShelfGroup.add(backGuard);
        [-4.95, 4.95].forEach((gx) => {
            const sideGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.48, 12), wroughtIronMat);
            sideGuard.rotation.x = Math.PI / 2;
            sideGuard.position.set(gx, SHELF_TOP_Y + 0.28, BOTTLE_Z);
            reagentShelfGroup.add(sideGuard);
            [-0.72, 0.72].forEach((pzOff) => {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.3, 12), wroughtIronMat);
                post.position.set(gx, SHELF_TOP_Y + 0.15, BOTTLE_Z + pzOff);
                reagentShelfGroup.add(post);
            });
        });
        // Low front brass lip rail (only 0.12 high so big thick labels remain 100% unobstructed)
        const frontGuardRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 9.9, 12), rackBrassMat);
        frontGuardRail.rotation.z = Math.PI / 2;
        frontGuardRail.position.set(0, SHELF_TOP_Y + 0.12, BOTTLE_Z + 0.76);
        reagentShelfGroup.add(frontGuardRail);
        // Exact 1000 mL Êxodo Científica Tall Conical Winchester Amber Glass Bottle LatheGeometry (matching image_587a7661.png!)
        const exodoHeelCurve = new THREE.SplineCurve([
            new THREE.Vector2(0.48, 0.0),
            new THREE.Vector2(0.555, 0.04),
            new THREE.Vector2(0.580, 0.14),
        ]);
        // Smooth rounded shoulder bend transitioning cleanly into the signature straight ~48° conical Winchester neck slope!
        const exodoShoulderBend = new THREE.SplineCurve([
            new THREE.Vector2(0.580, 1.56),
            new THREE.Vector2(0.576, 1.66),
            new THREE.Vector2(0.556, 1.75),
            new THREE.Vector2(0.520, 1.82),
        ]);
        const exodoConicalNeck = new THREE.SplineCurve([
            new THREE.Vector2(0.520, 1.82),
            new THREE.Vector2(0.415, 1.96),
            new THREE.Vector2(0.310, 2.10),
            new THREE.Vector2(0.232, 2.21),
            new THREE.Vector2(0.218, 2.27),
        ]);
        const exodoBottlePoints = [
            new THREE.Vector2(0.0, 0.0),
            ...exodoHeelCurve.getPoints(10),
            new THREE.Vector2(0.580, 0.88),
            ...exodoShoulderBend.getPoints(14),
            ...exodoConicalNeck.getPoints(16),
            new THREE.Vector2(0.218, 2.44),
            new THREE.Vector2(0.236, 2.47), // Smooth rolled pouring rim (visible when cap opens)
            new THREE.Vector2(0.222, 2.495),
            new THREE.Vector2(0.192, 2.475),
        ];
        const exodoBottleGeo = new THREE.LatheGeometry(exodoBottlePoints, 48);
        exodoBottleGeo.computeVertexNormals();
        // Authentic Wide-Mouth Cylindrical HDPE Plastic Jar/Bottle LatheGeometry (Dinâmica Química Contemporânea style, ZERO graduations!)
        const dinamicaHdpePoints = [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.56, 0.0),
            new THREE.Vector2(0.63, 0.05),
            new THREE.Vector2(0.648, 0.14), // Molded rounded HDPE base
            new THREE.Vector2(0.648, 1.72), // Tall sturdy cylindrical HDPE barrel
            new THREE.Vector2(0.635, 1.84), // Softly domed shoulder curve (matches Dinâmica white & black photos)
            new THREE.Vector2(0.575, 1.94),
            new THREE.Vector2(0.475, 2.01),
            new THREE.Vector2(0.422, 2.05), // Wide-mouth HDPE neck base
            new THREE.Vector2(0.422, 2.34),
            new THREE.Vector2(0.435, 2.38),
        ];
        const dinamicaHdpeGeo = new THREE.LatheGeometry(dinamicaHdpePoints, 42);
        dinamicaHdpeGeo.computeVertexNormals();
        const bottleBaseFloorGeo = new THREE.CircleGeometry(0.515, 32);
        const bottleBaseRingGeo = new THREE.TorusGeometry(0.535, 0.036, 12, 36);
        const bottleLiquidGeo = new THREE.CylinderGeometry(0.542, 0.542, 1.56, 32);
        const bottleMeniscusGeo = new THREE.CircleGeometry(0.542, 32);
        const heelBeadGeo = new THREE.SphereGeometry(0.018, 8, 8);
        const hdpeInnerPowderGeo = new THREE.CylinderGeometry(0.59, 0.59, 1.56, 28);
        // Êxodo tall 2-tier white-and-navy tamper-evident shrink-seal cap (LatheGeometry with horizontal cap/skirt waist groove!)
        const exodoCapSealTex = createExodoCapSealTexture(maxAnisotropy);
        const exodoCapSideMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: exodoCapSealTex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: exodoCapSealTex,
            emissiveIntensity: 0.16,
            roughness: 0.30,
            metalness: 0.02,
        });
        const exodoCapTopMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            emissive: new THREE.Color(0xffffff),
            emissiveIntensity: 0.12,
            roughness: 0.32,
            metalness: 0.02,
        });
        // Centered around y=0 in capGroup (capGroup.y = 2.48 -> spans y=2.24..2.72 cleanly over conical neck!)
        const exodoCapProfile = [
            new THREE.Vector2(0.236, -0.24), // Bottom shrink-seal skirt edge hugging glass neck
            new THREE.Vector2(0.244, -0.20),
            new THREE.Vector2(0.244, -0.04),
            new THREE.Vector2(0.233, 0.00), // Signature subtle horizontal shrink-film waist groove!
            new THREE.Vector2(0.248, 0.04), // Upper screw-cap section
            new THREE.Vector2(0.248, 0.21),
            new THREE.Vector2(0.238, 0.235),
            new THREE.Vector2(0.222, 0.242),
        ];
        const exodoCapGeo = new THREE.LatheGeometry(exodoCapProfile, 40);
        exodoCapGeo.computeVertexNormals();
        const exodoCapTopGeo = new THREE.CircleGeometry(0.226, 36);
        const dinamicaCapGeo = new THREE.CylinderGeometry(0.435, 0.448, 0.42, 32);
        const dinamicaCapTopRimGeo = new THREE.TorusGeometry(0.425, 0.024, 10, 32);
        const dinamicaCapFlangeGeo = new THREE.CylinderGeometry(0.495, 0.505, 0.075, 32);
        const dinamicaCapRibGeo = new THREE.BoxGeometry(0.046, 0.34, 0.042);
        // Full 360-degree wrap-around paper labels (u=0.25 -> front center +Z, u=0.75 -> back datasheet -Z!)
        // Exact vertical span y=0.44..1.40 (height 0.96, radius 0.586) matching image_587a7661.png!
        const exodoLabelWrapGeo = new THREE.CylinderGeometry(0.586, 0.586, 0.96, 48, 1, true, -Math.PI / 2, Math.PI * 2);
        const dinamicaLabelWrapGeo = new THREE.CylinderGeometry(0.654, 0.654, 1.14, 48, 1, true, -Math.PI / 2, Math.PI * 2);
        const amberBaseFloorMat = new THREE.MeshStandardMaterial({
            color: 0x1a0d03,
            roughness: 0.14,
            metalness: 0.0,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
        });
        const amberDarkBaseRingMat = new THREE.MeshStandardMaterial({
            color: 0x0b0602,
            roughness: 0.12,
            metalness: 0.0,
            transparent: true,
            opacity: 0.92,
            depthWrite: false,
        });
        const amberMeniscusDiscMat = new THREE.MeshStandardMaterial({
            color: 0x0e0601,
            roughness: 0.06,
            metalness: 0.04,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
        });
        const amberMeniscusRingMat = new THREE.MeshStandardMaterial({
            color: 0x090401,
            roughness: 0.06,
            metalness: 0.02,
            transparent: true,
            opacity: 0.94,
            depthWrite: false,
        });
        const amberMeniscusRingGeo = new THREE.TorusGeometry(0.542, 0.011, 10, 40);
        const whiteSaltFillMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            roughness: 0.85,
            metalness: 0.0,
        });
        const bottleRigs = [];
        const interactableProxies = [];
        // Pre-generate crisp high-DPI 2048x768 wrap-around Brazilian supplier label textures for all 10 Poem-mode reagents
        const poemBottleLabelTextures = {};
        Object.keys(POEM_REAGENT_SPECS).forEach((rId) => {
            const sheet = getDatasheetForPoemReagent(rId);
            poemBottleLabelTextures[rId] = createSupplierBottleLabelTexture(sheet, maxAnisotropy);
        });
        const DEFAULT_POEM_SLOT_BOTTLES = [
            'HCl',
            'H2S',
            'NH4_2S',
            'NH4_2CO3',
            'H2PtCl6',
        ];
        CATION_MARCH_STAGES.forEach((stage, idx) => {
            const bx = TUBE_X_POSITIONS[idx];
            const freeSheet = getDatasheetForFreeStage(idx);
            const variant = freeSheet.vesselVariant;
            const isExodoGlass = variant === 'exodo-amber-glass';
            const isWhiteHdpe = variant === 'dinamica-hdpe-white';
            const bGroup = new THREE.Group();
            bGroup.position.set(bx, SHELF_TOP_Y, BOTTLE_Z);
            scene.add(bGroup);
            // Semi-transparent darker deep mahogany-amber internal liquid (y=0.14..1.72)
            const bLiqMat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(isExodoGlass ? '#140701' : '#F8FAFC'),
                roughness: isExodoGlass ? 0.04 : 0.85,
                metalness: 0.0,
                transparent: isExodoGlass,
                opacity: isExodoGlass ? 0.72 : 1.0,
                depthWrite: !isExodoGlass,
            });
            const bLiqMesh = new THREE.Mesh(isExodoGlass ? bottleLiquidGeo : hdpeInnerPowderGeo, isExodoGlass ? bLiqMat : whiteSaltFillMat);
            bLiqMesh.position.y = isExodoGlass ? 0.94 : 0.82;
            bLiqMesh.visible = isExodoGlass || isWhiteHdpe;
            bLiqMesh.renderOrder = 3;
            bGroup.add(bLiqMesh);
            if (isExodoGlass) {
                // 1. Hollow inner back-wall pass of the conical Winchester amber bottle
                const bBackGlassMesh = new THREE.Mesh(exodoBottleGeo, amberGlassBackMat);
                bBackGlassMesh.renderOrder = 2;
                bGroup.add(bBackGlassMesh);
                // 2. Heavy dark pooled espresso-amber glass heel + molded base knurling dimples (like image_587a7661.png!)
                const baseFloorMesh = new THREE.Mesh(bottleBaseFloorGeo, amberBaseFloorMat);
                baseFloorMesh.rotation.x = -Math.PI / 2;
                baseFloorMesh.position.y = 0.04;
                baseFloorMesh.renderOrder = 3;
                bGroup.add(baseFloorMesh);
                const baseRingMesh = new THREE.Mesh(bottleBaseRingGeo, amberDarkBaseRingMat);
                baseRingMesh.rotation.x = Math.PI / 2;
                baseRingMesh.position.y = 0.055;
                baseRingMesh.renderOrder = 4;
                bGroup.add(baseRingMesh);
                for (let d = 0; d < 26; d++) {
                    const ang = (d / 26) * Math.PI * 2;
                    const bead = new THREE.Mesh(heelBeadGeo, amberDarkBaseRingMat);
                    bead.position.set(Math.cos(ang) * 0.562, 0.075, Math.sin(ang) * 0.562);
                    bead.renderOrder = 4;
                    bGroup.add(bead);
                }
                // 3. Crisp dark refractive liquid meniscus sitting high right at the shoulder curve (y=1.72, like image_587a7661.png!)
                const bMeniscus = new THREE.Mesh(bottleMeniscusGeo, amberMeniscusDiscMat);
                bMeniscus.rotation.x = -Math.PI / 2;
                bMeniscus.position.y = 1.72;
                bMeniscus.renderOrder = 4;
                bGroup.add(bMeniscus);
                const bMeniscusRim = new THREE.Mesh(amberMeniscusRingGeo, amberMeniscusRingMat);
                bMeniscusRim.rotation.x = Math.PI / 2;
                bMeniscusRim.position.y = 1.72;
                bMeniscusRim.renderOrder = 4;
                bGroup.add(bMeniscusRim);
                // 4. Outer front-wall pass of the conical Winchester amber bottle (golden-cognac glass + studio edge highlights)
                const bFrontGlassMesh = new THREE.Mesh(exodoBottleGeo, amberGlassFrontMat);
                bFrontGlassMesh.renderOrder = 5;
                bGroup.add(bFrontGlassMesh);
            }
            else {
                // Milky-White or Matte-Black Wide-Mouth HDPE Plastic Bottle (Dinâmica Química Contemporânea)
                const bodyMat = isWhiteHdpe ? dinamicaWhiteHdpeMat : dinamicaBlackHdpeMat;
                const rimMat = isWhiteHdpe ? whiteHdpeRimMat : blackHdpeRimMat;
                const bBodyMesh = new THREE.Mesh(dinamicaHdpeGeo, bodyMat);
                bBodyMesh.castShadow = !isSoftwareGl;
                bBodyMesh.receiveShadow = true;
                bBodyMesh.renderOrder = 5;
                bGroup.add(bBodyMesh);
                const bRimMesh = new THREE.Mesh(dinamicaHdpeGeo, rimMat);
                bRimMesh.scale.setScalar(1.003);
                bRimMesh.renderOrder = 6;
                bGroup.add(bRimMesh);
            }
            // Flush 360-degree Wrap-Around Brazilian Analytical Label (Front + Back Technical Datasheet, ZERO graduations!)
            const labelTex = createSupplierBottleLabelTexture(freeSheet, maxAnisotropy);
            const labelMat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(0xdcdde0),
                map: labelTex,
                emissive: new THREE.Color(0xffffff),
                emissiveMap: labelTex,
                emissiveIntensity: 0.08,
                roughness: 0.88,
                metalness: 0.0,
                polygonOffset: true,
                polygonOffsetFactor: -1,
                polygonOffsetUnits: -1,
            });
            const labelMesh = new THREE.Mesh(isExodoGlass ? exodoLabelWrapGeo : dinamicaLabelWrapGeo, labelMat);
            labelMesh.position.y = isExodoGlass ? 0.92 : 1.04;
            labelMesh.renderOrder = 8;
            bGroup.add(labelMesh);
            // Authentic Cap Group: Tall 2-Tier Molded White/Navy Êxodo Tamper-Seal Cap (renderOrder=9) OR Dinâmica Cap
            const capGroup = new THREE.Group();
            capGroup.position.set(0, 2.48, 0);
            if (isExodoGlass) {
                const capSleeve = new THREE.Mesh(exodoCapGeo, exodoCapSideMat);
                capSleeve.renderOrder = 9;
                capGroup.add(capSleeve);
                const capTop = new THREE.Mesh(exodoCapTopGeo, exodoCapTopMat);
                capTop.rotation.x = -Math.PI / 2;
                capTop.position.y = 0.242;
                capTop.renderOrder = 9;
                capGroup.add(capTop);
            }
            else {
                const capMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(freeSheet.capColorHex),
                    roughness: 0.36,
                    metalness: 0.06,
                });
                const capBody = new THREE.Mesh(dinamicaCapGeo, capMat);
                capGroup.add(capBody);
                const capTopRim = new THREE.Mesh(dinamicaCapTopRimGeo, capMat);
                capTopRim.rotation.x = Math.PI / 2;
                capTopRim.position.y = 0.20;
                capGroup.add(capTopRim);
                // Thick lower tamper-evident flange skirt (signature detail in both Dinâmica photos!)
                const capFlange = new THREE.Mesh(dinamicaCapFlangeGeo, capMat);
                capFlange.position.y = -0.18;
                capGroup.add(capFlange);
                // Wide chunky vertical molded grip ribs
                const ribCount = 14;
                for (let r = 0; r < ribCount; r++) {
                    const ang = (r / ribCount) * Math.PI * 2;
                    const rib = new THREE.Mesh(dinamicaCapRibGeo, capMat);
                    rib.position.set(Math.cos(ang) * 0.442, 0.02, Math.sin(ang) * 0.442);
                    rib.rotation.y = -ang;
                    capGroup.add(rib);
                }
            }
            bGroup.add(capGroup);
            // Click proxy on bottle selects that stage
            const bottleProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.75, 12), new THREE.MeshBasicMaterial({ visible: false }));
            bottleProxy.position.y = 1.38;
            bottleProxy.userData = { stageId: stage.id };
            bGroup.add(bottleProxy);
            interactableProxies.push(bottleProxy);
            bottleRigs.push({
                group: bGroup,
                capGroup,
                liquidMesh: bLiqMesh,
                labelMat,
                defaultLabelTex: labelTex,
                baseX: bx,
            });
        });
        // =========================================================================
        // 2. COMPOSITE ANALYTICAL TEST TUBE RACK
        // =========================================================================
        const rackGroup = new THREE.Group();
        scene.add(rackGroup);
        const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 2.1), rackDarkMetalMat);
        basePlinth.position.set(0, 0.16, 0);
        basePlinth.castShadow = !isSoftwareGl;
        basePlinth.receiveShadow = true;
        rackGroup.add(basePlinth);
        const footGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.08, 20);
        [-4.5, 4.5].forEach((fx) => {
            [-0.8, 0.8].forEach((fz) => {
                const foot = new THREE.Mesh(footGeo, rubberFootMat);
                foot.position.set(fx, 0.04, fz);
                rackGroup.add(foot);
            });
        });
        const pillarGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.85, 24);
        const collarGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.16, 24);
        [-4.4, 4.4].forEach((px) => {
            [-0.55, 0.55].forEach((pz) => {
                const pillar = new THREE.Mesh(pillarGeo, rackBrushedSteelMat);
                pillar.position.set(px, 1.65, pz);
                pillar.castShadow = !isSoftwareGl;
                rackGroup.add(pillar);
                const bottomCollar = new THREE.Mesh(collarGeo, rackBrassMat);
                bottomCollar.position.set(px, 0.34, pz);
                rackGroup.add(bottomCollar);
                const topCollar = new THREE.Mesh(collarGeo, rackBrassMat);
                topCollar.position.set(px, 2.95, pz);
                rackGroup.add(topCollar);
            });
        });
        const deckMat = new THREE.MeshPhysicalMaterial({
            color: 0x0f172a,
            metalness: 0.82,
            roughness: 0.28,
            clearcoat: 0.4,
        });
        // Real perforated rack decks with 5 physical circular holes cut cleanly around each test tube
        // so looking down from above NEVER shows rack geometry slicing through the inside of any tube!
        const lowerDeckGeo = createPerforatedRackDeckGeometry(9.4, 1.6, 0.12, TUBE_X_POSITIONS, 0.485);
        const lowerDeck = new THREE.Mesh(lowerDeckGeo, deckMat);
        lowerDeck.position.set(0, 1.35, 0);
        lowerDeck.castShadow = !isSoftwareGl;
        lowerDeck.receiveShadow = true;
        rackGroup.add(lowerDeck);
        const upperDeckGeo = createPerforatedRackDeckGeometry(9.4, 1.6, 0.14, TUBE_X_POSITIONS, 0.485);
        const upperDeck = new THREE.Mesh(upperDeckGeo, deckMat);
        upperDeck.position.set(0, 2.85, 0);
        upperDeck.castShadow = !isSoftwareGl;
        upperDeck.receiveShadow = true;
        rackGroup.add(upperDeck);
        const guideRingGeo = new THREE.TorusGeometry(0.49, 0.045, 16, 36);
        const wellPadGeo = new THREE.CylinderGeometry(0.48, 0.52, 0.08, 28);
        const activeRingMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.6,
        });
        const tubeSelectorRings = [];
        TUBE_X_POSITIONS.forEach((tx) => {
            const upperRing = new THREE.Mesh(guideRingGeo, rackBrassMat);
            upperRing.rotation.x = Math.PI / 2;
            upperRing.position.set(tx, 2.93, 0);
            rackGroup.add(upperRing);
            const lowerRing = new THREE.Mesh(guideRingGeo, rackBrassMat);
            lowerRing.rotation.x = Math.PI / 2;
            lowerRing.position.set(tx, 1.42, 0);
            rackGroup.add(lowerRing);
            const wellPad = new THREE.Mesh(wellPadGeo, rubberFootMat);
            wellPad.position.set(tx, 0.3, 0);
            rackGroup.add(wellPad);
            const selectorRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.035, 14, 36), activeRingMat.clone());
            selectorRing.rotation.x = Math.PI / 2;
            selectorRing.position.set(tx, 0.31, 0);
            rackGroup.add(selectorRing);
            tubeSelectorRings.push(selectorRing);
        });
        // =========================================================================
        // 3. FIVE BOROSILICATE GLASS TEST TUBES (CLARIFYING LIQUID + SETTLING BED)
        // =========================================================================
        const glassPoints = [];
        const tubeRadius = 0.44;
        const tubeWallHeight = 2.9;
        for (let i = 0; i <= 12; i++) {
            const angle = (i / 12) * (Math.PI / 2);
            glassPoints.push(new THREE.Vector2(Math.sin(angle) * tubeRadius, (1 - Math.cos(angle)) * tubeRadius));
        }
        glassPoints.push(new THREE.Vector2(tubeRadius, tubeWallHeight));
        glassPoints.push(new THREE.Vector2(tubeRadius + 0.055, tubeWallHeight + 0.08));
        const outerGlassGeo = new THREE.LatheGeometry(glassPoints, 36);
        outerGlassGeo.computeVertexNormals();
        const liqRadius = 0.395;
        const liqPoints = [];
        for (let i = 0; i <= 10; i++) {
            const angle = (i / 10) * (Math.PI / 2);
            liqPoints.push(new THREE.Vector2(Math.sin(angle) * liqRadius, (1 - Math.cos(angle)) * liqRadius));
        }
        liqPoints.push(new THREE.Vector2(liqRadius, 1.88));
        const liquidGeo = new THREE.LatheGeometry(liqPoints, 32);
        // Conforming inner liquid volume for the organic volumetric colloidal turbidity shader (ZERO hard cones!)
        const turbRadius = liqRadius * 0.965;
        const turbPoints = [];
        for (let i = 0; i <= 10; i++) {
            const angle = (i / 10) * (Math.PI / 2);
            turbPoints.push(new THREE.Vector2(Math.sin(angle) * turbRadius, (1 - Math.cos(angle)) * turbRadius));
        }
        turbPoints.push(new THREE.Vector2(turbRadius, 1.85));
        const turbidityGeo = new THREE.LatheGeometry(turbPoints, 32);
        turbidityGeo.computeVertexNormals();
        // Realistic level-topped granular sediment bed conforming tightly to the curved bottom of the test tube
        // (replaces the awkward pointed cone/dome!)
        const bedRadius = liqRadius * 0.955;
        const sedimentBedPoints = [];
        for (let i = 0; i <= 12; i++) {
            const angle = (i / 12) * (Math.PI / 2);
            sedimentBedPoints.push(new THREE.Vector2(Math.sin(angle) * bedRadius, (1 - Math.cos(angle)) * bedRadius));
        }
        // Gentle flat-settled horizontal sediment layer with subtle concave capillary edge
        sedimentBedPoints.push(new THREE.Vector2(bedRadius, 0.46));
        sedimentBedPoints.push(new THREE.Vector2(bedRadius * 0.78, 0.435));
        sedimentBedPoints.push(new THREE.Vector2(bedRadius * 0.35, 0.445));
        sedimentBedPoints.push(new THREE.Vector2(0, 0.44));
        const sedimentBedGeo = new THREE.LatheGeometry(sedimentBedPoints, 32);
        sedimentBedGeo.computeVertexNormals();
        const neutralBedTex = createPrecipitateBedTexture('#F1F5F9', '#CBD5E1', maxAnisotropy);
        const tubeRigs = [];
        CATION_MARCH_STAGES.forEach((stage, idx) => {
            const tx = TUBE_X_POSITIONS[idx];
            const tGroup = new THREE.Group();
            tGroup.position.set(tx, 0.34, 0);
            scene.add(tGroup);
            const glassMesh = new THREE.Mesh(outerGlassGeo, glassMat);
            glassMesh.renderOrder = 14;
            tGroup.add(glassMesh);
            // Photorealistic Fresnel optical specular & wall-thickness rim on borosilicate test tube
            const tubeRimMesh = new THREE.Mesh(outerGlassGeo, clearGlassRimMat);
            tubeRimMesh.scale.setScalar(1.009);
            tubeRimMesh.renderOrder = 17;
            tGroup.add(tubeRimMesh);
            const lipMesh = new THREE.Mesh(new THREE.TorusGeometry(tubeRadius + 0.03, 0.032, 14, 36), glassMat);
            lipMesh.rotation.x = Math.PI / 2;
            lipMesh.position.y = tubeWallHeight + 0.06;
            lipMesh.renderOrder = 15;
            tGroup.add(lipMesh);
            const lipSpecMesh = new THREE.Mesh(new THREE.TorusGeometry(tubeRadius + 0.03, 0.033, 14, 36), clearGlassRimMat);
            lipSpecMesh.rotation.x = Math.PI / 2;
            lipSpecMesh.position.y = tubeWallHeight + 0.06;
            lipSpecMesh.renderOrder = 17;
            tGroup.add(lipSpecMesh);
            const gradTex = createGraduationTexture(stage.groupNumber, maxAnisotropy);
            const gradMat = new THREE.MeshBasicMaterial({
                map: gradTex,
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2,
            });
            const gradGeo = new THREE.CylinderGeometry(tubeRadius + 0.004, tubeRadius + 0.004, 2.1, 24, 1, true, -Math.PI * 0.32, Math.PI * 0.64);
            const gradMesh = new THREE.Mesh(gradGeo, gradMat);
            gradMesh.position.y = 1.65;
            gradMesh.renderOrder = 16;
            tGroup.add(gradMesh);
            // Aqueous solution that shifts from clear initial -> cloudy turbid reaction -> glassy translucent supernatant!
            const liquidMat = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(stage.solutionInitialColorHex),
                roughness: 0.07,
                metalness: 0.03,
                transparent: true,
                opacity: 0.44,
                clearcoat: 1.0,
                clearcoatRoughness: 0.04,
                depthWrite: false,
            });
            const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
            liquidMesh.renderOrder = 7;
            tGroup.add(liquidMesh);
            const meniscusMat = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(stage.solutionInitialColorHex),
                roughness: 0.05,
                metalness: 0.12,
                transparent: true,
                opacity: 0.68,
            });
            const meniscusMesh = new THREE.Mesh(new THREE.CircleGeometry(liqRadius, 32), meniscusMat);
            meniscusMesh.rotation.x = -Math.PI / 2;
            meniscusMesh.position.y = 1.88;
            meniscusMesh.renderOrder = 10;
            tGroup.add(meniscusMesh);
            const rippleRingMat = new THREE.MeshBasicMaterial({
                color: new THREE.Color(stage.dropColorHex),
                transparent: true,
                opacity: 0.0,
                side: THREE.DoubleSide,
                depthWrite: false,
            });
            const rippleRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.12, 28), rippleRingMat);
            rippleRingMesh.rotation.x = -Math.PI / 2;
            rippleRingMesh.position.y = 1.895;
            rippleRingMesh.renderOrder = 11;
            tGroup.add(rippleRingMesh);
            // Organic Volumetric Colloidal Turbidity Shader Mesh (fits liquid seamlessly, zero cones!)
            const turbidityShaderMat = createTurbidityShaderMaterial(stage.precipitateColorHex, stage.precipitateSecondaryColorHex);
            const turbidityMesh = new THREE.Mesh(turbidityGeo, turbidityShaderMat);
            turbidityMesh.renderOrder = 8;
            tGroup.add(turbidityMesh);
            // Flat-settled granular crystalline precipitate sediment bed at curved bottom of test tube
            const bedTex = createPrecipitateBedTexture(stage.precipitateColorHex, stage.precipitateSecondaryColorHex, maxAnisotropy);
            const precipitateBedMat = new THREE.MeshStandardMaterial({
                map: bedTex,
                color: new THREE.Color('#FFFFFF'),
                roughness: 0.88,
                metalness: 0.04,
                transparent: true,
                opacity: 0.0,
            });
            const precipitateBedMesh = new THREE.Mesh(sedimentBedGeo, precipitateBedMat);
            precipitateBedMesh.scale.set(1, 0.02, 1);
            precipitateBedMesh.visible = false;
            precipitateBedMesh.renderOrder = 6;
            tGroup.add(precipitateBedMesh);
            const hitProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3.3, 12), new THREE.MeshBasicMaterial({ visible: false }));
            hitProxy.position.y = 1.65;
            hitProxy.userData = { stageId: stage.id };
            tGroup.add(hitProxy);
            interactableProxies.push(hitProxy);
            tubeRigs.push({
                group: tGroup,
                liquidMat,
                meniscusMesh,
                rippleRingMat,
                rippleRingMesh,
                turbidityShaderMat,
                turbidityMesh,
                precipitateBedMat,
                precipitateBedMesh,
                defaultBedTex: bedTex,
            });
        });
        // =========================================================================
        // 4. ANALYTICAL GRADUATED PIPETTE + 3-VALVE RUBBER SUCTION BULB (PERA)
        // =========================================================================
        const pipetteGroup = new THREE.Group();
        pipetteGroup.position.set(TUBE_X_POSITIONS[0], 4.2, BOTTLE_Z);
        scene.add(pipetteGroup);
        // Dedicated crisp clear borosilicate glass rim for the pipette so it gleams cleanly in front of dark amber bottles
        const pipetteRimMat = createGlassRimShaderMaterial('#E0F2FE', 0.95);
        // Tapered Capillary Nozzle
        const tipGeo = new THREE.CylinderGeometry(0.095, 0.024, 0.68, 24);
        const tipMesh = new THREE.Mesh(tipGeo, glassMat);
        tipMesh.position.y = -0.34;
        tipMesh.renderOrder = 19;
        pipetteGroup.add(tipMesh);
        const tipRimMesh = new THREE.Mesh(tipGeo, pipetteRimMat);
        tipRimMesh.position.y = -0.34;
        tipRimMesh.scale.set(1.02, 1.0, 1.02);
        tipRimMesh.renderOrder = 20;
        pipetteGroup.add(tipRimMesh);
        // Graduated Glass Pipette Stem
        const barrelGeo = new THREE.CylinderGeometry(0.11, 0.095, 1.35, 24);
        const barrelMesh = new THREE.Mesh(barrelGeo, glassMat);
        barrelMesh.position.y = 0.67;
        barrelMesh.renderOrder = 19;
        pipetteGroup.add(barrelMesh);
        const barrelRimMesh = new THREE.Mesh(barrelGeo, pipetteRimMat);
        barrelRimMesh.position.y = 0.67;
        barrelRimMesh.scale.set(1.02, 1.0, 1.02);
        barrelRimMesh.renderOrder = 20;
        pipetteGroup.add(barrelRimMesh);
        // Internal Aspirated Reagent Column (rises during suction, falls during dripping!)
        const pipetteLiquidMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            roughness: 0.08,
            transparent: true,
            opacity: 0.88,
            clearcoat: 0.9,
            depthWrite: false,
        });
        const pipetteLiquidGeo = new THREE.CylinderGeometry(0.082, 0.022, 1.45, 20);
        // Shift geometry pivot to bottom tip so scale.y fills smoothly from bottom up!
        pipetteLiquidGeo.translate(0, 0.725, 0);
        const pipetteLiquidMesh = new THREE.Mesh(pipetteLiquidGeo, pipetteLiquidMat);
        pipetteLiquidMesh.position.y = -0.58;
        pipetteLiquidMesh.scale.y = 0.02;
        pipetteLiquidMesh.renderOrder = 18;
        pipetteGroup.add(pipetteLiquidMesh);
        // Chrome/Brass Adapter Sleeve
        const pipetteCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.16, 24), rackBrassMat);
        pipetteCollar.position.y = 1.4;
        pipetteGroup.add(pipetteCollar);
        // 3-Valve Laboratory Rubber Suction Bulb ("Pera de Sucção")
        const bulbMat = new THREE.MeshStandardMaterial({
            color: 0xb91c1c,
            roughness: 0.45,
            metalness: 0.06,
        });
        const peraGroup = new THREE.Group();
        peraGroup.position.y = 1.92;
        pipetteGroup.add(peraGroup);
        // Main spherical rubber bulb
        const mainBulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), bulbMat);
        mainBulbMesh.scale.set(0.95, 1.18, 0.95);
        peraGroup.add(mainBulbMesh);
        // Top Air-Release Valve ("A")
        const valveAMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.34, 16), bulbMat);
        valveAMesh.position.y = 0.46;
        peraGroup.add(valveAMesh);
        // Bottom Suction Valve ("S")
        const valveSMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.24, 16), bulbMat);
        valveSMesh.position.y = -0.38;
        peraGroup.add(valveSMesh);
        // Side Exhaust Valve ("E") with small nozzle
        const valveEMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.32, 16), bulbMat);
        valveEMesh.rotation.z = -Math.PI / 2.6;
        valveEMesh.position.set(0.24, -0.22, 0);
        peraGroup.add(valveEMesh);
        // Falling Reagent Teardrop Mesh
        const fallingDropMat = new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            roughness: 0.04,
            metalness: 0.05,
            clearcoat: 1.0,
        });
        const fallingDropMesh = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 16), fallingDropMat);
        fallingDropMesh.scale.set(0.84, 1.38, 0.84);
        fallingDropMesh.visible = false;
        scene.add(fallingDropMesh);
        // =========================================================================
        // 5. COMPOSITE BUNSEN BURNER WITH CUSTOM GLSL VOLUMETRIC FLAME + SPARKS
        // =========================================================================
        const bunsenGroup = new THREE.Group();
        bunsenGroup.position.set(BUNSEN_X, 0, 0);
        scene.add(bunsenGroup);
        const bunsenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.85, 0.22, 32), rackDarkMetalMat);
        bunsenBase.position.y = 0.11;
        bunsenBase.castShadow = !isSoftwareGl;
        bunsenGroup.add(bunsenBase);
        const bunsenCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.35, 24), rackBrassMat);
        bunsenCollar.position.y = 0.38;
        bunsenGroup.add(bunsenCollar);
        const gasInlet = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.75, 16), rackBrassMat);
        gasInlet.rotation.z = Math.PI / 2;
        gasInlet.position.set(0.45, 0.34, 0);
        bunsenGroup.add(gasInlet);
        const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.55, 24), rackBrushedSteelMat);
        chimney.position.y = 1.3;
        chimney.castShadow = !isSoftwareGl;
        bunsenGroup.add(chimney);
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.18, 24), rackBrassMat);
        crown.position.y = 2.12;
        bunsenGroup.add(crown);
        // Organic teardrop LatheGeometry for realistic laminar Bunsen flame (zero hard cone edges)
        const buildFlameLathe = (maxRadius, height) => {
            const pts = [];
            const steps = 22;
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                // Swells gently above burner crown then tapers into a slender flickering plume
                const r = maxRadius * Math.sin(Math.pow(t, 0.55) * Math.PI) * (1 - t * 0.22);
                pts.push(new THREE.Vector2(Math.max(0.002, r), t * height));
            }
            const geo = new THREE.LatheGeometry(pts, 28);
            geo.computeVertexNormals();
            return geo;
        };
        const innerFlameShaderMat = createFlameShaderMaterial('#60A5FA', '#38BDF8', 0.95);
        const innerFlameMesh = new THREE.Mesh(buildFlameLathe(0.16, 0.88), innerFlameShaderMat);
        innerFlameMesh.position.y = 2.16;
        innerFlameMesh.renderOrder = 20;
        bunsenGroup.add(innerFlameMesh);
        const outerFlameShaderMat = createFlameShaderMaterial('#38BDF8', '#F59E0B', 0.82);
        const outerFlameMesh = new THREE.Mesh(buildFlameLathe(0.32, 1.85), outerFlameShaderMat);
        outerFlameMesh.position.y = 2.14;
        outerFlameMesh.renderOrder = 21;
        bunsenGroup.add(outerFlameMesh);
        // Floating Color-Matched Element Name Sprites Directly Above the Bunsen Flame (All 7 Cations + Cobalt K+)
        const flameLabelTextures = {};
        FLAME_TEST_ELEMENTS.forEach((el) => {
            flameLabelTextures[el.id] = createFlameElementLabelTexture(el.elementName, el.id === 'Na' || el.id === 'K' ? el.id : el.symbol, el.wavelength, el.colorHex);
        });
        const flameKCobaltLabelTex = createFlameElementLabelTexture('POTÁSSIO', 'K', '~404 nm · Filtro de cobalto', '#C084FC');
        const flameAmmoniumLabelTex = createFlameElementLabelTexture('AMÔNIO', 'NH₄⁺', 'Sem emissão · Chama Azul', '#60A5FA');
        const flameLabelSpriteMat = new THREE.SpriteMaterial({
            map: flameLabelTextures.Na,
            transparent: true,
            opacity: 0,
            fog: false,
            depthWrite: false,
            depthTest: false,
        });
        const flameLabelSprite = new THREE.Sprite(flameLabelSpriteMat);
        flameLabelSprite.position.set(0, 4.32, 0);
        flameLabelSprite.scale.set(2.15, 0.68, 1);
        flameLabelSprite.visible = false;
        flameLabelSprite.renderOrder = 25;
        bunsenGroup.add(flameLabelSprite);
        // Rising Incandescent Photon Sparks around Bunsen Flame (40 instances)
        const SPARK_COUNT = 40;
        const sparkGeo = new THREE.SphereGeometry(0.022, 8, 8);
        const sparkMat = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const sparkInstanced = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
        sparkInstanced.frustumCulled = false;
        sparkInstanced.renderOrder = 22;
        bunsenGroup.add(sparkInstanced);
        const sparkSeeds = Array.from({ length: SPARK_COUNT }, (_, i) => ({
            angle: (i * 2.17) % (Math.PI * 2),
            radius: 0.04 + ((i * 19) % 24) / 100,
            speed: 0.6 + ((i * 23) % 70) / 100,
            phase: (i * 0.31) % 1.0,
            scale: 0.5 + ((i * 13) % 85) / 100,
        }));
        // =========================================================================
        // 5B. WATCH GLASS ("VIDRO DE RELÓGIO") ON LAB CERAMIC PEDESTAL WITH SALT MOUND
        // =========================================================================
        const watchGlassGroup = new THREE.Group();
        watchGlassGroup.position.set(-1.12, 0.02, 1.12);
        bunsenGroup.add(watchGlassGroup);
        const watchShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), contactShadowMat);
        watchShadow.rotation.x = -Math.PI / 2;
        watchShadow.position.y = 0.004;
        watchGlassGroup.add(watchShadow);
        // Sleek dark laboratory ceramic pedestal lifting the watch glass cleanly into camera view
        const watchPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.72, 32), rackDarkMetalMat);
        watchPedestal.position.y = 0.36;
        watchPedestal.castShadow = !isSoftwareGl;
        watchPedestal.receiveShadow = true;
        watchGlassGroup.add(watchPedestal);
        const watchPedestalTrim = new THREE.Mesh(new THREE.TorusGeometry(0.465, 0.018, 12, 36), rackBrassMat);
        watchPedestalTrim.rotation.x = Math.PI / 2;
        watchPedestalTrim.position.y = 0.72;
        watchGlassGroup.add(watchPedestalTrim);
        // Concave borosilicate watch glass dish sitting atop pedestal (y = 0.73..0.92)
        const watchPts = [];
        for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            const r = t * 0.58;
            const y = 0.73 + t * t * 0.16;
            watchPts.push(new THREE.Vector2(r, y));
        }
        const watchDishGeo = new THREE.LatheGeometry(watchPts, 36);
        watchDishGeo.computeVertexNormals();
        const watchDishMesh = new THREE.Mesh(watchDishGeo, glassMat);
        watchDishMesh.renderOrder = 15;
        watchGlassGroup.add(watchDishMesh);
        // Subtle frosted rim ring around watch glass edge
        const watchRim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.012, 10, 42), new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            roughness: 0.14,
            metalness: 0.05,
            transparent: true,
            opacity: 0.78,
        }));
        watchRim.rotation.x = Math.PI / 2;
        watchRim.position.y = 0.89;
        watchGlassGroup.add(watchRim);
        // Crystalline white salt powder mound (NaCl / KCl) inside watch glass
        const saltPileMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.72,
            metalness: 0.04,
        });
        const saltPileMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), saltPileMat);
        saltPileMesh.scale.set(1.0, 0.4, 1.0);
        saltPileMesh.position.y = 0.79;
        saltPileMesh.castShadow = !isSoftwareGl;
        saltPileMesh.receiveShadow = true;
        watchGlassGroup.add(saltPileMesh);
        // Sparkling crystalline salt grains scattered across the mound
        const saltGrainGeo = new THREE.OctahedronGeometry(0.03, 0);
        const saltGrainMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.28,
            metalness: 0.12,
        });
        for (let i = 0; i < 18; i++) {
            const ang = (i * 2.39996) % (Math.PI * 2);
            const rad = 0.05 + (i / 18) * 0.25;
            const grain = new THREE.Mesh(saltGrainGeo, saltGrainMat);
            grain.position.set(Math.cos(ang) * rad, 0.84 + (1 - rad / 0.34) * 0.09, Math.sin(ang) * rad);
            grain.rotation.set(i * 0.7, i * 1.1, i * 0.4);
            grain.scale.setScalar(0.7 + (i % 4) * 0.22);
            watchGlassGroup.add(grain);
        }
        // Crisp miniature bench plaque mounted cleanly on front of watch glass pedestal
        const watchPlaqueTex = createSmallBenchPlaqueTexture('VIDRO DE RELÓGIO', 'Sais Na⁺ · K⁺');
        const watchPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.33), new THREE.MeshBasicMaterial({ map: watchPlaqueTex, transparent: true }));
        watchPlaque.position.set(0, 0.38, 0.56);
        watchPlaque.rotation.x = -0.18;
        watchGlassGroup.add(watchPlaque);
        // =========================================================================
        // 5C. ARTICULATED PLATINUM WIRE LOOP + VISIBLE SALT POWDER CLUMP ON TIP
        // =========================================================================
        const loopHolderGroup = new THREE.Group();
        loopHolderGroup.position.set(-1.18, 2.45, 0.42);
        bunsenGroup.add(loopHolderGroup);
        const glassRodHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.82, 16), rackDarkMetalMat);
        glassRodHandle.rotation.z = Math.PI / 2;
        glassRodHandle.position.x = -0.38;
        loopHolderGroup.add(glassRodHandle);
        const handleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.12, 16), rackBrassMat);
        handleCollar.rotation.z = Math.PI / 2;
        handleCollar.position.x = 0.02;
        loopHolderGroup.add(handleCollar);
        const platinumWire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 12), rackBrushedSteelMat);
        platinumWire.rotation.z = Math.PI / 2;
        platinumWire.position.x = 0.27;
        loopHolderGroup.add(platinumWire);
        const platinumLoop = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 12, 24), rackBrushedSteelMat);
        platinumLoop.position.x = 0.56;
        loopHolderGroup.add(platinumLoop);
        // Visible granular white salt clump picked up from the watch glass & vaporized in flame
        const saltOnLoopGroup = new THREE.Group();
        saltOnLoopGroup.position.set(0.56, 0, 0);
        saltOnLoopGroup.visible = false;
        loopHolderGroup.add(saltOnLoopGroup);
        const saltClumpMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.68,
            metalness: 0.05,
            transparent: true,
            opacity: 1,
        });
        const saltClumpOffsets = [
            [0.0, 0.0, 0.0, 1.0],
            [0.042, 0.024, 0.02, 0.72],
            [-0.036, 0.028, -0.022, 0.68],
            [0.022, -0.036, 0.028, 0.66],
            [-0.028, -0.026, 0.032, 0.62],
            [0.032, 0.012, -0.035, 0.6],
            [-0.012, 0.042, 0.012, 0.58],
        ];
        const clumpGrainGeo = new THREE.DodecahedronGeometry(0.046, 0);
        saltClumpOffsets.forEach(([ox, oy, oz, sc], idx) => {
            const grain = new THREE.Mesh(clumpGrainGeo, saltClumpMat);
            grain.position.set(ox, oy, oz);
            grain.rotation.set(idx * 0.8, idx * 1.2, idx * 0.5);
            grain.scale.setScalar(sc);
            saltOnLoopGroup.add(grain);
        });
        // =========================================================================
        // 5D. 3D OPTICAL COBALT-BLUE FILTER GLASS ("VIDRO DE COBALTO") — CENTERED ON STAND, NO COPPER HANDLE
        // =========================================================================
        const COBALT_REST_X = 1.92;
        const COBALT_REST_Z = 0.62;
        const COBALT_REST_ROT_Y = -0.26;
        const cobaltPaneW = 1.44;
        const cobaltPaneH = 1.66;
        const frameThick = 0.062;
        const frameDepth = 0.082;
        // Exact Y so bottom steel frame nests flush & centered inside the brass stand slot (slot y = 0.13)
        const COBALT_REST_Y = 0.13 + cobaltPaneH / 2 + frameThick;
        const cobaltStandGroup = new THREE.Group();
        cobaltStandGroup.position.set(COBALT_REST_X, 0.02, COBALT_REST_Z);
        cobaltStandGroup.rotation.y = COBALT_REST_ROT_Y;
        bunsenGroup.add(cobaltStandGroup);
        const cobaltStandShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.1), contactShadowMat);
        cobaltStandShadow.rotation.x = -Math.PI / 2;
        cobaltStandShadow.position.y = 0.004;
        cobaltStandGroup.add(cobaltStandShadow);
        const cobaltStandBase = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.46), rackDarkMetalMat);
        cobaltStandBase.position.y = 0.06;
        cobaltStandBase.castShadow = !isSoftwareGl;
        cobaltStandBase.receiveShadow = true;
        cobaltStandGroup.add(cobaltStandBase);
        // Precision slotted brass channel cradling the framed cobalt glass squarely in the center
        const cobaltStandSlotFront = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.055, 0.05), rackBrassMat);
        cobaltStandSlotFront.position.set(0, 0.145, 0.075);
        cobaltStandGroup.add(cobaltStandSlotFront);
        const cobaltStandSlotBack = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.055, 0.05), rackBrassMat);
        cobaltStandSlotBack.position.set(0, 0.145, -0.075);
        cobaltStandGroup.add(cobaltStandSlotBack);
        const cobaltPlaqueTex = createSmallBenchPlaqueTexture('VIDRO DE COBALTO', 'Atenua amarelo · Destaca violeta');
        const cobaltPlaque = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.34), new THREE.MeshBasicMaterial({ map: cobaltPlaqueTex, transparent: true }));
        cobaltPlaque.position.set(0, 0.12, 0.44);
        cobaltPlaque.rotation.x = -Math.PI / 3.4;
        cobaltStandGroup.add(cobaltPlaque);
        // Movable Framed Deep Cobalt-Blue Optical Glass Plate (clean perimeter frame, zero side copper handle)
        const cobaltGlassGroup = new THREE.Group();
        cobaltGlassGroup.position.set(COBALT_REST_X, COBALT_REST_Y, COBALT_REST_Z);
        cobaltGlassGroup.rotation.y = COBALT_REST_ROT_Y;
        bunsenGroup.add(cobaltGlassGroup);
        const cobaltGlassMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e40af,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.26,
            roughness: 0.025,
            metalness: 0.05,
            transparent: true,
            opacity: 0.34,
            clearcoat: 1.0,
            clearcoatRoughness: 0.02,
            ior: 1.54,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const cobaltGlassPane = new THREE.Mesh(new THREE.BoxGeometry(cobaltPaneW, cobaltPaneH, 0.05), cobaltGlassMat);
        cobaltGlassPane.renderOrder = 24;
        cobaltGlassGroup.add(cobaltGlassPane);
        // Brushed steel perimeter frame around the cobalt glass plate
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(cobaltPaneW + frameThick * 2, frameThick, frameDepth), rackBrushedSteelMat);
        topBar.position.y = cobaltPaneH / 2 + frameThick / 2;
        cobaltGlassGroup.add(topBar);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(cobaltPaneW + frameThick * 2, frameThick, frameDepth), rackBrushedSteelMat);
        botBar.position.y = -(cobaltPaneH / 2 + frameThick / 2);
        cobaltGlassGroup.add(botBar);
        const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, cobaltPaneH, frameDepth), rackBrushedSteelMat);
        leftBar.position.x = -(cobaltPaneW / 2 + frameThick / 2);
        cobaltGlassGroup.add(leftBar);
        const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, cobaltPaneH, frameDepth), rackBrushedSteelMat);
        rightBar.position.x = cobaltPaneW / 2 + frameThick / 2;
        cobaltGlassGroup.add(rightBar);
        const bunsenProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.8, 12), new THREE.MeshBasicMaterial({ visible: false }));
        bunsenProxy.position.y = 1.9;
        bunsenProxy.userData = { stageId: 'grupo-5' };
        bunsenGroup.add(bunsenProxy);
        interactableProxies.push(bunsenProxy);
        // =========================================================================
        // 6. HIGH-PERFORMANCE INSTANCED PARTICLE SYSTEMS (CRYSTALS, BUBBLES, VAPOR)
        // =========================================================================
        const CRYSTAL_COUNT = 240;
        const crystalGeo = new THREE.OctahedronGeometry(0.04, 0);
        const crystalMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.32,
            metalness: 0.14,
        });
        const crystalInstanced = new THREE.InstancedMesh(crystalGeo, crystalMat, CRYSTAL_COUNT);
        crystalInstanced.frustumCulled = false;
        crystalInstanced.renderOrder = 8;
        scene.add(crystalInstanced);
        const crystalSeeds = Array.from({ length: CRYSTAL_COUNT }, (_, i) => ({
            angle: (i * 2.39996) % (Math.PI * 2),
            radiusFactor: 0.12 + ((i * 17) % 86) / 100,
            speed: 0.32 + ((i * 31) % 58) / 100,
            phase: (i * 0.43) % 1.0,
            scale: 0.62 + ((i * 13) % 72) / 100,
            rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.7 + (i % 5) * 0.28),
            isSecondary: i % 3 === 0,
            settleOffset: (i % 15) * 0.028,
        }));
        const BUBBLE_COUNT = 160;
        const bubbleGeo = new THREE.SphereGeometry(0.034, 12, 12);
        const bubbleMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            roughness: 0.04,
            metalness: 0.05,
            transparent: true,
            opacity: 0.78,
            clearcoat: 1.0,
            depthWrite: false,
        });
        const bubbleInstanced = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_COUNT);
        bubbleInstanced.frustumCulled = false;
        bubbleInstanced.renderOrder = 10;
        scene.add(bubbleInstanced);
        const bubbleSeeds = Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
            angle: (i * 1.87) % (Math.PI * 2),
            radius: 0.04 + ((i * 23) % 28) / 100,
            speed: 0.55 + ((i * 19) % 75) / 100,
            phase: (i * 0.29) % 1.0,
            scale: 0.48 + ((i * 11) % 85) / 100,
        }));
        const VAPOR_COUNT = 85;
        const vaporGeo = new THREE.DodecahedronGeometry(0.082, 1);
        const vaporMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.9,
            metalness: 0.0,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
        });
        const vaporInstanced = new THREE.InstancedMesh(vaporGeo, vaporMat, VAPOR_COUNT);
        vaporInstanced.frustumCulled = false;
        vaporInstanced.renderOrder = 16;
        scene.add(vaporInstanced);
        const vaporSeeds = Array.from({ length: VAPOR_COUNT }, (_, i) => ({
            angle: (i * 2.13) % (Math.PI * 2),
            drift: 0.08 + ((i * 17) % 30) / 100,
            speed: 0.32 + ((i * 29) % 50) / 100,
            phase: (i * 0.37) % 1.0,
            scale: 0.68 + ((i * 19) % 88) / 100,
        }));
        // =========================================================================
        // 6B. POEM-MODE APPARATUS: STAINLESS SALT SPATULA + H₂S GAS BUBBLER TUBE
        // =========================================================================
        // A) Stainless-steel analytical micro-spatula + falling/dissolving salt grains (Estrofe I)
        // Enters cleanly from the open left margin directly above Tube 1 mouth (never crosses bottle labels!)
        const saltSpatulaGroup = new THREE.Group();
        saltSpatulaGroup.position.set(TUBE_X_POSITIONS[0] - 1.1, 3.42, 0.04);
        saltSpatulaGroup.visible = false;
        scene.add(saltSpatulaGroup);
        const spatulaSteelMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            metalness: 0.92,
            roughness: 0.18,
        });
        const spatulaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 2.05, 14), spatulaSteelMat);
        spatulaShaft.rotation.z = Math.PI / 2;
        spatulaShaft.position.set(-1.08, 0, 0);
        saltSpatulaGroup.add(spatulaShaft);
        const spatulaScoop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.42, 16, 1, true, 0, Math.PI), spatulaSteelMat);
        spatulaScoop.rotation.z = Math.PI / 2;
        spatulaScoop.rotation.x = Math.PI;
        spatulaScoop.position.set(0.0, -0.02, 0);
        saltSpatulaGroup.add(spatulaScoop);
        const saltMoundMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            roughness: 0.72,
            metalness: 0.02,
            emissive: 0xe2e8f0,
            emissiveIntensity: 0.14,
        });
        const saltSpoonMound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 1), saltMoundMat);
        saltSpoonMound.scale.set(1.25, 0.72, 0.95);
        saltSpoonMound.position.set(0.0, 0.04, 0);
        saltSpatulaGroup.add(saltSpoonMound);
        const SALT_GRAIN_COUNT = 64;
        const saltGrainInstanced = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.028, 0), saltMoundMat, SALT_GRAIN_COUNT);
        saltGrainInstanced.visible = false;
        saltGrainInstanced.renderOrder = 12;
        scene.add(saltGrainInstanced);
        const saltGrainSeeds = Array.from({ length: SALT_GRAIN_COUNT }, (_, i) => ({
            delay: (i / SALT_GRAIN_COUNT) * 0.42,
            angle: ((i * 137.5) % 360) * (Math.PI / 180),
            radius: 0.05 + ((i * 23) % 100) / 360,
            speed: 0.72 + ((i * 17) % 45) / 100,
        }));
        // B) Borosilicate glass H₂S gas delivery bubbler tube (Estrofe III — "passar uma corrente de agadoisesse")
        // Routes cleanly through the open vertical gap between Bottle 2 and Bottle 3 so H₂S (g) label is 100% unobstructed!
        const gasBubblerGroup = new THREE.Group();
        gasBubblerGroup.position.set(TUBE_X_POSITIONS[1], 2.65, 0);
        gasBubblerGroup.visible = false;
        scene.add(gasBubblerGroup);
        const gasTubeGlassMat = new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            roughness: 0.06,
            metalness: 0.04,
            transparent: true,
            opacity: 0.82,
            clearcoat: 1.0,
            emissive: 0xfef08a,
            emissiveIntensity: 0.14,
        });
        const gasDeliveryCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.0, 0.74, 0.0), // Submerged porous glass diffuser tip inside Tube 2 liquid
            new THREE.Vector3(0.0, 2.75, 0.0), // Vertical borosilicate dip stem inside Tube 2
            new THREE.Vector3(0.0, 3.44, 0.0), // Exits mouth of Tube 2 cleanly
            new THREE.Vector3(0.46, 3.62, -0.28), // Smooth swan-neck rightward toward gap between Bottle 2 & 3
            new THREE.Vector3(0.86, 4.55, -1.05), // Rises cleanly between Bottle 2 and Bottle 3 (clear of label!)
            new THREE.Vector3(0.76, 5.95, -1.58), // Arches above Bottle 2 shoulder
            new THREE.Vector3(0.0, 6.28, BOTTLE_Z), // Arch peak over open GL45 neck of H₂S (g) bottle
            new THREE.Vector3(0.0, 5.76, BOTTLE_Z), // Connects cleanly into H₂S (g) bottle mouth
        ]);
        const gasTubeMesh = new THREE.Mesh(new THREE.TubeGeometry(gasDeliveryCurve, 56, 0.044, 14, false), gasTubeGlassMat);
        gasTubeMesh.renderOrder = 13;
        gasBubblerGroup.add(gasTubeMesh);
        const gasDiffuserTip = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.066, 0.18, 16), new THREE.MeshStandardMaterial({
            color: 0xfef9c3,
            roughness: 0.65,
            metalness: 0.05,
            emissive: 0xfacc15,
            emissiveIntensity: 0.28,
        }));
        gasDiffuserTip.position.set(0, 0.72, 0);
        gasBubblerGroup.add(gasDiffuserTip);
        const gasValveCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.20, 16), rackBrassMat);
        gasValveCollar.position.set(0.86, 4.55, -1.05);
        gasBubblerGroup.add(gasValveCollar);
        // =========================================================================
        // 7. UPGRADED 3D DARKFIELD MOLECULAR OPTICAL LOUPE (RETICLE + TRUE LATTICE)
        // =========================================================================
        const molecularLensGroup = new THREE.Group();
        molecularLensGroup.position.set(TUBE_X_POSITIONS[0], 2.15, 1.46);
        molecularLensGroup.visible = false;
        scene.add(molecularLensGroup);
        // Outer machined dark-titanium optical housing
        const lensOuterHousing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.048, 20, 64), rackDarkMetalMat);
        molecularLensGroup.add(lensOuterHousing);
        const lensFrameRing = new THREE.Mesh(new THREE.TorusGeometry(0.89, 0.024, 16, 64), new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.92,
            metalness: 0.78,
            roughness: 0.16,
        }));
        molecularLensGroup.add(lensFrameRing);
        const lensInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.011, 12, 64), rackBrassMat);
        molecularLensGroup.add(lensInnerRing);
        // High-contrast darkfield optical microscopy chamber backdrop (behind ions at z = -0.34)
        const lensBackdropTex = createLensDarkfieldBackdropTexture(maxAnisotropy);
        const lensDarkfieldBackdrop = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), new THREE.MeshBasicMaterial({
            map: lensBackdropTex,
            transparent: true,
            opacity: 0.98,
            depthWrite: false,
            side: THREE.DoubleSide,
        }));
        lensDarkfieldBackdrop.position.z = -0.34;
        lensDarkfieldBackdrop.renderOrder = 18;
        molecularLensGroup.add(lensDarkfieldBackdrop);
        // Subtle front crystal optical gloss rim
        const lensFrontCrystal = new THREE.Mesh(new THREE.CircleGeometry(0.86, 48), new THREE.MeshPhysicalMaterial({
            color: 0x7dd3fc,
            roughness: 0.04,
            transparent: true,
            opacity: 0.055,
            clearcoat: 1.0,
            depthWrite: false,
        }));
        lensFrontCrystal.position.z = 0.28;
        lensFrontCrystal.renderOrder = 24;
        molecularLensGroup.add(lensFrontCrystal);
        // Subtle cyan optical leader cone connecting the 3D loupe back into the active test tube
        const lensBeamMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.18,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const lensLeaderBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.36, 1.38, 24, 1, true), lensBeamMat);
        lensLeaderBeam.rotation.x = Math.PI / 2;
        lensLeaderBeam.position.set(0, -0.06, -0.96);
        molecularLensGroup.add(lensLeaderBeam);
        // Top optical header badge: LENTE 3D · 10⁷× · ESCALA 0,5 nm
        const lensHeaderTex = createLensHeaderPlaqueTexture(maxAnisotropy);
        const lensHeaderSprite = new THREE.Sprite(new THREE.SpriteMaterial({
            map: lensHeaderTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
        }));
        lensHeaderSprite.position.set(0, 1.08, 0.14);
        lensHeaderSprite.scale.set(1.18, 0.24, 1);
        lensHeaderSprite.renderOrder = 27;
        molecularLensGroup.add(lensHeaderSprite);
        // Floating High-DPI 3D Cation & Anion Symbol Badges Mounted at Rim of Optical Loupe
        let lastLensStageId = '';
        const cationBadgeMat = new THREE.SpriteMaterial({
            map: createIonBadgeTexture('Ag⁺', '#E2E8F0', 'CÁTION'),
            transparent: true,
            depthTest: false,
            depthWrite: false,
        });
        const cationBadgeSprite = new THREE.Sprite(cationBadgeMat);
        cationBadgeSprite.position.set(-0.76, 0.72, 0.22);
        cationBadgeSprite.scale.set(0.76, 0.29, 1);
        cationBadgeSprite.renderOrder = 27;
        molecularLensGroup.add(cationBadgeSprite);
        const anionBadgeMat = new THREE.SpriteMaterial({
            map: createIonBadgeTexture('Cl⁻', '#4ADE80', 'ÂNION'),
            transparent: true,
            depthTest: false,
            depthWrite: false,
        });
        const anionBadgeSprite = new THREE.Sprite(anionBadgeMat);
        anionBadgeSprite.position.set(0.76, -0.72, 0.22);
        anionBadgeSprite.scale.set(0.76, 0.29, 1);
        anionBadgeSprite.renderOrder = 27;
        molecularLensGroup.add(anionBadgeSprite);
        const ION_NODE_COUNT = 18;
        const ionAtomGeo = new THREE.SphereGeometry(0.105, 24, 24);
        const ionBondGeo = new THREE.CylinderGeometry(0.017, 0.017, 1.0, 12);
        const hydrationRingGeo = new THREE.TorusGeometry(0.165, 0.010, 8, 28);
        const ionNodes = [];
        for (let i = 0; i < ION_NODE_COUNT; i++) {
            const gx = i % 3;
            const gy = Math.floor(i / 3) % 3;
            const gz = Math.floor(i / 9);
            // True 3D alternating checkerboard (rock-salt ionic crystal structure)
            const isAnion = (gx + gy + gz) % 2 === 1;
            const mat = new THREE.MeshPhysicalMaterial({
                color: isAnion ? 0x4ade80 : 0xe2e8f0,
                emissive: isAnion ? 0x166534 : 0x334155,
                emissiveIntensity: 0.34,
                roughness: 0.16,
                metalness: 0.18,
                clearcoat: 1.0,
                clearcoatRoughness: 0.08,
            });
            const mesh = new THREE.Mesh(ionAtomGeo, mat);
            mesh.renderOrder = 22;
            const lx = (gx - 1) * 0.28;
            const ly = (gy - 1) * 0.28;
            const lz = (gz - 0.5) * 0.24;
            const theta = (i / ION_NODE_COUNT) * Math.PI * 2;
            const phi = ((i * 7) % 11) * 0.28 - 1.4;
            const r = 0.44 + (i % 3) * 0.09;
            const freeOffset = new THREE.Vector3(Math.cos(theta) * r, Math.sin(phi) * 0.46, Math.sin(theta) * 0.18);
            const latticeOffset = new THREE.Vector3(lx, ly, lz);
            // Dual orthogonal translucent H₂O solvation shell rings that rupture when Qps > Kps
            const hydrationMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.58,
                depthWrite: false,
            });
            const hydrationRing = new THREE.Mesh(hydrationRingGeo, hydrationMat);
            hydrationRing.renderOrder = 21;
            const hydrationRingB = new THREE.Mesh(hydrationRingGeo, hydrationMat);
            hydrationRingB.renderOrder = 21;
            molecularLensGroup.add(mesh);
            molecularLensGroup.add(hydrationRing);
            molecularLensGroup.add(hydrationRingB);
            ionNodes.push({
                mesh,
                mat,
                hydrationRing,
                hydrationRingB,
                hydrationMat,
                isAnion,
                gx,
                gy,
                gz,
                freeOffset,
                latticeOffset,
            });
        }
        // Build authentic nearest-neighbor Cation <-> Anion ionic crystal lattice bonds
        const latticeBondMat = new THREE.MeshStandardMaterial({
            color: 0xbae6fd,
            emissive: 0x38bdf8,
            emissiveIntensity: 0.72,
            roughness: 0.22,
            metalness: 0.3,
            transparent: true,
            opacity: 0,
        });
        const latticeBonds = [];
        for (let i = 0; i < ionNodes.length; i++) {
            for (let j = i + 1; j < ionNodes.length; j++) {
                const manhattan = Math.abs(ionNodes[i].gx - ionNodes[j].gx) +
                    Math.abs(ionNodes[i].gy - ionNodes[j].gy) +
                    Math.abs(ionNodes[i].gz - ionNodes[j].gz);
                if (manhattan === 1) {
                    const bondMesh = new THREE.Mesh(ionBondGeo, latticeBondMat);
                    bondMesh.visible = false;
                    bondMesh.renderOrder = 20;
                    molecularLensGroup.add(bondMesh);
                    latticeBonds.push({ a: i, b: j, mesh: bondMesh });
                }
            }
        }
        if (!isSoftwareGl) {
            renderer.compile(scene, camera);
        }
        // Raycasting for Tube / Bottle / Bunsen selection (primary pointer only; never fire on 2-finger pinch)
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        let pointerDownPos = { x: 0, y: 0 };
        let primaryPointerId = null;
        let hadMultiTouch = false;
        const activePointers = new Set();
        const onPointerDown = (e) => {
            activePointers.add(e.pointerId);
            if (activePointers.size > 1 || !e.isPrimary) {
                hadMultiTouch = true;
                return;
            }
            hadMultiTouch = false;
            primaryPointerId = e.pointerId;
            pointerDownPos = { x: e.clientX, y: e.clientY };
        };
        const onPointerUp = (e) => {
            activePointers.delete(e.pointerId);
            const wasPrimary = e.isPrimary && primaryPointerId === e.pointerId;
            if (activePointers.size === 0) {
                primaryPointerId = null;
            }
            if (!wasPrimary || hadMultiTouch) {
                if (activePointers.size === 0) {
                    hadMultiTouch = false;
                }
                return;
            }
            const dx = e.clientX - pointerDownPos.x;
            const dy = e.clientY - pointerDownPos.y;
            if (dx * dx + dy * dy > 36)
                return;
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(interactableProxies, false);
            if (hits.length > 0) {
                const hitStageId = hits[0].object.userData?.stageId;
                if (hitStageId) {
                    stateRef.current.onSelectStage(hitStageId);
                }
            }
        };
        const onPointerCancel = (e) => {
            activePointers.delete(e.pointerId);
            if (primaryPointerId === e.pointerId) {
                primaryPointerId = null;
            }
            if (activePointers.size === 0) {
                hadMultiTouch = false;
            }
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        renderer.domElement.addEventListener('pointercancel', onPointerCancel);
        let orientationResizeTimer = null;
        const onResize = () => {
            if (!container)
                return;
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            if (w <= 0 || h <= 0)
                return;
            const nextDpr = window.devicePixelRatio || 1;
            renderer.setPixelRatio(isSoftwareGl ? 1 : isMobileDevice ? Math.min(nextDpr, 1.25) : Math.min(nextDpr, 2));
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            composer?.setSize(w, h);
        };
        const onOrientationChange = () => {
            onResize();
            if (orientationResizeTimer !== null) {
                window.clearTimeout(orientationResizeTimer);
            }
            orientationResizeTimer = window.setTimeout(onResize, 160);
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onOrientationChange);
        // Frame-Paced Render Loop (pauses cleanly when tab/app is hidden)
        let frameId = 0;
        let isDisposed = false;
        let isHiddenPaused = typeof document !== 'undefined' ? document.hidden : false;
        let lastTimeMs = performance.now();
        let elapsed = 0;
        const onVisibilityChange = () => {
            isHiddenPaused = document.hidden;
            if (isHiddenPaused) {
                cancelAnimationFrame(frameId);
                clearTimeout(frameId);
                frameId = 0;
            }
            else if (!isDisposed && !frameId) {
                lastTimeMs = performance.now();
                frameId = requestAnimationFrame(tick);
            }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);
        function afterDraw(cb) {
            if (isDisposed || isHiddenPaused)
                return;
            const gl = renderer.getContext();
            const sync = gl && gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
            if (gl && gl.flush)
                gl.flush();
            const poll = () => {
                if (isDisposed || isHiddenPaused)
                    return;
                const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
                if (state === gl.UNSIGNALED) {
                    frameId = window.setTimeout(poll, 5);
                }
                else {
                    if (sync)
                        gl.deleteSync(sync);
                    frameId = window.setTimeout(cb, 80);
                }
            };
            frameId = window.setTimeout(poll, 5);
        }
        function tick() {
            if (isDisposed || isHiddenPaused)
                return;
            const nowMs = performance.now();
            const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
            lastTimeMs = nowMs;
            const { appMode: curAppMode, poemDirectives: curPoem, activeStageId: curStageId, progress: curProgress, playbackSpeed: curSpeed, cameraPreset: curPreset, molecularLensOpen: curLensOpen, cobaltFilterEnabled: curCobaltFilter, cobaltFilterOverride: curCobaltOverride, selectedFlameElement: curSelectedFlame, dofEnabled: curDofEnabled, userControllingCamera, } = stateRef.current;
            elapsed += dt * curSpeed;
            const isPoemMode = curAppMode === 'poema' && curPoem !== null;
            const activeStage = getStageById(isPoemMode ? curPoem.mappedStageId : curStageId);
            const isGrupo5 = activeStage.groupNumber === 5;
            const activeTubeIdx = activeStage.tubeIndex;
            const activeTubeX = TUBE_X_POSITIONS[activeTubeIdx] ?? 0;
            const phaseIndex = isPoemMode
                ? Math.min(2, curPoem.cueIndex)
                : getCueIndexForProgress(activeStage, curProgress);
            const lightingMood = getSceneLightingMood(activeStage, phaseIndex);
            // STRICT SEQUENTIAL SEPARATION:
            // In Poem Mode, each verse dictates exact tubeProgress & parks pipette cleanly during flame verses.
            // In Free Mode (Grupo V), tube dripping/settling completes 100% within 0.00 -> 0.40 before flames.
            const tubeProgActive = isPoemMode
                ? curPoem.tubeProgress
                : isGrupo5
                    ? Math.min(1, curProgress / GROUP5_TUBE_END_PROGRESS)
                    : curProgress;
            const inFlamePhase = isPoemMode
                ? curPoem.isFlameCue
                : isGrupo5 && curProgress >= GROUP5_TUBE_END_PROGRESS;
            const parkPipetteNow = inFlamePhase || (isPoemMode && curPoem.parkPipette);
            const reactionFactor = tubeProgActive < FIRST_DROP_IMPACT_PROGRESS
                ? 0
                : Math.min(1, (tubeProgActive - FIRST_DROP_IMPACT_PROGRESS) / (1 - FIRST_DROP_IMPACT_PROGRESS));
            const smoothReaction = smoothstep01(reactionFactor);
            const settleFactor = tubeProgActive < 0.68 ? 0 : Math.min(1, (tubeProgActive - 0.68) / 0.32);
            const clarificationRatio = smoothstep01(settleFactor);
            // Dynamic Per-Scene & Per-Strophe Studio Lighting + Overhead Spotlight Tracking
            const activePrimaryPptHex = (isPoemMode && curPoem.precipitatePrimaryHex) || activeStage.precipitateColorHex;
            const activeSecondaryPptHex = (isPoemMode && curPoem.precipitateSecondaryHex) || activeStage.precipitateSecondaryColorHex;
            _colorA.set(activePrimaryPptHex);
            _colorB.set((isPoemMode && curPoem.solutionTintHex) || activeStage.solutionMidReactionColorHex);
            activeTubeLight.color.lerpColors(_colorB, _colorA, 0.35);
            activeTubeLight.position.x = THREE.MathUtils.damp(activeTubeLight.position.x, activeTubeX, 6, dt);
            let spotTargetX = activeTubeX;
            let spotTargetY = 1.9;
            let spotTargetZ = 0.0;
            if (inFlamePhase || lightingMood.focusTarget === 'bunsen' || curPreset === 'bunsen') {
                spotTargetX = BUNSEN_X;
                spotTargetY = 2.6;
                spotTargetZ = 0.35;
            }
            else if (lightingMood.focusTarget === 'bottle') {
                spotTargetX = activeTubeX;
                spotTargetY = SHELF_TOP_Y + 1.2;
                spotTargetZ = BOTTLE_Z;
            }
            else if (lightingMood.focusTarget === 'precipitate') {
                spotTargetX = activeTubeX;
                spotTargetY = 0.88;
                spotTargetZ = 0.0;
            }
            stropheSpotTarget.position.x = THREE.MathUtils.damp(stropheSpotTarget.position.x, spotTargetX, 4.5, dt);
            stropheSpotTarget.position.y = THREE.MathUtils.damp(stropheSpotTarget.position.y, spotTargetY, 4.5, dt);
            stropheSpotTarget.position.z = THREE.MathUtils.damp(stropheSpotTarget.position.z, spotTargetZ, 4.5, dt);
            stropheSpotLight.position.x = THREE.MathUtils.damp(stropheSpotLight.position.x, spotTargetX * 0.85, 3.2, dt);
            _colorA.set(lightingMood.spotColorHex);
            stropheSpotLight.color.lerp(_colorA, Math.min(1, dt * 4));
            stropheSpotLight.intensity = THREE.MathUtils.damp(stropheSpotLight.intensity, lightingMood.spotIntensity, 4, dt);
            _colorA.set(lightingMood.keyColorHex);
            keyLight.color.lerp(_colorA, Math.min(1, dt * 3.5));
            keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, lightingMood.keyIntensity, 4, dt);
            _colorA.set(lightingMood.rimColorHex);
            rimLight.color.lerp(_colorA, Math.min(1, dt * 3.5));
            rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, lightingMood.rimIntensity, 4, dt);
            hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.78 * lightingMood.ambientFactor, 4, dt);
            // =======================================================================
            // A. UPDATE MODE/VERSE BOTTLE LABELS & ANIMATE REAGENT CAPS ON IRON SHELF
            // =======================================================================
            const pipetteProg = isPoemMode && curPoem.pipetteDoseProgress !== null
                ? curPoem.pipetteDoseProgress
                : tubeProgActive;
            const activeDropColor = isPoemMode ? curPoem.activeDropColorHex : activeStage.dropColorHex;
            const gasBubblerDepth = isPoemMode ? curPoem.gasBubblerDepth : 0;
            bottleRigs.forEach((bRig, idx) => {
                const isTargetBottle = idx === activeTubeIdx;
                // Swap high-DPI bottle label cleanly for all 10 Poem reagents (zero runtime texture creation!)
                const desiredTex = isPoemMode
                    ? isTargetBottle
                        ? poemBottleLabelTextures[curPoem.activeBottleId]
                        : poemBottleLabelTextures[DEFAULT_POEM_SLOT_BOTTLES[idx]]
                    : bRig.defaultLabelTex;
                if (bRig.labelMat.map !== desiredTex) {
                    bRig.labelMat.map = desiredTex;
                    bRig.labelMat.emissiveMap = desiredTex;
                    bRig.labelMat.needsUpdate = true;
                }
                bRig.labelMat.emissiveIntensity = isTargetBottle ? 0.14 : 0.07;
                // Open cap when pipette aspirates OR when H₂S gas delivery tube connects to Bottle 1
                const gasOpen = isTargetBottle && gasBubblerDepth > 0.05 ? gasBubblerDepth : 0;
                const pipOpen = isTargetBottle && !parkPipetteNow && pipetteProg < 0.31
                    ? pipetteProg < 0.07
                        ? smoothstep01(pipetteProg / 0.07)
                        : pipetteProg > 0.25
                            ? 1 - smoothstep01((pipetteProg - 0.25) / 0.06)
                            : 1
                    : 0;
                const capOpenAmount = Math.max(gasOpen, pipOpen);
                bRig.capGroup.position.x = THREE.MathUtils.damp(bRig.capGroup.position.x, capOpenAmount * 0.64, 8, dt);
                bRig.capGroup.position.y = THREE.MathUtils.damp(bRig.capGroup.position.y, 2.48 + capOpenAmount * 0.44, 8, dt);
                bRig.capGroup.rotation.z = THREE.MathUtils.damp(bRig.capGroup.rotation.z, -capOpenAmount * 0.45, 8, dt);
            });
            // =======================================================================
            // B. CHOREOGRAPH PIPETTE + PERA FROM ELEVATED SHELF -> BRISK FIRST DROP -> DOSING
            // =======================================================================
            const bottleMouthY = SHELF_TOP_Y + 2.42; // 5.90 (matches larger GL45 bottles)
            let targetPipX = activeTubeX;
            let targetPipY = 4.12;
            let targetPipZ = 0.0;
            let targetPipLiquidFill = 0.02;
            let targetBulbSqueeze = 0.0;
            if (parkPipetteNow) {
                // Park pipette cleanly high & back out of frame during flames, gas bubbler, salt spatula, or quiet observation
                targetPipX = activeTubeX;
                targetPipZ = -1.65;
                targetPipY = 7.85;
                targetPipLiquidFill = 0.02;
            }
            else if (pipetteProg < 0.14) {
                // Approach elevated bottle on the iron shelf
                const t = smoothstep01(pipetteProg / 0.14);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(0.0, BOTTLE_Z, t);
                targetPipY = THREE.MathUtils.lerp(4.45, bottleMouthY + 0.95, t);
                targetPipLiquidFill = 0.02;
            }
            else if (pipetteProg < 0.24) {
                // Dip into elevated bottle & squeeze/release rubber bulb (pera) to aspirate reagent
                const t = (pipetteProg - 0.14) / 0.10;
                const dipCurve = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5);
                targetPipX = activeTubeX;
                targetPipZ = BOTTLE_Z;
                targetPipY = THREE.MathUtils.lerp(bottleMouthY + 0.9, bottleMouthY - 0.12, dipCurve);
                targetPipLiquidFill = 0.04 + smoothstep01(t) * 0.88;
                targetBulbSqueeze = t < 0.48 ? Math.sin((t / 0.48) * Math.PI) * 0.26 : 0.0;
                const suctionKey = isPoemMode ? curPoem.cue.id : curStageId;
                if (stateRef.current.isPlaying &&
                    stateRef.current.playedSuctionForStage !== suctionKey &&
                    t > 0.2) {
                    stateRef.current.playedSuctionForStage = suctionKey;
                    labAudio.playSuctionSound();
                }
            }
            else if (pipetteProg < 0.36) {
                // Lift cleanly out of elevated bottle neck and glide forward to hover right over test tube mouth
                const t = smoothstep01((pipetteProg - 0.24) / 0.12);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(BOTTLE_Z, 0.0, t);
                targetPipY = THREE.MathUtils.lerp(bottleMouthY - 0.05, 4.08, t) + Math.sin(t * Math.PI) * 1.05;
                targetPipLiquidFill = 0.92;
            }
            else if (pipetteProg < 0.68) {
                // Steady hover directly over test tube mouth for brisk first drop (0.36-0.405) & dosing (0.405-0.68)
                const dripProgress = (pipetteProg - 0.36) / 0.32;
                targetPipX = activeTubeX;
                targetPipZ = 0.0;
                targetPipY = 4.06 + Math.sin(elapsed * 2.0) * 0.018;
                targetPipLiquidFill = Math.max(0.05, 0.92 * (1 - dripProgress));
            }
            else {
                // Retract gently aside/up so settling & clarification take full spotlight
                const t = smoothstep01((pipetteProg - 0.68) / 0.14);
                targetPipX = activeTubeX;
                targetPipZ = THREE.MathUtils.lerp(0.0, -0.85, t);
                targetPipY = THREE.MathUtils.lerp(4.06, 5.75, t);
                targetPipLiquidFill = 0.03;
            }
            pipetteGroup.position.x = THREE.MathUtils.damp(pipetteGroup.position.x, targetPipX, 8.5, dt);
            pipetteGroup.position.y = THREE.MathUtils.damp(pipetteGroup.position.y, targetPipY, 8.5, dt);
            pipetteGroup.position.z = THREE.MathUtils.damp(pipetteGroup.position.z, targetPipZ, 8.5, dt);
            // Dynamically sort pipette glass & liquid against amber reagent bottles (renderOrder 2..5):
            // - When dipping inside the bottle neck OR viewed from behind the shelf -> sort inside/behind bottle front glass (3..4)
            // - When hovering/gliding in front of the bottle -> sort strictly in front of ALL bottle & tube glass (18..20)
            const pipetteInsideBottle = Math.abs(pipetteGroup.position.z - BOTTLE_Z) < 0.52 &&
                pipetteGroup.position.y < SHELF_TOP_Y + 2.95;
            const pipCamDistSq = (camera.position.x - pipetteGroup.position.x) ** 2 +
                (camera.position.z - pipetteGroup.position.z) ** 2;
            const bottlePlaneDistSq = (camera.position.x - pipetteGroup.position.x) ** 2 +
                (camera.position.z - BOTTLE_Z) ** 2;
            const sortPipetteBehindAmber = pipetteInsideBottle || pipCamDistSq > bottlePlaneDistSq + 0.18;
            pipetteLiquidMesh.renderOrder = sortPipetteBehindAmber ? 3 : 18;
            tipMesh.renderOrder = sortPipetteBehindAmber ? 4 : 19;
            barrelMesh.renderOrder = sortPipetteBehindAmber ? 4 : 19;
            tipRimMesh.renderOrder = sortPipetteBehindAmber ? 4 : 20;
            barrelRimMesh.renderOrder = sortPipetteBehindAmber ? 4 : 20;
            const velZ = targetPipZ - pipetteGroup.position.z;
            pipetteGroup.rotation.x = THREE.MathUtils.damp(pipetteGroup.rotation.x, THREE.MathUtils.clamp(velZ * 0.11, -0.16, 0.16), 8, dt);
            pipetteLiquidMat.color.set(activeDropColor);
            pipetteLiquidMesh.scale.y = THREE.MathUtils.damp(pipetteLiquidMesh.scale.y, targetPipLiquidFill, 8, dt);
            fallingDropMat.color.set(activeDropColor);
            // BRISK NATURAL FIRST DROPLET (0.360 -> 0.405 in pipetteProg)
            const activeRig = tubeRigs[activeTubeIdx];
            const tipWorldY = pipetteGroup.position.y - 0.68;
            const meniscusWorldY = 0.34 + 1.88; // 2.22
            if (!parkPipetteNow && pipetteProg >= 0.36 && pipetteProg < FIRST_DROP_IMPACT_PROGRESS) {
                if (pipetteProg < 0.382) {
                    const formT = (pipetteProg - 0.36) / 0.022;
                    targetBulbSqueeze = Math.sin(formT * Math.PI) * 0.22;
                    fallingDropMesh.visible = true;
                    const swell = 0.32 + smoothstep01(formT) * 0.68;
                    fallingDropMesh.scale.set(0.75 * swell, 1.08 * swell, 0.75 * swell);
                    fallingDropMesh.position.set(pipetteGroup.position.x, tipWorldY - swell * 0.06, pipetteGroup.position.z);
                }
                else {
                    const fallT = (pipetteProg - 0.382) / (FIRST_DROP_IMPACT_PROGRESS - 0.382);
                    fallingDropMesh.visible = true;
                    fallingDropMesh.scale.set(0.78 - fallT * 0.1, 1.12 + fallT * 0.65, 0.78 - fallT * 0.1);
                    fallingDropMesh.position.set(pipetteGroup.position.x, THREE.MathUtils.lerp(tipWorldY - 0.06, meniscusWorldY, fallT * fallT), pipetteGroup.position.z);
                }
                activeRig.rippleRingMat.opacity = 0;
            }
            else if (!parkPipetteNow && pipetteProg >= FIRST_DROP_IMPACT_PROGRESS && pipetteProg <= 0.68) {
                const dropCycleProgress = (elapsed * 1.95) % 1.0;
                const dropCycleIndex = Math.floor(elapsed * 1.95);
                if (dropCycleProgress < 0.18) {
                    targetBulbSqueeze = Math.sin((dropCycleProgress / 0.18) * Math.PI) * 0.16;
                }
                if (dropCycleProgress < 0.38) {
                    const fallT = dropCycleProgress / 0.38;
                    fallingDropMesh.visible = true;
                    fallingDropMesh.scale.set(0.76 - fallT * 0.08, 1.15 + fallT * 0.58, 0.76 - fallT * 0.08);
                    fallingDropMesh.position.set(pipetteGroup.position.x, THREE.MathUtils.lerp(tipWorldY - 0.05, meniscusWorldY, fallT * fallT), pipetteGroup.position.z);
                }
                else {
                    fallingDropMesh.visible = false;
                    if (stateRef.current.lastDropCycle !== dropCycleIndex) {
                        stateRef.current.lastDropCycle = dropCycleIndex;
                        if (stateRef.current.isPlaying) {
                            labAudio.playDropSound();
                        }
                    }
                    const rippleT = (dropCycleProgress - 0.38) / 0.62;
                    const rippleScale = 0.4 + rippleT * 3.1;
                    activeRig.rippleRingMesh.scale.set(rippleScale, rippleScale, 1);
                    activeRig.rippleRingMat.opacity = (1 - rippleT) * 0.82;
                }
            }
            else {
                fallingDropMesh.visible = false;
                activeRig.rippleRingMat.opacity = 0;
            }
            // Apply smooth rubber bulb squeeze deformation
            const bulbXZ = 0.95 - targetBulbSqueeze;
            const bulbY = 1.18 + targetBulbSqueeze * 0.55;
            mainBulbMesh.scale.x = THREE.MathUtils.damp(mainBulbMesh.scale.x, bulbXZ, 14, dt);
            mainBulbMesh.scale.y = THREE.MathUtils.damp(mainBulbMesh.scale.y, bulbY, 14, dt);
            mainBulbMesh.scale.z = THREE.MathUtils.damp(mainBulbMesh.scale.z, bulbXZ, 14, dt);
            // =======================================================================
            // B2. POEM-MODE APPARATUS: SALT DISSOLUTION SPATULA & H₂S GAS BUBBLER TUBE
            // =======================================================================
            const saltProg = isPoemMode ? curPoem.saltDissolveProgress : 0;
            const showSpatula = isPoemMode && curPoem.specialAction === 'salt-dissolve';
            saltSpatulaGroup.visible = showSpatula;
            saltGrainInstanced.visible = showSpatula;
            if (showSpatula) {
                const approachT = smoothstep01(Math.min(1, saltProg / 0.22));
                const pourT = smoothstep01(Math.max(0, Math.min(1, (saltProg - 0.18) / 0.46)));
                const retractT = smoothstep01(Math.max(0, (saltProg - 0.74) / 0.26));
                const spatX = THREE.MathUtils.lerp(TUBE_X_POSITIONS[0] - 1.35, TUBE_X_POSITIONS[0] - 0.02, approachT * (1 - retractT * 0.85));
                const spatY = THREE.MathUtils.lerp(3.68, 3.38, approachT) + retractT * 0.45;
                saltSpatulaGroup.position.set(spatX, spatY, 0.04);
                saltSpatulaGroup.rotation.x = Math.sin(pourT * Math.PI) * 1.12;
                saltSpatulaGroup.rotation.z = 0.10 + Math.sin(pourT * Math.PI) * 0.22;
                // Salt clump on scoop shrinks cleanly as grains pour into water
                const remainingMound = Math.max(0.01, 1 - pourT);
                saltSpoonMound.visible = remainingMound > 0.04;
                saltSpoonMound.scale.set(1.25 * remainingMound, 0.72 * remainingMound, 0.95 * remainingMound);
                // Pouring salt grains spiral downward from Tube 1 rim (3.34) into H₂O and completely dissolve!
                for (let i = 0; i < SALT_GRAIN_COUNT; i++) {
                    const seed = saltGrainSeeds[i];
                    const localGrainT = (saltProg - 0.16 - seed.delay) / 0.50;
                    if (localGrainT <= 0 || localGrainT >= 1.0) {
                        _dummyObj.position.set(0, -10, 0);
                        _dummyObj.scale.setScalar(0.001);
                    }
                    else {
                        const y = THREE.MathUtils.lerp(3.34, 0.74, Math.pow(localGrainT, 0.88));
                        const inWater = y < meniscusWorldY;
                        const swirl = inWater ? (meniscusWorldY - y) * 1.9 : 0;
                        const rad = inWater ? seed.radius * (0.65 + localGrainT * 0.95) : seed.radius * 0.30;
                        const gx = TUBE_X_POSITIONS[0] + Math.cos(seed.angle + swirl + elapsed * 2.2) * rad;
                        const gz = Math.sin(seed.angle + swirl + elapsed * 2.2) * rad;
                        const dissolveScale = localGrainT > 0.58 ? Math.max(0.01, 1 - (localGrainT - 0.58) / 0.42) : 1.0;
                        _dummyObj.position.set(gx, y, gz);
                        _dummyObj.rotation.set(elapsed * 3 + i, seed.angle, i);
                        _dummyObj.scale.setScalar(dissolveScale * (0.82 + (i % 4) * 0.14));
                    }
                    _dummyObj.updateMatrix();
                    saltGrainInstanced.setMatrixAt(i, _dummyObj.matrix);
                }
                saltGrainInstanced.instanceMatrix.needsUpdate = true;
            }
            // Borosilicate H₂S gas delivery bubbler tube (Estrofe III)
            const showGasBubbler = gasBubblerDepth > 0.01;
            gasBubblerGroup.visible = showGasBubbler;
            if (showGasBubbler) {
                const targetGasY = THREE.MathUtils.lerp(2.65, 0.0, smoothstep01(gasBubblerDepth));
                gasBubblerGroup.position.x = TUBE_X_POSITIONS[1];
                gasBubblerGroup.position.y = THREE.MathUtils.damp(gasBubblerGroup.position.y, targetGasY, 15, dt);
            }
            // =======================================================================
            // C. UPDATE ALL 5 TEST TUBES: CLEAR -> ORGANIC VOLUMETRIC TURBIDITY -> FLAT GRANULAR BED + TRANSLUCENT SUPERNATANT
            // =======================================================================
            CATION_MARCH_STAGES.forEach((stage, idx) => {
                const rig = tubeRigs[idx];
                const selectorRing = tubeSelectorRings[idx];
                const isCurrent = idx === activeTubeIdx;
                const isCompleted = idx < activeTubeIdx;
                const tubeProg = isCurrent ? tubeProgActive : isCompleted ? 1.0 : 0.0;
                // Turbid colloidal diffusion cascades downward right after impact (0.405 -> 0.58)
                const tTurbidSurge = smoothstep01(tubeProg < FIRST_DROP_IMPACT_PROGRESS
                    ? 0
                    : (tubeProg - FIRST_DROP_IMPACT_PROGRESS) / 0.175);
                // Gravitational Stokes sedimentation & supernatant clarification (0.64 -> 1.00)
                const tClarify = smoothstep01(tubeProg < 0.64 ? 0 : (tubeProg - 0.64) / 0.36);
                const ringMat = selectorRing.material;
                ringMat.emissiveIntensity = isCurrent ? 1.1 + Math.sin(elapsed * 3.2) * 0.2 : 0.08;
                selectorRing.scale.setScalar(isCurrent ? 1.08 : 0.92);
                // Aqueous color transition: Initial clear -> Turbid mid-reaction -> Crystal-clear translucent supernatant
                const poemSolOverride = isCurrent && isPoemMode ? curPoem.solutionTintHex : null;
                const poemPptPrimary = isCurrent && isPoemMode ? curPoem.precipitatePrimaryHex : null;
                const poemPptSecondary = isCurrent && isPoemMode ? curPoem.precipitateSecondaryHex : null;
                const poemClarifiedOp = isCurrent && isPoemMode ? curPoem.solutionClarifiedOverride : null;
                _colorA.set(stage.solutionInitialColorHex);
                _colorB.set(poemSolOverride ?? stage.solutionMidReactionColorHex);
                _colorC.set(poemSolOverride ?? stage.solutionClarifiedColorHex);
                if (tClarify <= 0.001) {
                    rig.liquidMat.color.lerpColors(_colorA, _colorB, tTurbidSurge);
                }
                else {
                    _colorA.lerpColors(_colorA, _colorB, tTurbidSurge);
                    rig.liquidMat.color.lerpColors(_colorA, _colorC, tClarify);
                }
                const meniscusMatRef = rig.meniscusMesh.material;
                meniscusMatRef.color.copy(rig.liquidMat.color);
                meniscusMatRef.opacity = THREE.MathUtils.lerp(0.62, 0.26, tClarify);
                // Smooth glassy translucent -> cloudy/turbid suspension -> crystal-clear translucent supernatant!
                const turbidOpacity = 0.36 + tTurbidSurge * 0.44;
                rig.liquidMat.opacity = THREE.MathUtils.lerp(turbidOpacity, poemClarifiedOp ?? stage.solutionClarifiedOpacity, tClarify);
                const turbidRoughness = 0.05 + tTurbidSurge * 0.38;
                rig.liquidMat.roughness = THREE.MathUtils.lerp(turbidRoughness, 0.02, tClarify);
                // Update Organic Volumetric Colloidal Turbidity GLSL Shader (live poem colors, blackening wave, or default stage colors)
                const isBlackening = isCurrent && isPoemMode && curPoem.specialAction === 'blacken-react';
                if (isBlackening) {
                    _colorA.set('#F8FAFC').lerp(_colorC.set('#0F172A'), curPoem.blackenBlend);
                    _colorB.set('#CBD5E1').lerp(_colorC.set('#334155'), curPoem.blackenBlend);
                }
                else {
                    _colorA.set(poemPptPrimary ?? stage.precipitateColorHex);
                    _colorB.set(poemPptSecondary ?? stage.precipitateSecondaryColorHex);
                }
                rig.turbidityShaderMat.uniforms.uPrimaryColor.value.lerp(_colorA, Math.min(1, dt * 16));
                rig.turbidityShaderMat.uniforms.uSecondaryColor.value.lerp(_colorB, Math.min(1, dt * 16));
                rig.turbidityShaderMat.uniforms.uTime.value = elapsed + idx * 1.7;
                const blackenCloudPulse = isBlackening
                    ? Math.sin(curPoem.blackenBlend * Math.PI) * 0.72
                    : 0;
                rig.turbidityShaderMat.uniforms.uBloom.value =
                    tubeProg < FIRST_DROP_IMPACT_PROGRESS ? blackenCloudPulse : Math.max(tTurbidSurge, blackenCloudPulse);
                rig.turbidityShaderMat.uniforms.uClarify.value = isBlackening
                    ? Math.max(0.25, tClarify - blackenCloudPulse * 0.65)
                    : tClarify;
                const effectivePptDensity = isCurrent && isPoemMode && curPoem.precipitatePrimaryHex
                    ? Math.max(stage.precipitateDensity, 0.92)
                    : stage.precipitateDensity;
                rig.turbidityShaderMat.uniforms.uDensity.value = effectivePptDensity;
                // Flat-settled granular sediment bed accumulates smoothly & shrinks cleanly on NH₃ / NH₄HS redissolution!
                const bedMult = isCurrent && isPoemMode ? curPoem.bedScaleMultiplier : 1.0;
                const bedGrowth = smoothstep01(tubeProg < 0.56 ? 0 : (tubeProg - 0.56) / 0.40) * bedMult;
                const showBed = bedGrowth > 0.015;
                rig.precipitateBedMesh.visible = showBed;
                if (showBed) {
                    if (poemPptPrimary || isBlackening) {
                        if (rig.precipitateBedMat.map !== neutralBedTex) {
                            rig.precipitateBedMat.map = neutralBedTex;
                            rig.precipitateBedMat.needsUpdate = true;
                        }
                        if (isBlackening) {
                            _colorA.set('#F8FAFC').lerp(_colorC.set('#0F172A'), curPoem.blackenBlend);
                        }
                        else {
                            _colorA.set(poemPptPrimary);
                        }
                        rig.precipitateBedMat.color.lerp(_colorA, Math.min(1, dt * 18));
                    }
                    else {
                        if (rig.precipitateBedMat.map !== rig.defaultBedTex) {
                            rig.precipitateBedMat.map = rig.defaultBedTex;
                            rig.precipitateBedMat.needsUpdate = true;
                        }
                        rig.precipitateBedMat.color.setHex(0xffffff);
                    }
                    const bedHeightScale = 0.22 + bedGrowth * 0.88 * effectivePptDensity;
                    // Always full tube width (x=1, z=1) so it conforms cleanly to the rounded glass bottom — NEVER a narrow cone!
                    rig.precipitateBedMesh.scale.set(1.0, bedHeightScale, 1.0);
                    rig.precipitateBedMat.opacity = Math.min(1.0, bedGrowth * 1.4);
                }
            });
            // =======================================================================
            // D. UPDATE SETTLING MICRO-CRYSTAL FLOCS (SWIRL IN CLOUD -> PACK ONTO FLAT BED)
            // =======================================================================
            if (isPoemMode && curPoem.specialAction === 'blacken-react') {
                _colorA.set('#F8FAFC').lerp(_colorC.set('#0F172A'), curPoem.blackenBlend);
                _colorB.set('#CBD5E1').lerp(_colorC.set('#334155'), curPoem.blackenBlend);
            }
            else {
                _colorA.set(activePrimaryPptHex);
                _colorB.set(activeSecondaryPptHex);
            }
            const crystalMult = isPoemMode ? curPoem.bedScaleMultiplier : 1.0;
            const activeCrystalDensity = isPoemMode && curPoem.precipitatePrimaryHex
                ? Math.max(activeStage.precipitateDensity, 0.92)
                : activeStage.precipitateDensity;
            const activeCrystalCount = Math.floor(CRYSTAL_COUNT * smoothReaction * activeCrystalDensity * crystalMult);
            for (let i = 0; i < CRYSTAL_COUNT; i++) {
                if (i >= activeCrystalCount) {
                    _dummyObj.position.set(0, -10, 0);
                    _dummyObj.scale.setScalar(0.001);
                    _dummyObj.updateMatrix();
                    crystalInstanced.setMatrixAt(i, _dummyObj.matrix);
                    continue;
                }
                const seed = crystalSeeds[i];
                // As clarification advances, settling ceiling drops down to the level sediment bed top (world y ~ 0.72)
                const fallCycle = (elapsed * seed.speed * (1 - clarificationRatio * 0.78) * 0.34 + seed.phase) % 1.0;
                const topCeilingY = THREE.MathUtils.lerp(2.14, 0.78, clarificationRatio);
                const floorY = 0.50 + seed.settleOffset * (0.4 + clarificationRatio * 0.55);
                const y = THREE.MathUtils.lerp(topCeilingY, floorY, Math.min(1, fallCycle + clarificationRatio * 0.72));
                const swirlAngle = seed.angle + elapsed * seed.rotSpeed * (1 - clarificationRatio * 0.9);
                // Fit inside rounded bottom at low y and full cylinder radius higher up
                const localY = Math.max(0.04, y - 0.34);
                const wallRadiusAtY = localY < liqRadius
                    ? Math.sqrt(Math.max(0.01, liqRadius * liqRadius - (liqRadius - localY) * (liqRadius - localY)))
                    : liqRadius;
                const maxR = wallRadiusAtY * 0.84 * seed.radiusFactor;
                const x = activeTubeX + Math.cos(swirlAngle) * maxR;
                const z = Math.sin(swirlAngle) * maxR;
                _dummyObj.position.set(x, y, z);
                _dummyObj.rotation.set(elapsed * seed.rotSpeed * (1 - clarificationRatio * 0.85), elapsed * seed.rotSpeed * 0.5, seed.angle);
                _dummyObj.scale.setScalar(seed.scale * 0.78 * Math.min(1, smoothReaction * 1.5));
                _dummyObj.updateMatrix();
                crystalInstanced.setMatrixAt(i, _dummyObj.matrix);
                crystalInstanced.setColorAt(i, seed.isSecondary ? _colorB : _colorA);
            }
            crystalInstanced.instanceMatrix.needsUpdate = true;
            if (crystalInstanced.instanceColor)
                crystalInstanced.instanceColor.needsUpdate = true;
            // =======================================================================
            // E. UPDATE EFFERVESCENCE BUBBLES, H₂S GAS STREAM & VOLUMETRIC VAPOR PLUME
            // =======================================================================
            bubbleMat.color.set(activeStage.gasColorHex);
            const effectiveBubbleIntensity = isPoemMode && curPoem.bubbleBoost !== null
                ? curPoem.bubbleBoost
                : activeStage.bubbleIntensity;
            const bubbleActivity = gasBubblerDepth > 0.25
                ? effectiveBubbleIntensity * gasBubblerDepth
                : !inFlamePhase && tubeProgActive >= FIRST_DROP_IMPACT_PROGRESS
                    ? effectiveBubbleIntensity *
                        Math.sin(Math.min(1, (tubeProgActive - FIRST_DROP_IMPACT_PROGRESS) / (1 - FIRST_DROP_IMPACT_PROGRESS)) *
                            Math.PI *
                            0.92 +
                            0.08)
                    : 0;
            const activeBubbleCount = Math.floor(BUBBLE_COUNT * bubbleActivity);
            for (let i = 0; i < BUBBLE_COUNT; i++) {
                if (i >= activeBubbleCount) {
                    _dummyObj.position.set(0, -10, 0);
                    _dummyObj.scale.setScalar(0.001);
                    _dummyObj.updateMatrix();
                    bubbleInstanced.setMatrixAt(i, _dummyObj.matrix);
                    continue;
                }
                const seed = bubbleSeeds[i];
                const riseT = (elapsed * seed.speed * (gasBubblerDepth > 0.25 ? 1.18 : 0.88) + seed.phase) % 1.0;
                const y = 0.48 + riseT * 1.72;
                const wobble = Math.sin(elapsed * 4.5 + i) * 0.032;
                const streamSpread = gasBubblerDepth > 0.25 ? 0.35 + riseT * 0.85 : 1.0;
                const x = activeTubeX + Math.cos(seed.angle + elapsed * 1.2) * seed.radius * streamSpread + wobble;
                const z = Math.sin(seed.angle + elapsed * 1.2) * seed.radius * streamSpread;
                _dummyObj.position.set(x, y, z);
                _dummyObj.scale.setScalar(seed.scale * (0.6 + riseT * 0.65));
                _dummyObj.updateMatrix();
                bubbleInstanced.setMatrixAt(i, _dummyObj.matrix);
            }
            bubbleInstanced.instanceMatrix.needsUpdate = true;
            // Volatile NH₃+HCl white vapor above the blue Bunsen flame when testing NH₄⁺ ("O amônio na chama nada faz")
            const ammoniumVapor = isPoemMode ? curPoem.ammoniumVaporIntensity : 0;
            const showAmmoniumVapor = ammoniumVapor > 0.04;
            vaporMat.color.set(showAmmoniumVapor ? '#F8FAFC' : activeStage.gasColorHex);
            vaporMat.opacity = showAmmoniumVapor ? 0.52 : 0.22;
            const activeVaporCount = showAmmoniumVapor
                ? Math.floor(VAPOR_COUNT * Math.min(1, ammoniumVapor * 1.15))
                : activeStage.gasFormula
                    ? Math.floor(VAPOR_COUNT * bubbleActivity)
                    : 0;
            for (let i = 0; i < VAPOR_COUNT; i++) {
                if (i >= activeVaporCount) {
                    _dummyObj.position.set(0, -10, 0);
                    _dummyObj.scale.setScalar(0.001);
                    _dummyObj.updateMatrix();
                    vaporInstanced.setMatrixAt(i, _dummyObj.matrix);
                    continue;
                }
                const seed = vaporSeeds[i];
                const plumeT = (elapsed * seed.speed * 0.48 + seed.phase) % 1.0;
                const originX = showAmmoniumVapor ? BUNSEN_X - 0.14 : activeTubeX;
                const originY = showAmmoniumVapor ? 2.95 : 3.25;
                const originZ = showAmmoniumVapor ? 0.14 : 0.0;
                const y = originY + plumeT * (showAmmoniumVapor ? 1.85 : 1.65);
                const spread = 0.08 + plumeT * (showAmmoniumVapor ? 0.52 : 0.44);
                const x = originX + Math.cos(seed.angle + elapsed * 0.8) * spread;
                const z = originZ + Math.sin(seed.angle + elapsed * 0.8) * spread;
                _dummyObj.position.set(x, y, z);
                _dummyObj.rotation.set(elapsed * 0.5, seed.angle, elapsed * 0.3);
                const puffScale = seed.scale * Math.sin(plumeT * Math.PI) * (showAmmoniumVapor ? 1.75 : 1.3);
                _dummyObj.scale.setScalar(Math.max(0.01, puffScale));
                _dummyObj.updateMatrix();
                vaporInstanced.setMatrixAt(i, _dummyObj.matrix);
            }
            vaporInstanced.instanceMatrix.needsUpdate = true;
            // =======================================================================
            // F. SEQUENTIAL WATCH GLASS SALT PICKUP -> FLAME COLOR BURN-OFF -> COBALT GLASS STAGE
            //    NEVER runs simultaneously with tube dripping!
            // =======================================================================
            const group5Flame = !isPoemMode && isGrupo5
                ? getGroup5FlameTimelineState(curProgress, curCobaltOverride, curSelectedFlame)
                : null;
            const flameChoreo = isPoemMode
                ? curPoem.flameChoreo
                : group5Flame
                    ? group5Flame
                    : getFlameTestChoreography(elapsed, curPreset === 'bunsen' ? 1.0 : 0, curCobaltFilter, curSelectedFlame);
            const cobaltInPlace = isPoemMode
                ? curPoem.cobaltGlassInPlace
                : group5Flame
                    ? group5Flame.cobaltGlassInPlace
                    : curCobaltFilter;
            // Choreograph platinum wire rod: scoop salt from elevated watch glass -> lift -> burn until gone -> retract
            let targetLoopX = -1.24;
            let targetLoopY = 2.42;
            let targetLoopZ = 0.48;
            let targetLoopRotZ = -0.22;
            let targetLoopRotY = -0.18;
            if (flameChoreo.phase === 'dip') {
                const t = smoothstep01(flameChoreo.phaseT);
                const dipCurve = Math.sin(t * Math.PI);
                targetLoopX = THREE.MathUtils.lerp(-1.24, -1.52, Math.min(1, t * 1.4));
                targetLoopY = THREE.MathUtils.lerp(1.95, 1.18, dipCurve);
                targetLoopZ = THREE.MathUtils.lerp(0.62, 0.96, Math.min(1, t * 1.4));
                targetLoopRotZ = THREE.MathUtils.lerp(-0.22, -0.58, dipCurve);
                targetLoopRotY = THREE.MathUtils.lerp(-0.18, -0.34, Math.min(1, t * 1.4));
            }
            else if (flameChoreo.phase === 'lift') {
                const t = smoothstep01(flameChoreo.phaseT);
                targetLoopX = THREE.MathUtils.lerp(-1.48, -0.56, t);
                targetLoopY = THREE.MathUtils.lerp(1.45, 2.94, t) + Math.sin(t * Math.PI) * 0.25;
                targetLoopZ = THREE.MathUtils.lerp(0.94, 0.02, t);
                targetLoopRotZ = THREE.MathUtils.lerp(-0.44, -0.04, t);
                targetLoopRotY = THREE.MathUtils.lerp(-0.30, 0.0, t);
            }
            else if (flameChoreo.phase === 'burn' || flameChoreo.phase === 'extinguish') {
                targetLoopX = -0.56 + Math.sin(elapsed * 3.1) * 0.015;
                targetLoopY = 2.94 + Math.cos(elapsed * 2.5) * 0.018;
                targetLoopZ = 0.02;
                targetLoopRotZ = -0.04;
                targetLoopRotY = 0.0;
            }
            else if (flameChoreo.phase === 'retract') {
                const t = smoothstep01(flameChoreo.phaseT);
                targetLoopX = THREE.MathUtils.lerp(-0.56, -1.24, t);
                targetLoopY = THREE.MathUtils.lerp(2.94, 2.25, t);
                targetLoopZ = THREE.MathUtils.lerp(0.02, 0.62, t);
                targetLoopRotZ = THREE.MathUtils.lerp(-0.04, -0.24, t);
                targetLoopRotY = THREE.MathUtils.lerp(0.0, -0.2, t);
            }
            loopHolderGroup.position.x = THREE.MathUtils.damp(loopHolderGroup.position.x, targetLoopX, 6.5, dt);
            loopHolderGroup.position.y = THREE.MathUtils.damp(loopHolderGroup.position.y, targetLoopY, 6.5, dt);
            loopHolderGroup.position.z = THREE.MathUtils.damp(loopHolderGroup.position.z, targetLoopZ, 6.5, dt);
            loopHolderGroup.rotation.z = THREE.MathUtils.damp(loopHolderGroup.rotation.z, targetLoopRotZ, 6.5, dt);
            loopHolderGroup.rotation.y = THREE.MathUtils.damp(loopHolderGroup.rotation.y, targetLoopRotY, 6.5, dt);
            // Visible salt clump on platinum loop shrinks & turns incandescent as it burns away!
            const showSaltClump = flameChoreo.saltOnLoop > 0.02;
            saltOnLoopGroup.visible = showSaltClump;
            if (showSaltClump) {
                const clumpScale = 0.22 + flameChoreo.saltOnLoop * 0.92;
                saltOnLoopGroup.scale.setScalar(clumpScale);
                saltClumpMat.opacity = Math.min(1, flameChoreo.saltOnLoop * 1.45);
                if (flameChoreo.phase === 'burn') {
                    saltClumpMat.emissive.set(flameChoreo.colorHex);
                    saltClumpMat.emissiveIntensity = 0.45 + flameChoreo.emissionIntensity * 1.35;
                }
                else {
                    saltClumpMat.emissive.set(0x000000);
                    saltClumpMat.emissiveIntensity = 0;
                }
            }
            // Smoothly glide Cobalt-Blue Optical Filter Glass from its centered base stand directly in front of the flame
            const targetCobaltX = cobaltInPlace ? -0.04 : COBALT_REST_X;
            const targetCobaltY = cobaltInPlace ? 3.02 : COBALT_REST_Y;
            const targetCobaltZ = cobaltInPlace ? 1.44 : COBALT_REST_Z;
            const targetCobaltRotY = cobaltInPlace ? 0.0 : COBALT_REST_ROT_Y;
            cobaltGlassGroup.position.x = THREE.MathUtils.damp(cobaltGlassGroup.position.x, targetCobaltX, 6, dt);
            cobaltGlassGroup.position.y = THREE.MathUtils.damp(cobaltGlassGroup.position.y, targetCobaltY, 6, dt);
            cobaltGlassGroup.position.z = THREE.MathUtils.damp(cobaltGlassGroup.position.z, targetCobaltZ, 6, dt);
            cobaltGlassGroup.rotation.y = THREE.MathUtils.damp(cobaltGlassGroup.rotation.y, targetCobaltRotY, 6, dt);
            cobaltGlassMat.emissiveIntensity = THREE.MathUtils.damp(cobaltGlassMat.emissiveIntensity, cobaltInPlace ? 0.46 : 0.20, 6, dt);
            // Update Volumetric Flame Shaders: brightly colored during salt burn, cleanly returning to blue once burned out!
            const liveEmission = flameChoreo.emissionIntensity;
            innerFlameShaderMat.uniforms.uTime.value = elapsed;
            innerFlameShaderMat.uniforms.uExcitation.value = liveEmission;
            outerFlameShaderMat.uniforms.uTime.value = elapsed;
            outerFlameShaderMat.uniforms.uExcitation.value = liveEmission;
            const organicPulse = 1 + Math.sin(elapsed * 14) * 0.04 + Math.cos(elapsed * 21) * 0.03;
            outerFlameMesh.scale.set(1 + liveEmission * 0.36, organicPulse * (1 + liveEmission * 0.4), 1 + liveEmission * 0.36);
            _colorA.set(flameChoreo.colorHex);
            _colorB.set(flameChoreo.baseColorHex);
            outerFlameShaderMat.uniforms.uTipColor.value.lerp(_colorA, Math.min(1, dt * 8.5));
            outerFlameShaderMat.uniforms.uBaseColor.value.lerp(_colorB, Math.min(1, dt * 8.5));
            outerFlameShaderMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.7, 0.95, liveEmission);
            sparkMat.color.lerp(_colorA, Math.min(1, dt * 8.5));
            flameLight.color.lerp(_colorA, Math.min(1, dt * 8.5));
            flameLight.intensity = THREE.MathUtils.lerp(1.45, 4.1, liveEmission) * organicPulse;
            // Floating Element Name Directly Above Flame (All 7 Cations + Cobalt K+ + Blue-Idle NH₄⁺!)
            if (flameChoreo.labelAlpha > 0.03 &&
                (flameChoreo.visibleElementId !== 'none' || flameChoreo.symbol === 'NH₄⁺')) {
                const nextTex = flameChoreo.symbol === 'NH₄⁺'
                    ? flameAmmoniumLabelTex
                    : flameChoreo.visibleElementId === 'K' && flameChoreo.filteredByCobalt
                        ? flameKCobaltLabelTex
                        : flameLabelTextures[flameChoreo.visibleElementId];
                if (flameLabelSpriteMat.map !== nextTex) {
                    flameLabelSpriteMat.map = nextTex;
                    flameLabelSpriteMat.needsUpdate = true;
                }
                flameLabelSprite.visible = true;
                flameLabelSpriteMat.opacity = flameChoreo.labelAlpha;
                flameLabelSprite.position.y = 4.34 + Math.sin(elapsed * 2.4) * 0.045;
            }
            else {
                flameLabelSprite.visible = false;
                flameLabelSpriteMat.opacity = 0;
            }
            // Animate rising luminous sparks in the flame plume
            const activeSparkCount = Math.floor(SPARK_COUNT * (0.2 + liveEmission * 0.8));
            for (let i = 0; i < SPARK_COUNT; i++) {
                if (i >= activeSparkCount) {
                    _dummyObj.position.set(0, -10, 0);
                    _dummyObj.scale.setScalar(0.001);
                    _dummyObj.updateMatrix();
                    sparkInstanced.setMatrixAt(i, _dummyObj.matrix);
                    continue;
                }
                const seed = sparkSeeds[i];
                const t = (elapsed * seed.speed + seed.phase) % 1.0;
                const y = 2.35 + t * (1.6 + liveEmission * 0.9);
                const r = seed.radius * (1 - t * 0.55);
                const x = Math.cos(seed.angle + elapsed * 3.2) * r + Math.sin(elapsed * 9 + i) * 0.03;
                const z = Math.sin(seed.angle + elapsed * 3.2) * r;
                _dummyObj.position.set(x, y, z);
                _dummyObj.scale.setScalar(seed.scale * Math.sin(t * Math.PI));
                _dummyObj.updateMatrix();
                sparkInstanced.setMatrixAt(i, _dummyObj.matrix);
            }
            sparkInstanced.instanceMatrix.needsUpdate = true;
            // =======================================================================
            // G. UPDATE 3D DARKFIELD MOLECULAR OPTICAL LOUPE (H₂O RINGS + IONIC LATTICE)
            // =======================================================================
            const showLens = curLensOpen || curPreset === 'molecular';
            molecularLensGroup.visible = showLens;
            if (showLens) {
                molecularLensGroup.position.x = THREE.MathUtils.damp(molecularLensGroup.position.x, activeTubeX, 7, dt);
                molecularLensGroup.rotation.y = Math.sin(elapsed * 0.48) * 0.12;
                lensInnerRing.rotation.z = elapsed * 0.38;
                const cationIon = activeStage.ions.find((ion) => ion.role === 'cation') || activeStage.ions[0];
                const anionIon = activeStage.ions.find((ion) => ion.role === 'reagent_anion') ||
                    activeStage.ions[1] ||
                    cationIon;
                // Refresh high-DPI floating 3D ion symbol badges when stage changes
                if (lastLensStageId !== activeStage.id) {
                    lastLensStageId = activeStage.id;
                    cationBadgeMat.map?.dispose();
                    cationBadgeMat.map = createIonBadgeTexture(cationIon.symbol, cationIon.colorHex, 'CÁTION');
                    cationBadgeMat.needsUpdate = true;
                    anionBadgeMat.map?.dispose();
                    anionBadgeMat.map = createIonBadgeTexture(anionIon.symbol, anionIon.colorHex, 'ÂNION');
                    anionBadgeMat.needsUpdate = true;
                }
                // Hydration shells (camadas de solvatação H₂O) visibly rupture & shrink as nucleation builds
                const hydrationVisibility = Math.max(0, 1 - smoothReaction * 1.45);
                ionNodes.forEach((node, idx) => {
                    const hex = node.isAnion ? anionIon.colorHex : cationIon.colorHex;
                    node.mat.color.set(hex);
                    node.mat.emissive.set(hex);
                    node.mat.emissiveIntensity = 0.28 + smoothReaction * 0.14;
                    const scaleR = node.isAnion ? anionIon.radius * 0.84 : cationIon.radius * 0.78;
                    node.mesh.scale.setScalar(scaleR);
                    _vec3A.copy(node.freeOffset);
                    _vec3A.x += Math.sin(elapsed * 2.0 + idx) * 0.07;
                    _vec3A.y += Math.cos(elapsed * 1.7 + idx * 1.3) * 0.07;
                    _vec3A.z += Math.sin(elapsed * 1.5 + idx * 0.7) * 0.04;
                    node.mesh.position.lerpVectors(_vec3A, node.latticeOffset, smoothReaction);
                    if (hydrationVisibility > 0.03) {
                        node.hydrationRing.visible = true;
                        node.hydrationRingB.visible = true;
                        node.hydrationRing.position.copy(node.mesh.position);
                        node.hydrationRingB.position.copy(node.mesh.position);
                        node.hydrationRing.rotation.set(elapsed * 1.4 + idx * 0.5, elapsed * 1.1 + idx * 0.8, idx * 0.3);
                        node.hydrationRingB.rotation.set(elapsed * 1.4 + idx * 0.5 + Math.PI * 0.5, -elapsed * 1.0 + idx * 0.6, idx * 0.4 + Math.PI * 0.5);
                        const ringExpand = scaleR * (1.02 + (1 - hydrationVisibility) * 0.52);
                        node.hydrationRing.scale.setScalar(ringExpand);
                        node.hydrationRingB.scale.setScalar(ringExpand * 0.92);
                        node.hydrationMat.opacity = hydrationVisibility * 0.58;
                    }
                    else {
                        node.hydrationRing.visible = false;
                        node.hydrationRingB.visible = false;
                    }
                });
                // Update authentic nearest-neighbor Cation <-> Anion crystal lattice bonds
                const bondStrength = THREE.MathUtils.clamp((smoothReaction - 0.32) / 0.45, 0, 1);
                latticeBondMat.opacity = bondStrength * 0.82;
                for (let bIdx = 0; bIdx < latticeBonds.length; bIdx++) {
                    const bond = latticeBonds[bIdx];
                    if (bondStrength > 0.02) {
                        const pA = ionNodes[bond.a].mesh.position;
                        const pB = ionNodes[bond.b].mesh.position;
                        _vec3C.subVectors(pB, pA);
                        const dist = _vec3C.length();
                        if (dist > 0.001) {
                            bond.mesh.visible = true;
                            bond.mesh.position.addVectors(pA, pB).multiplyScalar(0.5);
                            _vec3C.divideScalar(dist);
                            _quatBond.setFromUnitVectors(_upAxis, _vec3C);
                            bond.mesh.quaternion.copy(_quatBond);
                            bond.mesh.scale.set(1, dist, 1);
                        }
                        else {
                            bond.mesh.visible = false;
                        }
                    }
                    else {
                        bond.mesh.visible = false;
                    }
                }
            }
            // =======================================================================
            // H. SMOOTH CINEMATIC CAMERA CHOREOGRAPHY (FRAMES LARGER GL45 BOTTLES + WATCH GLASS + COBALT GLASS)
            // =======================================================================
            if (!userControllingCamera) {
                let desiredCamPos = _vec3A.set(0.92, 4.45, 14.55);
                let desiredLookAt = _vec3B.set(0.86, 2.82, -0.45);
                if (curPreset === 'molecular' || curLensOpen) {
                    // Frame the darkfield 3D optical loupe cleanly in the open middle-left zone with generous clearance from top title & right drawer
                    desiredCamPos.set(activeTubeX + 0.88, 2.34, 5.45);
                    desiredLookAt.set(activeTubeX + 0.74, 2.18, 0.85);
                }
                else if (curPreset === 'bunsen' || (curPreset === 'cinema' && inFlamePhase)) {
                    // Smoothly frame Watch Glass + Bunsen Burner + Flame Label + Repositioned Cobalt Blue Glass clearly above bottom HUD
                    desiredCamPos.set(BUNSEN_X + 0.35, 3.05, 11.15);
                    desiredLookAt.set(BUNSEN_X + 0.25, 1.68, 0.30);
                }
                else if (curPreset === 'macro') {
                    const pipAspirating = !parkPipetteNow && pipetteProg < 0.30;
                    desiredCamPos.set(activeTubeX + 1.05, pipAspirating ? 4.85 : 3.05, pipAspirating ? 6.85 : 6.75);
                    desiredLookAt.set(activeTubeX, pipAspirating ? 4.25 : 2.55, pipAspirating ? -1.25 : -0.35);
                }
                else if (curPreset === 'precipitate') {
                    desiredCamPos.set(activeTubeX + 0.45, 1.25, 3.35);
                    desiredLookAt.set(activeTubeX, 0.85, 0);
                }
                else if (curPreset === 'dropper') {
                    desiredCamPos.set(activeTubeX + 1.45, 4.35, 6.85);
                    desiredLookAt.set(activeTubeX, 3.20, pipetteProg < 0.31 ? -1.1 : -0.15);
                }
                else {
                    desiredCamPos.set(1.15 + activeTubeX * 0.15 + Math.sin(elapsed * 0.16) * 0.22, 4.55, 15.05);
                    desiredLookAt.set(1.05 + activeTubeX * 0.16, 2.84, -0.45);
                }
                camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 3.8, dt);
                camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 3.8, dt);
                camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 3.8, dt);
                controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredLookAt.x, 4.4, dt);
                controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredLookAt.y, 4.4, dt);
                controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredLookAt.z, 4.4, dt);
            }
            controls.update();
            // Dynamic Autofocus Depth-of-Field (hardware GPU BokehPass)
            if (composer && bokehPass && curDofEnabled) {
                const focusPoint = showLens ? molecularLensGroup.position : stropheSpotTarget.position;
                const focusDist = camera.position.distanceTo(focusPoint);
                const uniforms = bokehPass.uniforms;
                if (uniforms.focus) {
                    uniforms.focus.value = THREE.MathUtils.damp(uniforms.focus.value, focusDist, 5, dt);
                }
                if (uniforms.aperture) {
                    const targetAperture = showLens ? 0.00038 : lightingMood.dofAperture;
                    uniforms.aperture.value = THREE.MathUtils.damp(uniforms.aperture.value, targetAperture, 4, dt);
                }
                composer.render();
            }
            else {
                renderer.render(scene, camera);
            }
            if (isSoftwareGl) {
                afterDraw(tick);
            }
            else {
                frameId = requestAnimationFrame(tick);
            }
        }
        if (!isHiddenPaused) {
            tick();
        }
        return () => {
            isDisposed = true;
            cancelAnimationFrame(frameId);
            clearTimeout(frameId);
            if (orientationResizeTimer !== null) {
                window.clearTimeout(orientationResizeTimer);
            }
            controls.removeEventListener('start', onControlStart);
            controls.dispose();
            window.removeEventListener('resize', onResize);
            window.removeEventListener('orientationchange', onOrientationChange);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            renderer.domElement.removeEventListener('pointerdown', onPointerDown);
            renderer.domElement.removeEventListener('pointerup', onPointerUp);
            renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
            composer?.dispose();
            renderer.dispose();
        };
    }, []);
    return (React.createElement("div", { ref: canvasMountRef, "data-testid": "lab-webgl-canvas", className: "fixed inset-0 w-full h-full z-0", "aria-label": "Cena 3D interativa do laborat\u00F3rio da Marcha Anal\u00EDtica dos C\u00E1tions" }));
};
