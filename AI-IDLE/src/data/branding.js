const stroke=(name,d,width=2.2)=>({name,d,stroke:true,width});
const fill=(name,d)=>({name,d,stroke:false});
export const BRAND_SYMBOLS=Object.freeze({
 prisma:fill('Prisma','M16 2 29 9v14L16 30 3 23V9zM16 9l-7 3.6v6.8L16 23l7-3.6v-6.8z'),
 orbita:stroke('Órbita','M16 3a13 13 0 1 0 0 26 13 13 0 1 0 0-26M3 23C10 27 30 8 28 5S3 13 3 23M16 13a3 3 0 1 0 0 6 3 3 0 1 0 0-6',1.9),
 diamante:fill('Diamante','M16 2 30 16 16 30 2 16zM16 8 8 16l8 8 8-8z'),
 estrela:fill('Estrela','M16 1l4.4 10.4L31 16l-10.6 4.4L16 31l-4.4-10.6L1 16l10.6-4.6z'),
 chip:stroke('Chip','M8 8h16v16H8zM12 12h8v8h-8zM12 3v5m8-5v5M3 12h5m-5 8h5m16-8h5m-5 8h5M12 24v5m8-5v5'),
 rede:stroke('Rede','M16 5 6 13m20 0L16 5M6 13v10l10 5 10-5V13M6 13l10 5 10-5m-10 5v10M16 5v13',2.4),
 onda:stroke('Ondas','M2 9q7-10 14 0t14 0M2 16q7-10 14 0t14 0M2 23q7-10 14 0t14 0',2.5),
 atomo:stroke('Átomo','M16 3a6 13 0 1 0 0 26 6 13 0 1 0 0-26M5 8a13 6 32 1 0 22 16A13 6 32 1 0 5 8M5 24a13 6-32 1 0 22-16A13 6-32 1 0 5 24M16 14a2 2 0 1 0 0 4 2 2 0 1 0 0-4',1.6),
 escudo:stroke('Escudo','M16 3 28 7v9c0 6-5 10-12 13C9 26 4 22 4 16V7zM10 16l4 4 8-9',2.6),
 folha:stroke('Folha','M5 27C-1 10 13 2 28 4c1 16-5 27-20 23M5 27 22 10M12 20v-8m0 8h8',2.2),
 raio:fill('Raio','M18 1 3 18h11L11 31l18-19H17z'),
 olho:stroke('Olho','M2 16Q16-5 30 16 16 37 2 16zM16 10a6 6 0 1 0 0 12 6 6 0 1 0 0-12',2.3),
 infinito:stroke('Infinito','M16 16C7 2 2 9 2 16s7 13 14 0c9-14 14-7 14 0s-7 13-14 0z',3),
 cubo:stroke('Cubo','M16 2 29 9v14l-13 7L3 23V9zM3 9l13 7 13-7m-13 7v14M10 6l13 7',2),
 flor:stroke('Flor','M16 16C1-4 31-4 16 16C36 1 36 31 16 16C31 36 1 36 16 16C-4 31-4 1 16 16z',2),
 foguete:stroke('Foguete','M16 3c7 3 10 11 5 17H11C6 14 9 6 16 3zM11 15l-6 8 6-2m10-6 6 8-6-2M13 24l3 5 3-5M16 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6'),
 montanha:stroke('Montanha','M2 27 12 8l5 9 5-12 8 22zM8 16l4-3 3 4m4-5 3 3 3-3'),
 espiral:stroke('Espiral','M16 16c-7 2-9-6-2-9 12-4 20 12 10 20C11 37-5 22 3 10 9-1 24 1 29 9',2.5),
 circuito:stroke('Circuito','M3 8h10l4 8h12M3 24h10l4-8M10 8v-5m0 21v5m10-13v-8h9M2 8h2m-2 16h2m23-8h2',2.1),
 coluna:fill('Pilares','M3 4h26v5H3zM5 12h5v13H5zm9 0h5v13h-5zm9 0h5v13h-5zM2 28h28v3H2z'),
 lua:fill('Lua','M23 2C4-1-4 20 8 28 17 34 27 29 31 18 15 27 8 9 23 2z'),
 sol:stroke('Sol','M16 8a8 8 0 1 0 0 16 8 8 0 1 0 0-16M16 2v3m0 22v3M2 16h3m22 0h3M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3',2.5),
 chama:fill('Chama','M16 1c4 10 14 14 11 23-3 10-20 10-22-2C3 15 10 10 11 6c1 6 3 9 5 9 2-5 2-9 0-14zM16 20c-8 8 4 12 4 4l-4-4z'),
 abertura:stroke('Abertura','M16 2a14 14 0 1 0 0 28 14 14 0 1 0 0-28M16 2l7 12M28 9l-7 13m5 4H11M16 30 9 18M4 23l7-13M6 6h15',2.1),
});
export const BRAND_COLORS=Object.freeze([
 ['Dourado','#f2b35d'],['Azul celeste','#7ec8e3'],['Lavanda','#a99bf5'],['Menta','#59d39a'],['Rosa','#ff9ec7'],['Coral','#ff6b6b'],
 ['Âmbar','#f7d05f'],['Laranja','#ff914d'],['Terracota','#c96d54'],['Vermelho','#e94457'],['Vinho','#c66080'],['Magenta','#da69d8'],['Roxo','#9170e5'],['Índigo','#7587f8'],['Azul royal','#468ef0'],['Cobalto','#3e62bc'],['Ciano','#29d8ef'],['Turquesa','#33c6c1'],['Esmeralda','#25ad78'],['Oliva','#92b44f'],['Lima','#c0e46b'],['Areia','#e0caad'],['Prata','#bac7d7'],['Branco','#f8fafc'],
]);
export const DEFAULT_BRAND={logo:'prisma',color:'#f2b35d'};
export const validBrandColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export const validBrandLogo=v=>typeof v==='string'&&Object.hasOwn(BRAND_SYMBOLS,v);
export const cleanBrand=(v={},fallback=DEFAULT_BRAND)=>({logo:validBrandLogo(v?.logo)?v.logo:validBrandLogo(fallback?.logo)?fallback.logo:DEFAULT_BRAND.logo,color:validBrandColor(v?.color)?v.color.toLowerCase():validBrandColor(fallback?.color)?fallback.color.toLowerCase():DEFAULT_BRAND.color});
export function brandLuminance(c){
 const hex=cleanBrand({color:c}).color;const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
export const brandBackdrop=c=>brandLuminance(c)<.13?'#e8eef5':'#151a22';
export function brandAccent(c){const hex=cleanBrand({color:c}).color;if(brandLuminance(hex)>=.24)return hex;let rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));let out=hex;while(brandLuminance(out)<.24){rgb=rgb.map(v=>Math.min(255,Math.ceil(v+(255-v)*.12)));out='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');}return out;}
