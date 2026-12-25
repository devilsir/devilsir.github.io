// =============================================================================
// engine/shader-tweaks.js — Ajustes nos shaders do three.js, feitos uma vez, antes
// de qualquer material compilar (importado por core/renderer.js).
//   Luzes: o three calcula o brilho completo (difuso + especular) de TODAS as
//   lâmpadas em cada pixel, mesmo das que não alcançam ali ou estão atrás da
//   superfície. Aqui essas são puladas. A imagem é idêntica.
// =============================================================================
import { ShaderChunk } from 'three';

const swap = (name, a, b) => {
  const s = ShaderChunk[name];
  if (s.includes(a)) ShaderChunk[name] = s.split(a).join(b);
  else console.warn(`[shaders] ${name} mudou nesta versão do three: ajuste ignorado`);
};

// lâmpada fora de alcance: sai antes da raiz e das potências
swap(
  'lights_pars_begin',
  `vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );`,
  `vec3 lVector = pointLight.position - geometryPosition;
		float lightDist2 = dot( lVector, lVector );
		if ( pointLight.distance > 0.0 && lightDist2 >= pointLight.distance * pointLight.distance ) {
			light.color = vec3( 0.0 );
			light.direction = vec3( 0.0, 1.0, 0.0 );
			light.visible = false;
			return;
		}
		float lightDistance = sqrt( lightDist2 );
		light.direction = lVector / lightDistance;`
);

// e o brilho só é calculado para quem ilumina a face
const DIRECT = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
swap('lights_fragment_begin', DIRECT, `if ( directLight.visible && dot( directLight.direction, geometryNormal ) > 0.0 ) { ${DIRECT} }`);
