// Render only. These presets do not change equipment, collisions or game state.
const PERFIS = Object.freeze({
  baixa: Object.freeze({ visaoInterna:16, alcanceZona:4.3, raioFx:7, animPerto:24, animLonge:9, limitePerto:4.8 }),
  media: Object.freeze({ visaoInterna:24, alcanceZona:7.4, raioFx:10, animPerto:45, animLonge:15, limitePerto:6.2 }),
  alta: Object.freeze({ visaoInterna:31, alcanceZona:10.5, raioFx:13, animPerto:0, animLonge:24, limitePerto:7.4 }),
});

export function visualFarmacia(anim = {}) {
  const perfil = PERFIS[anim.qualidade] ?? PERFIS.media;
  const nivel = anim.efeitos ?? (anim.qualidade === 'baixa' ? 'baixo' : 'normal');
  return { perfil, nivel, fixo: anim.frameFixo != null };
}

export function detalheEquipamentoFarmacia(visual,d2,visivel=true) {
  const {perfil,nivel,fixo}=visual;
  const raioFx=perfil.raioFx+(nivel==='alto'?3:0);
  return {
    nivel,
    efeitos:visivel&&nivel!=='baixo'&&d2<=raioFx*raioFx,
    hz:fixo?0:d2<=perfil.limitePerto**2?perfil.animPerto:perfil.animLonge,
  };
}

