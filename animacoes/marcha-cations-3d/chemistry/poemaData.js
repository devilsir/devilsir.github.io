import { getFlameElementSpec, } from './marchaData.js';
export const POEM_REAGENT_SPECS = {
    H2O: {
        id: 'H2O',
        bottleShortLabel: 'H₂O dest.',
        groupHeader: 'EXAME INICIAL',
        accentHex: '#38BDF8',
        dropColorHex: '#E0F2FE',
        bottleMaterial: 'amber-glass',
    },
    HCl: {
        id: 'HCl',
        bottleShortLabel: 'HCl 6M',
        groupHeader: 'AGACEELE · I',
        accentHex: '#EAB308',
        dropColorHex: '#F8FAFC',
        bottleMaterial: 'amber-glass',
    },
    NH3: {
        id: 'NH3',
        bottleShortLabel: 'NH₃ 6M',
        groupHeader: 'AMÔNIA · I',
        accentHex: '#38BDF8',
        dropColorHex: '#BAE6FD',
        bottleMaterial: 'amber-glass',
    },
    H2S: {
        id: 'H2S',
        bottleShortLabel: 'H₂S (g)',
        groupHeader: 'AGADOISESSE · II',
        accentHex: '#FACC15',
        dropColorHex: '#FEF08A',
        bottleMaterial: 'amber-glass',
    },
    NH4HS: {
        id: 'NH4HS',
        bottleShortLabel: 'NH₄HS',
        groupHeader: 'SULFIDRATO · II-B',
        accentHex: '#F59E0B',
        dropColorHex: '#FDE68A',
        bottleMaterial: 'amber-glass',
    },
    NH4_2S: {
        id: 'NH4_2S',
        bottleShortLabel: '(NH₄)₂S',
        groupHeader: 'SULFURETO · III',
        accentHex: '#EAB308',
        dropColorHex: '#FEF08A',
        bottleMaterial: 'amber-glass',
    },
    NH4_2CO3: {
        id: 'NH4_2CO3',
        bottleShortLabel: '(NH₄)₂CO₃',
        groupHeader: 'CARBONATO · IV',
        accentHex: '#EAB308',
        dropColorHex: '#E0F2FE',
        bottleMaterial: 'amber-hdpe',
    },
    Na2SO4: {
        id: 'Na2SO4',
        bottleShortLabel: 'Na₂SO₄',
        groupHeader: 'SULFATO · IV',
        accentHex: '#06B6D4',
        dropColorHex: '#CFFAFE',
        bottleMaterial: 'amber-hdpe',
    },
    H2PtCl6: {
        id: 'H2PtCl6',
        bottleShortLabel: 'H₂PtCl₆',
        groupHeader: 'CLORETO Pt · V',
        accentHex: '#F59E0B',
        dropColorHex: '#FBBF24',
        bottleMaterial: 'amber-glass',
    },
    K2H2Sb2O7: {
        id: 'K2H2Sb2O7',
        bottleShortLabel: 'K₂H₂Sb₂O₇',
        groupHeader: 'PIROANTIM. · V',
        accentHex: '#94A3B8',
        dropColorHex: '#F1F5F9',
        bottleMaterial: 'amber-hdpe',
    },
};
export const POEM_META = {
    title: 'Poema da Marcha dos Cátions',
    author: 'Professor Pedro B. de Andrade',
    source: 'Revista Medicamenta, vol. III, nº 29, maio de 1924',
};
export const POEM_STANZAS = [
    {
        id: 'estrofe-1',
        stanzaNumber: 1,
        roman: 'I',
        shortNavLabel: 'I · Agaceele',
        title: 'Estrofe I — O Exame do Sal e o Agaceele (HCl)',
        subtitle: 'Teste de solubilidade do sal em água seguido pelas primeiras gotas de HCl',
        mappedStageId: 'grupo-1',
        tubeIndex: 0,
        durationSeconds: 20,
        reagentHint: 'H₂O + HCl 6M ("agaceele")',
        cues: [
            {
                id: 'e1-c1',
                startProgress: 0.0,
                endProgress: 0.48,
                verses: [
                    'Sendo-vos dado um sal a examinar',
                    'Primeiro indagar',
                    'Se o sal em questão',
                    'É solúvel ou não.',
                ],
                narrationText: 'Sendo-vos dado um sal a examinar, primeiro indagar se o sal em questão é solúvel ou não.',
                chemicalNote: 'Etapa inicial: adiciona-se a amostra do sal com espátula em água destilada para verificar a dissolução completa antes do reagente de grupo.',
                chemicalEquation: 'Sal(s) + H₂O(l) → Cátions(aq) + Ânions(aq)',
                cameraPreset: 'macro',
                reagentBottleId: 'H2O',
                specialAction: 'salt-dissolve',
                tubeProgressStart: 0.0,
                tubeProgressEnd: 0.06,
                solutionTintHex: '#E0F2FE',
                solutionClarifiedOverride: 0.14,
                parkPipette: true,
            },
            {
                id: 'e1-c2',
                startProgress: 0.48,
                endProgress: 1.0,
                verses: [
                    'Se for solúvel',
                    'Lançai sobre ele',
                    'Algumas gotas',
                    'De agaceele.',
                ],
                narrationText: 'Se for solúvel, lançai sobre ele algumas gotas de agaceele.',
                chemicalNote: '“Agaceele” é a pronúncia poética de HCl (ácido clorídrico 6M), reagente seletivo do Grupo I.',
                chemicalEquation: 'HCl(aq) → H⁺(aq) + Cl⁻(aq)',
                cameraPreset: 'dropper',
                reagentBottleId: 'HCl',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.04,
                tubeProgressEnd: 0.62,
                precipitatePrimaryHex: '#F8FAFC',
                precipitateSecondaryHex: '#E2E8F0',
            },
        ],
    },
    {
        id: 'estrofe-2',
        stanzaNumber: 2,
        roman: 'II',
        shortNavLabel: 'II · Cloretos',
        title: 'Estrofe II — Cloretos de Chumbo, Prata e Mercúrio',
        subtitle: 'Precipitado branco e ação seletiva da amônia (NH₃ 6M)',
        mappedStageId: 'grupo-1',
        tubeIndex: 0,
        durationSeconds: 26,
        reagentHint: 'HCl + Amônia (NH₃ 6M)',
        cues: [
            {
                id: 'e2-c1',
                startProgress: 0.0,
                endProgress: 0.30,
                verses: [
                    'Se branco se formar precipitado',
                    'Chumbo, ou prata, ou mercúrio está filado.',
                ],
                narrationText: 'Se branco se formar precipitado, chumbo, ou prata, ou mercúrio está filado.',
                chemicalNote: 'Os cloretos PbCl₂, AgCl e Hg₂Cl₂ formam um denso precipitado branco coalhado no fundo do tubo.',
                chemicalEquation: 'Pb²⁺ / Ag⁺ / Hg₂²⁺ + Cl⁻ → PbCl₂↓ · AgCl↓ · Hg₂Cl₂↓ (Branco)',
                cameraPreset: 'macro',
                reagentBottleId: 'HCl',
                specialAction: 'clear-observe',
                tubeProgressStart: 0.62,
                tubeProgressEnd: 0.92,
                precipitatePrimaryHex: '#F8FAFC',
                precipitateSecondaryHex: '#E2E8F0',
                parkPipette: true,
            },
            {
                id: 'e2-c2',
                startProgress: 0.30,
                endProgress: 0.65,
                verses: [
                    'E, enquanto que o de chumbo não se move',
                    'O de prata na amônia se dissolve;',
                ],
                narrationText: 'E, enquanto que o de chumbo não se move, o de prata na amônia se dissolve;',
                chemicalNote: 'Goteja-se NH₃ 6M: o AgCl redissolve formando o complexo incolor [Ag(NH₃)₂]⁺, reduzindo o leito sólido enquanto o PbCl₂ permanece imóvel.',
                chemicalEquation: 'AgCl(s) + 2NH₃(aq) → [Ag(NH₃)₂]⁺(aq) + Cl⁻(aq)',
                cameraPreset: 'dropper',
                reagentBottleId: 'NH3',
                specialAction: 'redissolve-partial',
                tubeProgressStart: 0.90,
                tubeProgressEnd: 0.96,
                precipitatePrimaryHex: '#F1F5F9',
                precipitateSecondaryHex: '#CBD5E1',
                solutionTintHex: '#E0F2FE',
                solutionClarifiedOverride: 0.11,
            },
            {
                id: 'e2-c3',
                startProgress: 0.65,
                endProgress: 1.0,
                verses: [
                    'E o de mercúrio a amônia percebendo,',
                    'Vai-se no mesmo instante enegrecendo.',
                ],
                narrationText: 'E o de mercúrio, a amônia percebendo, vai-se no mesmo instante enegrecendo.',
                chemicalNote: 'Ao contato das gotas de NH₃ 6M, o Hg₂Cl₂ sofre desproporcionamento instantâneo gerando mercúrio metálico negro (Hg⁰) e HgNH₂Cl.',
                chemicalEquation: 'Hg₂Cl₂(s) + 2NH₃ → Hg(l)↓ (Preto) + HgNH₂Cl(s)↓ + NH₄⁺ + Cl⁻',
                cameraPreset: 'macro',
                reagentBottleId: 'NH3',
                specialAction: 'blacken-react',
                tubeProgressStart: 0.86,
                tubeProgressEnd: 0.96,
                precipitatePrimaryHex: '#0F172A',
                precipitateSecondaryHex: '#334155',
                solutionTintHex: '#1E293B',
            },
        ],
    },
    {
        id: 'estrofe-3',
        stanzaNumber: 3,
        roman: 'III',
        shortNavLabel: 'III · Agadoisesse',
        title: 'Estrofe III — A Corrente de Agadoisesse (H₂S)',
        subtitle: 'Borbulhamento gasoso de H₂S, sulfetos coloridos e redissolução no sulfidrato (NH₄HS)',
        mappedStageId: 'grupo-2',
        tubeIndex: 1,
        durationSeconds: 38,
        reagentHint: 'Gás H₂S + Sulfidrato (NH₄HS)',
        cues: [
            {
                id: 'e3-c1',
                startProgress: 0.0,
                endProgress: 0.25,
                verses: [
                    'Se feito o tratamento precedente',
                    'Nenhum precipitado ali se desse,',
                    'Faz-se no líquido passar uma corrente',
                    'De um gás denominado agadoisesse.',
                ],
                narrationText: 'Se feito o tratamento precedente nenhum precipitado ali se desse, faz-se no líquido passar uma corrente de um gás denominado agadoisesse.',
                chemicalNote: '“Agadoisesse” é o gás sulfídrico (H₂S): um tubo borbulhador de vidro injeta corrente contínua de gás na solução ácida (pH 0,5).',
                chemicalEquation: 'H₂S(g) ⇌ 2H⁺(aq) + S²⁻(aq)   (pH ≈ 0,5)',
                cameraPreset: 'macro',
                reagentBottleId: 'H2S',
                specialAction: 'gas-stream',
                tubeProgressStart: 0.36,
                tubeProgressEnd: 0.50,
                bubbleBoost: 1.0,
                parkPipette: true,
            },
            {
                id: 'e3-c2',
                startProgress: 0.25,
                endProgress: 0.50,
                verses: [
                    'Bismuto, ouro, platina e mais o cobre',
                    'Cada um por lia negra se descobre;',
                    'Também do chumbo e do mercúrio aqui figura',
                    'Como sói o piolho na costura.',
                ],
                narrationText: 'Bismuto, ouro, platina e mais o cobre, cada um por lia negra se descobre; também do chumbo e do mercúrio aqui figura, como sói o piolho na costura.',
                chemicalNote: '“Lia” significa precipitado/sedimento. Sob o borbulhamento de H₂S, Bi₂S₃, CuS, PbS e HgS precipitam em negro denso.',
                chemicalEquation: 'Cu²⁺ / Bi³⁺ / Hg²⁺ + H₂S → CuS↓ · Bi₂S₃↓ · HgS↓ (Negro)',
                cameraPreset: 'macro',
                reagentBottleId: 'H2S',
                specialAction: 'gas-stream',
                tubeProgressStart: 0.52,
                tubeProgressEnd: 0.74,
                precipitatePrimaryHex: '#090D16',
                precipitateSecondaryHex: '#1E293B',
                solutionTintHex: '#1E293B',
                bubbleBoost: 0.95,
                parkPipette: true,
            },
            {
                id: 'e3-c3',
                startProgress: 0.50,
                endProgress: 0.75,
                verses: [
                    'Antimônio dá lia alaranjada,',
                    'Estanoso, amarelo-acastanhado;',
                    'E é de cor amarela mui garrida',
                    'Do cádmio, estânico e raticida.',
                ],
                narrationText: 'Antimônio dá lia alaranjada, estanoso amarelo-acastanhado; e é de cor amarela mui garrida do cádmio, estânico e raticida.',
                chemicalNote: '“Raticida / mata-rato” é o arsênio (As₂S₃ amarelo); Sb₂S₃ é alaranjado vivo, SnS castanho-amarelado e CdS amarelo-ouro.',
                chemicalEquation: 'Sb₂S₃↓ (Laranja) · SnS↓ (Castanho) · CdS↓ / SnS₂↓ / As₂S₃↓ (Amarelo)',
                cameraPreset: 'macro',
                reagentBottleId: 'H2S',
                specialAction: 'gas-stream',
                tubeProgressStart: 0.62,
                tubeProgressEnd: 0.84,
                precipitatePrimaryHex: '#F97316',
                precipitateSecondaryHex: '#FACC15',
                solutionTintHex: '#B45309',
                bubbleBoost: 0.72,
                parkPipette: true,
            },
            {
                id: 'e3-c4',
                startProgress: 0.75,
                endProgress: 1.0,
                verses: [
                    'Do estanho, platina e ouro',
                    'Antimônio e mata-rato',
                    'A lia é muito volúvel',
                    'Da amônia no sulfidrato.',
                ],
                narrationText: 'Do estanho, platina e ouro, antimônio e mata-rato, a lia é muito volúvel da amônia no sulfidrato.',
                chemicalNote: 'Ao gotejar sulfidrato de amônia (NH₄HS), os sulfetos do Subgrupo II-B (As, Sb, Sn, Au, Pt) redissolvem completamente formando tiossais solúveis.',
                chemicalEquation: 'Sb₂S₃(s) + 3S²⁻(aq) → 2SbS₃³⁻(aq) (Subgrupo II-B Redissolvido)',
                cameraPreset: 'dropper',
                reagentBottleId: 'NH4HS',
                specialAction: 'redissolve-full',
                tubeProgressStart: 0.84,
                tubeProgressEnd: 0.98,
                precipitatePrimaryHex: '#FACC15',
                precipitateSecondaryHex: '#F59E0B',
                solutionTintHex: '#FDE68A',
                solutionClarifiedOverride: 0.18,
            },
        ],
    },
    {
        id: 'estrofe-4',
        stanzaNumber: 4,
        roman: 'IV',
        shortNavLabel: 'IV · Sulfureto',
        title: 'Estrofe IV — Sulfureto de Amônia (Grupo III)',
        subtitle: 'Precipitação de Fe, Ni, Co (negro), Al/Zn (branco), Cr (verde pomo) e Mn (róseo)',
        mappedStageId: 'grupo-3',
        tubeIndex: 2,
        durationSeconds: 38,
        reagentHint: '(NH₄)₂S (Sulfureto de Amônia)',
        cues: [
            {
                id: 'e4-c1',
                startProgress: 0.0,
                endProgress: 0.24,
                verses: [
                    'Se nem agaceele ou agadoisesse',
                    'Vos der ainda algum precipitado,',
                    'Sulfureto de amônia adicionai',
                    'Ao licor que tereis neutralizado.',
                ],
                narrationText: 'Se nem agaceele ou agadoisesse vos der ainda algum precipitado, sulfureto de amônia adicionai ao licor que tereis neutralizado.',
                chemicalNote: 'Em licor neutralizado/amoniacal, o sulfureto de amônia (NH₄)₂S fornece alta concentração de S²⁻ e OH⁻, precipitando o Grupo III.',
                chemicalEquation: '(NH₄)₂S(aq) + NH₄OH(aq) → 2NH₄⁺ + S²⁻ + OH⁻   (pH ≈ 9)',
                cameraPreset: 'dropper',
                reagentBottleId: 'NH4_2S',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.04,
                tubeProgressEnd: 0.50,
            },
            {
                id: 'e4-c2',
                startProgress: 0.24,
                endProgress: 0.46,
                verses: [
                    'Cromo, alumínio, ferro e mais o zinco,',
                    'O níquel, o cobalto e o manganês,',
                    'Desta fora, tratados com certeza,',
                    'Serão precipitados desta vez.',
                ],
                narrationText: 'Cromo, alumínio, ferro e mais o zinco, o níquel, o cobalto e o manganês, desta fora, tratados com certeza, serão precipitados desta vez.',
                chemicalNote: 'Os 7 cátions do Grupo III precipitam simultaneamente como sulfetos insolúveis ou hidróxidos gelatinosos.',
                chemicalEquation: 'Fe³⁺, Cr³⁺, Al³⁺, Ni²⁺, Co²⁺, Zn²⁺, Mn²⁺ → Precipitados do Grupo III',
                cameraPreset: 'macro',
                reagentBottleId: 'NH4_2S',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.50,
                tubeProgressEnd: 0.68,
                precipitatePrimaryHex: '#7F1D1D',
                precipitateSecondaryHex: '#B91C1C',
                solutionTintHex: '#991B1B',
            },
            {
                id: 'e4-c3',
                startProgress: 0.46,
                endProgress: 0.68,
                verses: [
                    'Ferro, níquel e cobalto',
                    'Precipitam em negro franco;',
                    'Do alumínio ou zinco,',
                    'O precipitado é branco.',
                ],
                narrationText: 'Ferro, níquel e cobalto precipitam em negro franco; do alumínio ou zinco, o precipitado é branco.',
                chemicalNote: 'FeS, NiS e CoS apresentam cor negra franca; já Al(OH)₃ gelatinoso e ZnS formam precipitados brancos.',
                chemicalEquation: 'FeS · NiS · CoS↓ (Negro)   |   Al(OH)₃ · ZnS↓ (Branco)',
                cameraPreset: 'macro',
                reagentBottleId: 'NH4_2S',
                specialAction: 'clear-observe',
                tubeProgressStart: 0.68,
                tubeProgressEnd: 0.84,
                precipitatePrimaryHex: '#111827',
                precipitateSecondaryHex: '#F8FAFC',
                solutionTintHex: '#334155',
                parkPipette: true,
            },
            {
                id: 'e4-c4',
                startProgress: 0.68,
                endProgress: 0.84,
                verses: [
                    'É da cor verde pomo',
                    'O do cromo;',
                ],
                narrationText: 'É da cor verde pomo o do cromo;',
                chemicalNote: '“Verde pomo” (verde-maçã) identifica o hidróxido gelatinoso de cromo Cr(OH)₃ precipitado em meio neutro/alcalino.',
                chemicalEquation: 'Cr³⁺(aq) + 3OH⁻(aq) → Cr(OH)₃(s)↓ (Verde-Pomo / Maçã)',
                cameraPreset: 'precipitate',
                reagentBottleId: 'NH4_2S',
                specialAction: 'clear-observe',
                tubeProgressStart: 0.78,
                tubeProgressEnd: 0.94,
                precipitatePrimaryHex: '#16A34A',
                precipitateSecondaryHex: '#4ADE80',
                solutionTintHex: '#86EFAC',
                solutionClarifiedOverride: 0.16,
                parkPipette: true,
            },
            {
                id: 'e4-c5',
                startProgress: 0.84,
                endProgress: 1.0,
                verses: [
                    'Porém, o do manganês',
                    'É da cor rósea da tez.',
                ],
                narrationText: 'Porém, o do manganês é da cor rósea da tez.',
                chemicalNote: '“Rósea da tez” (rosa-salmão/carne) é a assinatura clássica do sulfeto de manganês MnS formado com (NH₄)₂S.',
                chemicalEquation: 'Mn²⁺(aq) + S²⁻(aq) → MnS(s)↓ (Róseo-Carne)',
                cameraPreset: 'precipitate',
                reagentBottleId: 'NH4_2S',
                specialAction: 'clear-observe',
                tubeProgressStart: 0.82,
                tubeProgressEnd: 0.98,
                precipitatePrimaryHex: '#F472B6',
                precipitateSecondaryHex: '#FBCFE8',
                solutionTintHex: '#FBCFE8',
                solutionClarifiedOverride: 0.15,
                parkPipette: true,
            },
        ],
    },
    {
        id: 'estrofe-5',
        stanzaNumber: 5,
        roman: 'V',
        shortNavLabel: 'V · Carbonatos',
        title: 'Estrofe V — Alcalino-Terrosos e Suas Chamas (Grupo IV)',
        subtitle: 'Carbonatos ((NH₄)₂CO₃), sulfatos solúveis (Na₂SO₄) e chamas de Ba²⁺, Sr²⁺ e Ca²⁺',
        mappedStageId: 'grupo-4',
        tubeIndex: 3,
        durationSeconds: 40,
        reagentHint: '(NH₄)₂CO₃ + Na₂SO₄ + Chama',
        cues: [
            {
                id: 'e5-c1',
                startProgress: 0.0,
                endProgress: 0.30,
                verses: [
                    'Estrôncio, bário, cálcio e magnésio',
                    'Ficam mudos e quietos.',
                    'Porém, com os carbonatos alcalinos,',
                    'Ou sulfatos solúveis destas bases',
                    'Não querem ter brinquedos.',
                ],
                narrationText: 'Estrôncio, bário, cálcio e magnésio ficam mudos e quietos. Porém, com os carbonatos alcalinos, ou sulfatos solúveis destas bases, não querem ter brinquedos.',
                chemicalNote: 'No Grupo IV, carbonato de amônio (NH₄)₂CO₃ precipita BaCO₃, SrCO₃ e CaCO₃ em cristais brancos com leve efervescência de CO₂.',
                chemicalEquation: 'Ba²⁺ / Sr²⁺ / Ca²⁺ + CO₃²⁻ → BaCO₃↓ · SrCO₃↓ · CaCO₃↓',
                cameraPreset: 'dropper',
                reagentBottleId: 'NH4_2CO3',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.04,
                tubeProgressEnd: 0.68,
                precipitatePrimaryHex: '#F8FAFC',
                precipitateSecondaryHex: '#CBD5E1',
            },
            {
                id: 'e5-c2',
                startProgress: 0.30,
                endProgress: 0.50,
                verses: [
                    'Só o magnésio por anomalia,',
                    'Com os sulfatos, fica em harmonia,',
                ],
                narrationText: 'Só o magnésio, por anomalia, com os sulfatos fica em harmonia.',
                chemicalNote: 'Ao gotejar sulfato solúvel (Na₂SO₄), BaSO₄ e SrSO₄ precipitam densos enquanto o MgSO₄ permanece totalmente solúvel no sobrenadante cristalino.',
                chemicalEquation: 'MgSO₄(aq) solúvel   |   BaSO₄↓ e SrSO₄↓ insolúveis',
                cameraPreset: 'dropper',
                reagentBottleId: 'Na2SO4',
                specialAction: 'redissolve-partial',
                tubeProgressStart: 0.72,
                tubeProgressEnd: 0.98,
                precipitatePrimaryHex: '#F8FAFC',
                precipitateSecondaryHex: '#E2E8F0',
                solutionTintHex: '#ECFEFF',
                solutionClarifiedOverride: 0.12,
            },
            {
                id: 'e5-c3',
                startProgress: 0.50,
                endProgress: 0.67,
                verses: ['Na chama, a cor do bário esverdeada,'],
                narrationText: 'Na chama, a cor do bário esverdeada,',
                chemicalNote: 'Espectroscopia de chama do Bário (Ba²⁺): emissão verde-maçã característica em 524 nm.',
                chemicalEquation: 'Ba²⁺ + Δ → Emissão Verde-Maçã (λ = 524 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'Na2SO4',
                specialAction: 'flame',
                tubeProgressStart: 1.0,
                tubeProgressEnd: 1.0,
                flameTarget: 'Ba',
                parkPipette: true,
            },
            {
                id: 'e5-c4',
                startProgress: 0.67,
                endProgress: 0.84,
                verses: ['Da do estrôncio, que é muito encarnada.'],
                narrationText: 'Da do estrôncio, que é muito encarnada.',
                chemicalNote: '“Encarnada” (vermelho-carmim intenso) identifica o Estrôncio (Sr²⁺) em 650 nm na chama oxidante.',
                chemicalEquation: 'Sr²⁺ + Δ → Emissão Vermelho-Carmim (λ = 650 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'Na2SO4',
                specialAction: 'flame',
                tubeProgressStart: 1.0,
                tubeProgressEnd: 1.0,
                flameTarget: 'Sr',
                parkPipette: true,
            },
            {
                id: 'e5-c5',
                startProgress: 0.84,
                endProgress: 1.0,
                verses: [
                    'O cálcio tem a chama alaranjada',
                    'E o sulfato é solúvel na água fria.',
                ],
                narrationText: 'O cálcio tem a chama alaranjada, e o sulfato é solúvel na água fria.',
                chemicalNote: 'Cálcio (Ca²⁺) colore a chama de laranja-tijolo (622 nm) e o CaSO₄ possui maior solubilidade em água fria que BaSO₄ e SrSO₄.',
                chemicalEquation: 'Ca²⁺ + Δ → Emissão Laranja-Tijolo (λ = 622 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'Na2SO4',
                specialAction: 'flame',
                tubeProgressStart: 1.0,
                tubeProgressEnd: 1.0,
                flameTarget: 'Ca',
                parkPipette: true,
            },
        ],
    },
    {
        id: 'estrofe-6',
        stanzaNumber: 6,
        roman: 'VI',
        shortNavLabel: 'VI · Solúveis',
        title: 'Estrofe VI — Cátions Solúveis, Platina, Piroantimoniato e Chamas',
        subtitle: 'Li⁺ carmim, H₂PtCl₆ amarelo, chama de K lilás com vidro de cobalto, NH₄⁺ azul, K₂H₂Sb₂O₇ branco e chama de Na amarelo-ouro',
        mappedStageId: 'grupo-5',
        tubeIndex: 4,
        durationSeconds: 50,
        reagentHint: 'H₂PtCl₆ + K₂H₂Sb₂O₇ + Chama',
        cues: [
            {
                id: 'e6-c1',
                startProgress: 0.0,
                endProgress: 0.13,
                verses: [
                    'Por nenhum dos reagentes precedentes,',
                    'Amônia, ou sódio ou potássio precipita.',
                ],
                narrationText: 'Por nenhum dos reagentes precedentes, amônia, ou sódio ou potássio precipita.',
                chemicalNote: 'O Grupo V reúne os cátions solúveis (NH₄⁺, Na⁺, K⁺, Li⁺) que atravessam intactos e límpidos os Grupos I a IV.',
                chemicalEquation: 'Na⁺(aq) · K⁺(aq) · NH₄⁺(aq) · Li⁺(aq) — Solução Límpida',
                cameraPreset: 'macro',
                reagentBottleId: 'H2PtCl6',
                specialAction: 'clear-observe',
                tubeProgressStart: 0.0,
                tubeProgressEnd: 0.08,
                solutionTintHex: '#E0E7FF',
                solutionClarifiedOverride: 0.13,
                parkPipette: true,
            },
            {
                id: 'e6-c2',
                startProgress: 0.13,
                endProgress: 0.27,
                verses: [
                    'E nem dos seus sais o lítio',
                    'Que dá chama tão bonita.',
                ],
                narrationText: 'E nem dos seus sais o lítio, que dá chama tão bonita.',
                chemicalNote: 'O Lítio (Li⁺) produz uma das emissões mais puras da química analítica: vermelho-intenso em 671 nm.',
                chemicalEquation: 'Li*(2p¹) → Li(2s¹) + hν (Vermelho-Intenso · 671 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'H2PtCl6',
                specialAction: 'flame',
                tubeProgressStart: 0.08,
                tubeProgressEnd: 0.08,
                flameTarget: 'Li',
                parkPipette: true,
            },
            {
                id: 'e6-c3',
                startProgress: 0.27,
                endProgress: 0.45,
                verses: [
                    'Porém, o cloreto de platina,',
                    'O potássio e a amônia elimina.',
                ],
                narrationText: 'Porém, o cloreto de platina, o potássio e a amônia elimina.',
                chemicalNote: 'O ácido hexacloroplatínico (H₂PtCl₆) amarelo-âmbar é gotejado no tubo e precipita cristais amarelo-ouro de K₂PtCl₆ e (NH₄)₂PtCl₆.',
                chemicalEquation: '2K⁺ / 2NH₄⁺ + [PtCl₆]²⁻ → K₂PtCl₆↓ · (NH₄)₂PtCl₆↓ (Amarelo-Ouro)',
                cameraPreset: 'macro',
                reagentBottleId: 'H2PtCl6',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.04,
                tubeProgressEnd: 0.94,
                precipitatePrimaryHex: '#FACC15',
                precipitateSecondaryHex: '#F59E0B',
                solutionTintHex: '#FEF08A',
                solutionClarifiedOverride: 0.18,
                bubbleBoost: 0.05,
            },
            {
                id: 'e6-c4',
                startProgress: 0.45,
                endProgress: 0.59,
                verses: ['O potássio na chama é cor lilás,'],
                narrationText: 'O potássio na chama é cor lilás,',
                chemicalNote: 'O vidro azul de cobalto atenua o amarelo do sódio (~589 nm), facilitando a observação da chama lilás. As linhas violetas (404,4 e 404,7 nm) são emitidas por átomos neutros de potássio, não por K⁺.',
                chemicalEquation: 'K*(5p¹) → K(4s¹) + hν (Violeta · 404,4 e 404,7 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'H2PtCl6',
                specialAction: 'flame',
                tubeProgressStart: 0.94,
                tubeProgressEnd: 0.94,
                precipitatePrimaryHex: '#FACC15',
                precipitateSecondaryHex: '#F59E0B',
                solutionTintHex: '#FEF08A',
                solutionClarifiedOverride: 0.18,
                flameTarget: 'K',
                useCobaltGlass: true,
                parkPipette: true,
            },
            {
                id: 'e6-c5',
                startProgress: 0.59,
                endProgress: 0.71,
                verses: ['O amônio na chama nada faz.'],
                narrationText: 'O amônio na chama nada faz.',
                chemicalNote: 'Os sais de amônio sublimam em tênue vapor branco (NH₃ + HCl) sem emitir cor visível — a chama do bico de Bunsen permanece azul limpa.',
                chemicalEquation: 'NH₄Cl(s) —(Δ)→ NH₃(g)↑ + HCl(g)↑ (Chama Azul Sem Emissão)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'K2H2Sb2O7',
                specialAction: 'flame',
                tubeProgressStart: 0.94,
                tubeProgressEnd: 0.94,
                precipitatePrimaryHex: '#FACC15',
                precipitateSecondaryHex: '#F59E0B',
                solutionTintHex: '#FEF08A',
                solutionClarifiedOverride: 0.18,
                flameTarget: 'blue-idle',
                useCobaltGlass: false,
                parkPipette: true,
            },
            {
                id: 'e6-c6',
                startProgress: 0.71,
                endProgress: 0.86,
                verses: [
                    'Com o piroantimoniato de potássio',
                    'O sódio não quer graça',
                ],
                narrationText: 'Com o piroantimoniato de potássio, o sódio não quer graça,',
                chemicalNote: 'Goteja-se piroantimoniato de potássio (K₂H₂Sb₂O₇) em meio neutro, precipitando o sódio como sólido branco cristalino Na₂H₂Sb₂O₇.',
                chemicalEquation: '2Na⁺(aq) + H₂Sb₂O₇²⁻(aq) → Na₂H₂Sb₂O₇(s)↓ (Branco Cristalino)',
                cameraPreset: 'macro',
                reagentBottleId: 'K2H2Sb2O7',
                specialAction: 'standard-drip',
                tubeProgressStart: 0.04,
                tubeProgressEnd: 0.94,
                precipitatePrimaryHex: '#F8FAFC',
                precipitateSecondaryHex: '#CBD5E1',
                solutionTintHex: '#F1F5F9',
                solutionClarifiedOverride: 0.14,
                bubbleBoost: 0.04,
            },
            {
                id: 'e6-c7',
                startProgress: 0.86,
                endProgress: 1.0,
                verses: [
                    'E mesmo cai na esparrela',
                    'Por ter a chama amarela.',
                ],
                narrationText: 'E mesmo cai na esparrela, por ter a chama amarela.',
                chemicalNote: 'O sódio da amostra é identificado pelo dubleto amarelo-ouro (589,0 e 589,6 nm), emitido por átomos neutros de Na na chama.',
                chemicalEquation: 'Na*(3p¹) → Na(3s¹) + hν (Amarelo-Ouro · 589 nm)',
                cameraPreset: 'bunsen',
                reagentBottleId: 'K2H2Sb2O7',
                specialAction: 'flame',
                tubeProgressStart: 0.94,
                tubeProgressEnd: 0.94,
                flameTarget: 'Na',
                useCobaltGlass: false,
                parkPipette: true,
            },
        ],
    },
];
export function getStanzaById(stanzaId) {
    return POEM_STANZAS.find((s) => s.id === stanzaId) ?? POEM_STANZAS[0];
}
export function getNextStanzaId(currentId) {
    const idx = POEM_STANZAS.findIndex((s) => s.id === currentId);
    if (idx < 0 || idx >= POEM_STANZAS.length - 1) {
        return POEM_STANZAS[0].id;
    }
    return POEM_STANZAS[idx + 1].id;
}
export function getPreviousStanzaId(currentId) {
    const idx = POEM_STANZAS.findIndex((s) => s.id === currentId);
    if (idx <= 0) {
        return POEM_STANZAS[POEM_STANZAS.length - 1].id;
    }
    return POEM_STANZAS[idx - 1].id;
}
export function getPoemCueIndexForProgress(stanza, rawProgress) {
    const p = Math.max(0, Math.min(1, rawProgress));
    for (let i = 0; i < stanza.cues.length; i++) {
        const cue = stanza.cues[i];
        if (p >= cue.startProgress && p < cue.endProgress) {
            return i;
        }
    }
    return stanza.cues.length - 1;
}
export function advancePoemProgressWithNarrationLock(stanza, currentProgress, deltaProgress, isNarratorSpeaking) {
    const cueIdx = getPoemCueIndexForProgress(stanza, currentProgress);
    const cue = stanza.cues[cueIdx];
    const proposed = currentProgress + deltaProgress;
    if (isNarratorSpeaking) {
        const holdCeiling = Math.max(cue.startProgress, cue.endProgress - 0.004);
        if (proposed >= holdCeiling) {
            return { nextProgress: holdCeiling, reachedStanzaEnd: false };
        }
        return { nextProgress: proposed, reachedStanzaEnd: false };
    }
    if (proposed >= 1.0) {
        return { nextProgress: 1.0, reachedStanzaEnd: true };
    }
    return { nextProgress: proposed, reachedStanzaEnd: false };
}
/**
 * Pure choreography solver translating every verse & progress of
 * Professor Pedro B. de Andrade's 1924 poem directly into 3D lab directives:
 * exact reagent bottles, spatula salt dissolution, NH3 redissolution/blackening,
 * H2S gas bubbler, NH4HS dissolution, Cr/Mn colors, H2PtCl6 & K2H2Sb2O7 precipitations,
 * sequential Bunsen flames, and Cobalt Glass filtering.
 */
export function getPoemSceneDirectives(stanzaId, rawProgress, manualCobaltOverride) {
    const stanza = getStanzaById(stanzaId);
    const progress = Math.max(0, Math.min(1, rawProgress));
    const cueIndex = getPoemCueIndexForProgress(stanza, progress);
    const cue = stanza.cues[cueIndex];
    const cueSpan = Math.max(0.001, cue.endProgress - cue.startProgress);
    const u = Math.max(0, Math.min(1, (progress - cue.startProgress) / cueSpan));
    const tubeProgress = cue.tubeProgressStart + (cue.tubeProgressEnd - cue.tubeProgressStart) * u;
    const flameTarget = cue.flameTarget ?? 'none';
    const isFlameCue = flameTarget !== 'none';
    const cobaltGlassInPlace = manualCobaltOverride !== null ? manualCobaltOverride : Boolean(cue.useCobaltGlass);
    const reagentSpec = POEM_REAGENT_SPECS[cue.reagentBottleId];
    const specialAction = cue.specialAction;
    // Compute special physical animation parameters
    let pipetteDoseProgress = null;
    let bedScaleMultiplier = 1.0;
    let gasBubblerDepth = 0;
    let saltDissolveProgress = 0;
    let blackenBlend = 0;
    let ammoniumVaporIntensity = 0;
    if (specialAction === 'salt-dissolve') {
        saltDissolveProgress = u;
        bedScaleMultiplier = 0;
    }
    else if (specialAction === 'redissolve-partial') {
        // Pipette aspirates NH3 or Na2SO4 (0..0.38) -> drips (0.38..0.72) -> retracts (0.72..1.0)
        pipetteDoseProgress = Math.min(0.84, u * 0.88);
        // Once first drop hits (~0.42 in u), soluble fraction (AgCl / MgSO4) dissolves away cleanly
        const dissolveT = u < 0.42 ? 0 : Math.min(1, (u - 0.42) / 0.48);
        bedScaleMultiplier = 1.0 - dissolveT * 0.52;
    }
    else if (specialAction === 'blacken-react') {
        // Pipette aspirates NH3 -> drips -> instant white-to-jet-black wave across Hg2Cl2!
        pipetteDoseProgress = Math.min(0.84, u * 0.88);
        blackenBlend = u < 0.40 ? 0 : Math.min(1, (u - 0.40) / 0.24);
    }
    else if (specialAction === 'gas-stream') {
        // Lower borosilicate H2S gas delivery tube into Tube 2 during e3-c1, hold submerged through e3-c2/e3-c3
        if (cue.id === 'e3-c1') {
            gasBubblerDepth = Math.min(1, u / 0.28);
        }
        else if (cue.id === 'e3-c3') {
            gasBubblerDepth = u > 0.84 ? Math.max(0, 1 - (u - 0.84) / 0.16) : 1.0;
        }
        else {
            gasBubblerDepth = 1.0;
        }
    }
    else if (specialAction === 'redissolve-full') {
        // Pipette aspirates NH4HS -> drips -> Subgroup II-B yellow/orange bed dissolves nearly completely!
        pipetteDoseProgress = Math.min(0.84, u * 0.88);
        const dissolveT = u < 0.40 ? 0 : Math.min(1, (u - 0.40) / 0.52);
        bedScaleMultiplier = Math.max(0.06, 1.0 - dissolveT * 0.94);
    }
    else if (specialAction === 'clear-observe' && tubeProgress < 0.2) {
        bedScaleMultiplier = 0;
    }
    let flameChoreo = {
        phase: 'idle',
        phaseT: 0,
        saltOnLoop: 0,
        emissionIntensity: 0,
        sampleElement: 'Na',
        visibleElementId: 'none',
        elementName: '',
        symbol: '',
        wavelength: '',
        colorHex: '#38BDF8',
        baseColorHex: '#2563EB',
        filteredByCobalt: false,
        labelAlpha: 0,
    };
    if (flameTarget === 'blue-idle') {
        // "O amônio na chama nada faz" — loop enters blue flame, white volatile NH3+HCl smoke rises, flame stays pure blue!
        let phase = 'burn';
        let phaseT = u;
        if (u < 0.18) {
            phase = 'dip';
            phaseT = u / 0.18;
        }
        else if (u < 0.30) {
            phase = 'lift';
            phaseT = (u - 0.18) / 0.12;
        }
        else if (u > 0.86) {
            phase = 'retract';
            phaseT = (u - 0.86) / 0.14;
        }
        else {
            phase = 'burn';
            phaseT = (u - 0.30) / 0.56;
        }
        const burnActive = phase === 'burn';
        ammoniumVaporIntensity = burnActive ? Math.sin(phaseT * Math.PI) : 0;
        flameChoreo = {
            ...flameChoreo,
            phase,
            phaseT,
            saltOnLoop: phase === 'dip'
                ? phaseT
                : phase === 'lift'
                    ? 1.0
                    : burnActive
                        ? Math.max(0, 1.0 - phaseT)
                        : 0,
            emissionIntensity: 0,
            elementName: burnActive ? 'AMÔNIO' : '',
            symbol: burnActive ? 'NH₄⁺' : '',
            wavelength: burnActive ? 'Sem emissão · Chama Azul' : '',
            colorHex: '#60A5FA',
            baseColorHex: '#2563EB',
            labelAlpha: burnActive ? Math.min(1, Math.sin(phaseT * Math.PI) * 1.35) : 0,
        };
    }
    else if (flameTarget !== 'none') {
        let phase = 'retract';
        let phaseT = 0;
        let saltOnLoop = 0;
        let emissionIntensity = 0;
        if (u < 0.16) {
            phase = 'dip';
            phaseT = u / 0.16;
            saltOnLoop = phaseT < 0.42 ? 0 : (phaseT - 0.42) / 0.58;
            emissionIntensity = 0;
        }
        else if (u < 0.28) {
            phase = 'lift';
            phaseT = (u - 0.16) / 0.12;
            saltOnLoop = 1.0;
            emissionIntensity = phaseT > 0.72 ? ((phaseT - 0.72) / 0.28) * 0.4 : 0;
        }
        else if (u < 0.84) {
            phase = 'burn';
            phaseT = (u - 0.28) / 0.56;
            saltOnLoop = Math.max(0, 1.0 - Math.pow(phaseT, 1.12));
            const flareIn = Math.min(1, phaseT / 0.14);
            const tailFade = phaseT > 0.82 ? Math.max(0, 1 - (phaseT - 0.82) / 0.18) : 1.0;
            emissionIntensity = flareIn * tailFade;
        }
        else if (u < 0.93) {
            phase = 'extinguish';
            phaseT = (u - 0.84) / 0.09;
            saltOnLoop = 0;
            emissionIntensity = 0;
        }
        else {
            phase = 'retract';
            phaseT = (u - 0.93) / 0.07;
            saltOnLoop = 0;
            emissionIntensity = 0;
        }
        const filteredByCobalt = cobaltGlassInPlace && emissionIntensity > 0.04 && (flameTarget === 'Na' || flameTarget === 'K');
        const effectiveEl = filteredByCobalt ? 'K' : flameTarget;
        const spec = getFlameElementSpec(effectiveEl);
        if (emissionIntensity > 0.04) {
            flameChoreo = {
                phase,
                phaseT,
                saltOnLoop,
                emissionIntensity,
                sampleElement: flameTarget,
                visibleElementId: spec.id,
                elementName: spec.elementName,
                symbol: spec.symbol,
                wavelength: filteredByCobalt ? `${spec.wavelength} · Filtro Cobalto` : spec.wavelength,
                colorHex: spec.colorHex,
                baseColorHex: spec.baseColorHex,
                filteredByCobalt,
                labelAlpha: Math.min(1, emissionIntensity * 1.15),
            };
        }
        else {
            flameChoreo = {
                ...flameChoreo,
                phase,
                phaseT,
                saltOnLoop,
                sampleElement: flameTarget,
            };
        }
    }
    return {
        stanza,
        cue,
        cueIndex,
        cueLocalProgress: u,
        mappedStageId: stanza.mappedStageId,
        activeBottleId: cue.reagentBottleId,
        activeDropColorHex: reagentSpec.dropColorHex,
        specialAction,
        tubeProgress,
        pipetteDoseProgress,
        bedScaleMultiplier,
        gasBubblerDepth,
        saltDissolveProgress,
        blackenBlend,
        ammoniumVaporIntensity,
        parkPipette: (Boolean(cue.parkPipette) || isFlameCue) && pipetteDoseProgress === null,
        cameraPreset: cue.cameraPreset,
        precipitatePrimaryHex: cue.precipitatePrimaryHex ?? null,
        precipitateSecondaryHex: cue.precipitateSecondaryHex ?? null,
        solutionTintHex: cue.solutionTintHex ?? null,
        solutionClarifiedOverride: cue.solutionClarifiedOverride ?? null,
        bubbleBoost: cue.bubbleBoost ?? null,
        flameChoreo,
        cobaltGlassInPlace,
        isFlameCue,
    };
}
