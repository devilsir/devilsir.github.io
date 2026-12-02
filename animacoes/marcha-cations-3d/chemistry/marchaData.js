export const PLAYBACK_SPEED_OPTIONS = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
export const FLAME_TEST_ELEMENTS = [
    {
        id: 'Na',
        elementName: 'SÓDIO',
        symbol: 'Na⁺',
        wavelength: '589 nm',
        colorHex: '#FBBF24',
        baseColorHex: '#F59E0B',
        colorNamePt: 'Amarelo-Ouro',
        groupHint: 'Grupo V',
    },
    {
        id: 'K',
        elementName: 'POTÁSSIO',
        symbol: 'K⁺',
        wavelength: '404,4 / 404,7 nm',
        colorHex: '#C084FC',
        baseColorHex: '#7C3AED',
        colorNamePt: 'Violeta-Lilás',
        groupHint: 'Grupo V · Cobalto',
    },
    {
        id: 'Ca',
        elementName: 'CÁLCIO',
        symbol: 'Ca²⁺',
        wavelength: '622 nm',
        colorHex: '#FB923C',
        baseColorHex: '#EA580C',
        colorNamePt: 'Laranja-Tijolo',
        groupHint: 'Grupo IV',
    },
    {
        id: 'Ba',
        elementName: 'BÁRIO',
        symbol: 'Ba²⁺',
        wavelength: '524 nm',
        colorHex: '#A3E635',
        baseColorHex: '#65A30D',
        colorNamePt: 'Verde-Maçã',
        groupHint: 'Grupo IV',
    },
    {
        id: 'Sr',
        elementName: 'ESTRÔNCIO',
        symbol: 'Sr²⁺',
        wavelength: '650 nm',
        colorHex: '#FB7185',
        baseColorHex: '#E11D48',
        colorNamePt: 'Vermelho-Carmim',
        groupHint: 'Grupo IV',
    },
    {
        id: 'Cu',
        elementName: 'COBRE',
        symbol: 'Cu²⁺',
        wavelength: '515 nm',
        colorHex: '#2DD4BF',
        baseColorHex: '#059669',
        colorNamePt: 'Verde-Esmeralda',
        groupHint: 'Grupo II',
    },
    {
        id: 'Li',
        elementName: 'LÍTIO',
        symbol: 'Li⁺',
        wavelength: '671 nm',
        colorHex: '#F87171',
        baseColorHex: '#DC2626',
        colorNamePt: 'Vermelho-Intenso',
        groupHint: 'Grupo V',
    },
];
export function getFlameElementSpec(id) {
    return FLAME_TEST_ELEMENTS.find((el) => el.id === id) ?? FLAME_TEST_ELEMENTS[0];
}
export const CATION_MARCH_STAGES = [
    {
        id: 'grupo-1',
        groupNumber: 1,
        shortLabel: 'Grupo I (Cloretos)',
        title: 'Grupo I — Cátions Precipitados como Cloretos',
        subtitle: 'Separação seletiva de Ag⁺, Pb²⁺ e Hg₂²⁺ com Ácido Clorídrico 6M',
        tubeIndex: 0,
        groupReagentFormula: 'HCl 6 mol/L',
        bottleShortLabel: 'HCl 6M',
        groupReagentName: 'Ácido Clorídrico Diluído',
        targetCations: ['Ag⁺', 'Pb²⁺', 'Hg₂²⁺'],
        precipitateFormula: 'AgCl(s)↓ + PbCl₂(s)↓ + Hg₂Cl₂(s)↓',
        precipitateName: 'Precipitado Branco Coalhado de Cloretos Insolúveis',
        precipitateColorHex: '#F8FAFC',
        precipitateSecondaryColorHex: '#E2E8F0',
        solutionInitialColorHex: '#BAE6FD',
        solutionMidReactionColorHex: '#E2E8F0',
        solutionClarifiedColorHex: '#E0F2FE',
        solutionClarifiedOpacity: 0.13,
        dropColorHex: '#E0F2FE',
        bottleLiquidColorHex: '#D97706',
        bottleAmberGlass: true,
        bottleMaterial: 'amber-glass',
        gasFormula: 'HCl(g)',
        gasName: 'Microbolhas de nucleação e vapores ácidos de HCl',
        gasColorHex: '#E2E8F0',
        bubbleIntensity: 0.38,
        precipitateDensity: 0.95,
        flameColorHex: null,
        flameLabel: null,
        pHInitial: 5.8,
        pHFinal: 1.2,
        temperatureCelsius: 25,
        kpsLabel: 'Kps(AgCl) = 1,8 × 10⁻¹⁰',
        durationSeconds: 28,
        defaultCameraPreset: 'cinema',
        ions: [
            { symbol: 'Ag⁺', name: 'Íon Prata', colorHex: '#F1F5F9', radius: 1.15, charge: '+1', role: 'cation' },
            { symbol: 'Pb²⁺', name: 'Íon Chumbo(II)', colorHex: '#94A3B8', radius: 1.25, charge: '+2', role: 'cation' },
            { symbol: 'Cl⁻', name: 'Íon Cloreto', colorHex: '#4ADE80', radius: 1.45, charge: '-1', role: 'reagent_anion' },
        ],
        cues: [
            {
                startProgress: 0.0,
                endProgress: 0.34,
                phaseTitle: '1. Aspiração de HCl 6M com Pipeta e Pera',
                narrationText: 'Iniciamos a marcha dos cátions. A pipeta com pera de sucção aspira ácido clorídrico diluído do frasco reagente para separação seletiva do Grupo 1.',
                molecularMechanism: 'Na solução aquosa inicial, os cátions Ag⁺, Pb²⁺ e Hg₂²⁺ permanecem livres e solvatados por moléculas de água.',
                chemicalEquation: 'Ag⁺(aq) + Pb²⁺(aq) + Hg₂²⁺(aq) + NO₃⁻(aq)'
            },
            {
                startProgress: 0.34,
                endProgress: 0.68,
                phaseTitle: '2. Gotejamento & Nucleação Instantânea de Cloretos',
                narrationText: 'Ao gotejarmos ácido clorídrico no tubo, os íons cloreto superam o produto de solubilidade e formam uma nuvem branca intensa de cloreto de prata, chumbo e mercúrio.',
                molecularMechanism: 'Colisões efetivas entre Ag⁺ e Cl⁻ rompem a camada de hidratação e nucleiam microcristais cúbicos insolúveis.',
                chemicalEquation: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓   |   Pb²⁺(aq) + 2Cl⁻(aq) → PbCl₂(s)↓'
            },
            {
                startProgress: 0.68,
                endProgress: 1.0,
                phaseTitle: '3. Sedimentação do Precipitado & Sobrenadante Translúcido',
                narrationText: 'Por ação da gravidade, o precipitado branco denso assenta-se no fundo do tubo, deixando o líquido sobrenadante cristalino e translúcido pronto para a próxima etapa.',
                molecularMechanism: 'Coagulação e sedimentação de Stokes compactam o sólido branco na base; os cátions dos Grupos 2 a 5 seguem no sobrenadante límpido.',
                chemicalEquation: 'Hg₂²⁺(aq) + 2Cl⁻(aq) → Hg₂Cl₂(s)↓ (Branco Coalhado)'
            }
        ]
    },
    {
        id: 'grupo-2',
        groupNumber: 2,
        shortLabel: 'Grupo II (Sulfetos Ácidos)',
        title: 'Grupo II — Sulfetos Insolúveis em Meio Ácido',
        subtitle: 'Precipitação de Cu²⁺ (preto) e Cd²⁺ (amarelo) com Tioacetamida / H₂S em pH 0,5',
        tubeIndex: 1,
        groupReagentFormula: 'H₂S / TAA (pH 0,5)',
        bottleShortLabel: 'H₂S/TAA',
        groupReagentName: 'Tioacetamida (Fonte de H₂S) em Meio Ácido',
        targetCations: ['Cu²⁺', 'Cd²⁺', 'Bi³⁺', 'Sn⁴⁺'],
        precipitateFormula: 'CuS(s)↓ (Preto) + CdS(s)↓ (Amarelo)',
        precipitateName: 'Precipitado Negro de CuS com Microcristais Amarelos de CdS',
        precipitateColorHex: '#0F172A',
        precipitateSecondaryColorHex: '#FACC15',
        solutionInitialColorHex: '#0284C7',
        solutionMidReactionColorHex: '#1E293B',
        solutionClarifiedColorHex: '#CBD5E1',
        solutionClarifiedOpacity: 0.14,
        dropColorHex: '#FDE047',
        bottleLiquidColorHex: '#CA8A04',
        bottleAmberGlass: true,
        bottleMaterial: 'amber-glass',
        gasFormula: 'H₂S(g)↑',
        gasName: 'Desprendimento intenso de bolhas de Gás Sulfídrico (H₂S)',
        gasColorHex: '#FEF08A',
        bubbleIntensity: 0.95,
        precipitateDensity: 0.94,
        flameColorHex: null,
        flameLabel: null,
        pHInitial: 1.2,
        pHFinal: 0.5,
        temperatureCelsius: 60,
        kpsLabel: 'Kps(CuS) = 6,3 × 10⁻³⁶',
        durationSeconds: 28,
        defaultCameraPreset: 'macro',
        ions: [
            { symbol: 'Cu²⁺', name: 'Íon Cobre(II)', colorHex: '#0EA5E9', radius: 1.05, charge: '+2', role: 'cation' },
            { symbol: 'Cd²⁺', name: 'Íon Cádmio(II)', colorHex: '#FACC15', radius: 1.2, charge: '+2', role: 'cation' },
            { symbol: 'S²⁻', name: 'Íon Sulfeto', colorHex: '#EAB308', radius: 1.6, charge: '-2', role: 'reagent_anion' },
            { symbol: 'H₂S', name: 'Gás Sulfídrico', colorHex: '#FEF08A', radius: 1.3, charge: '0', role: 'gas' },
        ],
        cues: [
            {
                startProgress: 0.0,
                endProgress: 0.34,
                phaseTitle: '1. Coleta de Tioacetamida & Controle do pH 0,5',
                narrationText: 'No Grupo 2, a solução azul celeste contém íons cobre dois e cádmio em meio fortemente ácido. A pipeta coleta tioacetamida do frasco âmbar para liberar gás sulfídrico.',
                molecularMechanism: 'O excesso de H⁺ desloca H₂S ⇌ 2H⁺ + S²⁻ para a esquerda, mantendo [S²⁻] ultrabaixa (~10⁻²² mol/L) pelo efeito do íon comum.',
                chemicalEquation: 'CH₃CSNH₂ + 2H₂O —(H⁺, Δ)→ H₂S(g)↑ + CH₃COO⁻ + NH₄⁺'
            },
            {
                startProgress: 0.34,
                endProgress: 0.68,
                phaseTitle: '2. Borbulhamento de H₂S & Precipitação de CuS e CdS',
                narrationText: 'Com a liberação de bolhas de gás sulfídrico, a solução escurece rapidamente formando sulfeto de cobre negro intenso e cristais amarelo-ouro de sulfeto de cádmio.',
                molecularMechanism: 'Mesmo em baixa concentração de S²⁻, o produto iônico supera o Kps ultrabaixo de CuS (10⁻³⁶) e CdS (10⁻²⁷).',
                chemicalEquation: 'Cu²⁺(aq) + H₂S(g) → CuS(s)↓ (Preto) + 2H⁺   |   Cd²⁺ + S²⁻ → CdS(s)↓ (Amarelo)'
            },
            {
                startProgress: 0.68,
                endProgress: 1.0,
                phaseTitle: '3. Assentamento dos Sulfetos & Clareamento do Meio',
                narrationText: 'À medida que o precipitado negro e amarelo se deposita no fundo, a cor azul do cobre desaparece da fase líquida, deixando o sobrenadante translúcido.',
                molecularMechanism: 'Depleção completa de Cu²⁺ aquoso; cátions do Grupo 3 como Fe³⁺ e Zn²⁺ permanecem dissolvidos no líquido clarificado.',
                chemicalEquation: 'Qps(CuS) ≫ Kps(CuS)   |   Qps(ZnS) < Kps(ZnS) em pH 0,5'
            }
        ]
    },
    {
        id: 'grupo-3',
        groupNumber: 3,
        shortLabel: 'Grupo III (Ferro/Sangue)',
        title: 'Grupo III — Complexo Vermelho-Sangue & Hidróxidos Metálicos',
        subtitle: 'Identificação vermelho-sangue de [Fe(SCN)]²⁺ e precipitação gelatinosa de Fe(OH)₃, Al(OH)₃ e NiS',
        tubeIndex: 2,
        groupReagentFormula: 'NH₄OH + KSCN',
        bottleShortLabel: 'NH₄OH/SCN',
        groupReagentName: 'Tampão Amoniacal & Tiocianato de Potássio',
        targetCations: ['Fe³⁺', 'Al³⁺', 'Cr³⁺', 'Ni²⁺', 'Zn²⁺'],
        precipitateFormula: '[Fe(SCN)]²⁺ (Sangue) + Fe(OH)₃(s)↓ + Cr(OH)₃(s)↓',
        precipitateName: 'Complexo Vermelho-Sangue e Precipitado Gelatinoso Ferrugem',
        precipitateColorHex: '#7F1D1D',
        precipitateSecondaryColorHex: '#B91C1C',
        solutionInitialColorHex: '#F59E0B',
        solutionMidReactionColorHex: '#991B1B',
        solutionClarifiedColorHex: '#DC2626',
        solutionClarifiedOpacity: 0.25,
        dropColorHex: '#EF4444',
        bottleLiquidColorHex: '#B45309',
        bottleAmberGlass: true,
        bottleMaterial: 'amber-glass',
        gasFormula: 'NH₃(g)↑',
        gasName: 'Vapores alcalinos de Amônia (NH₃)',
        gasColorHex: '#FCA5A5',
        bubbleIntensity: 0.58,
        precipitateDensity: 0.96,
        flameColorHex: null,
        flameLabel: null,
        pHInitial: 1.5,
        pHFinal: 9.2,
        temperatureCelsius: 45,
        kpsLabel: 'Kps(Fe(OH)₃) = 2,8 × 10⁻³⁹',
        durationSeconds: 28,
        defaultCameraPreset: 'macro',
        ions: [
            { symbol: 'Fe³⁺', name: 'Íon Ferro(III)', colorHex: '#EA580C', radius: 1.0, charge: '+3', role: 'cation' },
            { symbol: 'SCN⁻', name: 'Íon Tiocianato', colorHex: '#EF4444', radius: 1.35, charge: '-1', role: 'reagent_anion' },
            { symbol: 'OH⁻', name: 'Íon Hidróxido', colorHex: '#38BDF8', radius: 1.25, charge: '-1', role: 'reagent_anion' },
            { symbol: 'Cr³⁺', name: 'Íon Cromo(III)', colorHex: '#10B981', radius: 1.05, charge: '+3', role: 'cation' },
        ],
        cues: [
            {
                startProgress: 0.0,
                endProgress: 0.34,
                phaseTitle: '1. Aspiração de Tiocianato e Tampão Amoniacal',
                narrationText: 'No Grupo 3, temos uma solução âmbar-dourada rica em íons ferro três, alumínio e cromo. A pipeta coleta o reagente contendo tiocianato e tampão amoniacal.',
                molecularMechanism: 'O íon férrico hidratado [Fe(H₂O)₆]³⁺ exibe coloração amarelo-âmbar antes da coordenação com ligantes tiocianato e hidroxila.',
                chemicalEquation: 'NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)   (pH ≈ 9,2)'
            },
            {
                startProgress: 0.34,
                endProgress: 0.68,
                phaseTitle: '2. Reação Vermelho-Sangue [Fe(SCN)]²⁺ & Floculação de Fe(OH)₃',
                narrationText: 'Ao contato das primeiras gotas, a solução explode na clássica cor vermelho-sangue intensa do complexo tiocianato de ferro, enquanto flocos gelatinosos castanho-ferrugem de hidróxido férrico se formam.',
                molecularMechanism: 'Transferência de carga ligante-metal no complexo [Fe(H₂O)₅(SCN)]²⁺ produz o vermelho-sangue; a alcalinização forma pontes de hidroxila em Fe(OH)₃.',
                chemicalEquation: 'Fe³⁺ + SCN⁻ ⇌ [Fe(SCN)]²⁺ (Vermelho-Sangue)  |  Fe³⁺ + 3OH⁻ → Fe(OH)₃(s)↓'
            },
            {
                startProgress: 0.68,
                endProgress: 1.0,
                phaseTitle: '3. Decantação do Hidróxido Férrico & Fase Rubi Translúcida',
                narrationText: 'Os flocos densos de hidróxido de ferro e cromo assentam no fundo do tubo, revelando uma fase líquida rubi-translúcida acima do precipitado gelatinoso.',
                molecularMechanism: 'A rede polimérica hidratada de Fe(OH)₃ decanta lentamente, separando os metais de transição do Grupo 4.',
                chemicalEquation: 'Fe(OH)₃(s)↓ (Ferrugem) + Al(OH)₃(s)↓ + Cr(OH)₃(s)↓'
            }
        ]
    },
    {
        id: 'grupo-4',
        groupNumber: 4,
        shortLabel: 'Grupo IV (Carbonatos)',
        title: 'Grupo IV — Carbonatos Alcalino-Terrosos & Efervescência',
        subtitle: 'Precipitação cristalina de Ba²⁺, Sr²⁺ e Ca²⁺ com (NH₄)₂CO₃ e liberação de CO₂',
        tubeIndex: 3,
        groupReagentFormula: '(NH₄)₂CO₃ 2M',
        bottleShortLabel: '(NH₄)₂CO₃',
        groupReagentName: 'Carbonato de Amônio em Meio Alcalino',
        targetCations: ['Ba²⁺', 'Sr²⁺', 'Ca²⁺'],
        precipitateFormula: 'BaCO₃(s)↓ + SrCO₃(s)↓ + CaCO₃(s)↓',
        precipitateName: 'Precipitado Branco Cristalino de Carbonatos Alcalino-Terrosos',
        precipitateColorHex: '#F8FAFC',
        precipitateSecondaryColorHex: '#CBD5E1',
        solutionInitialColorHex: '#E0F2FE',
        solutionMidReactionColorHex: '#E2E8F0',
        solutionClarifiedColorHex: '#F0F9FF',
        solutionClarifiedOpacity: 0.12,
        dropColorHex: '#FFFFFF',
        bottleLiquidColorHex: '#B45309',
        bottleAmberGlass: true,
        bottleMaterial: 'amber-hdpe',
        gasFormula: 'CO₂(g)↑',
        gasName: 'Efervescência intensa de bolhas de CO₂',
        gasColorHex: '#FFFFFF',
        bubbleIntensity: 0.88,
        precipitateDensity: 0.88,
        flameColorHex: null,
        flameLabel: null,
        pHInitial: 8.5,
        pHFinal: 9.5,
        temperatureCelsius: 55,
        kpsLabel: 'Kps(BaCO₃) = 2,6 × 10⁻⁹',
        durationSeconds: 28,
        defaultCameraPreset: 'dropper',
        ions: [
            { symbol: 'Ba²⁺', name: 'Íon Bário', colorHex: '#86EFAC', radius: 1.4, charge: '+2', role: 'cation' },
            { symbol: 'Ca²⁺', name: 'Íon Cálcio', colorHex: '#FCA5A5', radius: 1.15, charge: '+2', role: 'cation' },
            { symbol: 'CO₃²⁻', name: 'Íon Carbonato', colorHex: '#E2E8F0', radius: 1.5, charge: '-2', role: 'reagent_anion' },
            { symbol: 'CO₂', name: 'Dióxido de Carbono', colorHex: '#FFFFFF', radius: 1.2, charge: '0', role: 'gas' },
        ],
        cues: [
            {
                startProgress: 0.0,
                endProgress: 0.34,
                phaseTitle: '1. Coleta de Carbonato de Amônio com a Pipeta',
                narrationText: 'No quarto grupo analítico, a pipeta aspira carbonato de amônio em meio tamponado para precipitar os metais alcalino-terrosos bário, estrôncio e cálcio.',
                molecularMechanism: 'A presença de NH₄Cl regula a concentração de CO₃²⁻ para precipitar Ba²⁺, Sr²⁺ e Ca²⁺ mantendo Mg²⁺ em solução.',
                chemicalEquation: '(NH₄)₂CO₃(aq) → 2NH₄⁺(aq) + CO₃²⁻(aq)'
            },
            {
                startProgress: 0.34,
                endProgress: 0.68,
                phaseTitle: '2. Cristalização de Carbonatos & Efervescência de CO₂',
                narrationText: 'As gotas promovem imediata turvação branca de carbonato de bário e cálcio acompanhada por efervescência viva de bolhas de dióxido de carbono.',
                molecularMechanism: 'Microcristais ortorrômbicos de BaCO₃ e CaCO₃ nucleiam rapidamente enquanto o equilíbrio ácido-base libera bolhas de CO₂(g).',
                chemicalEquation: 'Ba²⁺(aq) + CO₃²⁻(aq) → BaCO₃(s)↓   |   Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)↓'
            },
            {
                startProgress: 0.68,
                endProgress: 1.0,
                phaseTitle: '3. Sedimentação Cristalina & Líquido Translúcido',
                narrationText: 'Os microcristais brancos decantam formando uma camada compacta no fundo do tubo, revelando acima uma solução completamente translúcida contendo o Grupo 5.',
                molecularMechanism: 'O sobrenadante límpido agora contém exclusivamente os cátions altamente solúveis Mg²⁺, Na⁺, K⁺ e NH₄⁺.',
                chemicalEquation: 'BaCO₃(s) + 2H⁺ → Ba²⁺ + CO₂(g)↑ + H₂O (Confirmação)'
            }
        ]
    },
    {
        id: 'grupo-5',
        groupNumber: 5,
        shortLabel: 'Grupo V (Solúveis & Chama)',
        title: 'Grupo V — Fosfato de Magnésio & Espectro de Chama',
        subtitle: 'Precipitação de MgNH₄PO₄, liberação de NH₃, emissão de Na (~589 nm) e de K (~404 nm) com vidro de cobalto',
        tubeIndex: 4,
        groupReagentFormula: 'Na₂HPO₄ + Chama',
        bottleShortLabel: 'Na₂HPO₄',
        groupReagentName: 'Hidrogenofosfato de Sódio & Chama de Bunsen',
        targetCations: ['Mg²⁺', 'Na⁺', 'K⁺', 'NH₄⁺'],
        precipitateFormula: 'MgNH₄PO₄·6H₂O(s)↓',
        precipitateName: 'Cristais Brancos de Fosfato Amoniacal + Chama Amarelo-Ouro / Violeta',
        precipitateColorHex: '#E0E7FF',
        precipitateSecondaryColorHex: '#C7D2FE',
        solutionInitialColorHex: '#C7D2FE',
        solutionMidReactionColorHex: '#A5B4FC',
        solutionClarifiedColorHex: '#E0E7FF',
        solutionClarifiedOpacity: 0.13,
        dropColorHex: '#E0E7FF',
        bottleLiquidColorHex: '#B45309',
        bottleAmberGlass: true,
        bottleMaterial: 'amber-hdpe',
        gasFormula: 'NH₃(g)↑',
        gasName: 'Desprendimento de Gás Amônia (NH₃)',
        gasColorHex: '#C7D2FE',
        bubbleIntensity: 0.65,
        precipitateDensity: 0.72,
        flameColorHex: '#F59E0B',
        flameLabel: 'Na⁺ · K⁺ · Ca²⁺ · Ba²⁺ · Sr²⁺ · Cu²⁺ · Li⁺',
        pHInitial: 9.0,
        pHFinal: 10.2,
        temperatureCelsius: 850,
        kpsLabel: 'Kps(MgNH₄PO₄) = 2,5 × 10⁻¹³',
        durationSeconds: 46,
        defaultCameraPreset: 'cinema',
        ions: [
            { symbol: 'Mg²⁺', name: 'Íon Magnésio', colorHex: '#A5B4FC', radius: 0.85, charge: '+2', role: 'cation' },
            { symbol: 'Na⁺', name: 'Íon Sódio', colorHex: '#F59E0B', radius: 1.1, charge: '+1', role: 'cation' },
            { symbol: 'K⁺', name: 'Íon Potássio', colorHex: '#C084FC', radius: 1.38, charge: '+1', role: 'cation' },
            { symbol: 'PO₄³⁻', name: 'Íon Fosfato', colorHex: '#38BDF8', radius: 1.55, charge: '-3', role: 'reagent_anion' },
        ],
        cues: [
            {
                startProgress: 0.0,
                endProgress: 0.24,
                phaseTitle: '1. Gotejamento de Na₂HPO₄ & Cristais de Fosfato de Magnésio',
                narrationText: 'No quinto grupo, primeiro concluímos a reação em tubo: a pipeta coleta hidrogenofosfato de sódio e goteja na solução para precipitar microcristais de fosfato amoniacal de magnésio.',
                molecularMechanism: 'Coordenação ternária entre Mg²⁺, NH₄⁺ e PO₄³⁻ nucleia cristais brancos enquanto o bico de Bunsen aguarda em chama azul limpa.',
                chemicalEquation: 'Mg²⁺(aq) + NH₄⁺(aq) + HPO₄²⁻(aq) + OH⁻ → MgNH₄PO₄(s)↓ + H₂O'
            },
            {
                startProgress: 0.24,
                endProgress: 0.40,
                phaseTitle: '2. Liberação de NH₃(g) & Decantação Translúcida',
                narrationText: 'Com a alcalinização, bolhas de gás amônia se desprendem enquanto o precipitado assenta no fundo, deixando a solução translúcida com os íons solúveis para o teste de chama.',
                molecularMechanism: 'Desprotonação de NH₄⁺ libera NH₃(g); após a decantação completa no tubo, seguimos exclusivamente para a espectroscopia de chama.',
                chemicalEquation: 'NH₄⁺(aq) + OH⁻(aq) —(Δ)→ NH₃(g)↑ + H₂O(l)'
            },
            {
                startProgress: 0.40,
                endProgress: 0.60,
                phaseTitle: '3. Teste de Chama Direto — Emissão do Sódio (Na · ~589 nm)',
                narrationText: 'Agora, sem interferência da pipeta, a alça de platina coleta os sais no vidro de relógio e os leva à chama. O sódio domina com brilho amarelo-ouro intenso até o pó vaporizar e a chama voltar ao azul.',
                molecularMechanism: 'Átomos neutros de sódio são excitados na chama. Na transição 3p → 3s, emitem o dubleto amarelo (589,0 e 589,6 nm), que pode mascarar a emissão do potássio.',
                chemicalEquation: 'Na*(3p¹) → Na(3s¹) + hν (Amarelo-Ouro · 589 nm)'
            },
            {
                startProgress: 0.60,
                endProgress: 0.80,
                phaseTitle: '4. Filtro de Vidro de Cobalto — Emissão do Potássio (K · ~404 nm)',
                narrationText: 'Para revelar o potássio oculto pelo sódio, o vidro de cobalto azul posiciona-se à frente da chama. Ele atenua o amarelo do sódio perto de 589 nanômetros e facilita a observação da chama lilás do potássio.',
                molecularMechanism: 'O vidro azul de cobalto atenua o amarelo do Na neutro. As linhas violetas do K neutro ficam em 404,4 e 404,7 nm. O filtro altera a luz que chega ao observador, não a emissão da chama.',
                chemicalEquation: 'K*(5p¹) → K(4s¹) + hν (Violeta · 404,4 e 404,7 nm)'
            },
            {
                startProgress: 0.80,
                endProgress: 1.0,
                phaseTitle: '5. Espectro dos Demais Cátions — Ca²⁺, Ba²⁺, Sr²⁺, Cu²⁺ e Li⁺',
                narrationText: 'Retirado o vidro de cobalto, comparamos as chamas características de outros cátions da marcha: laranja-tijolo para cálcio, verde-maçã para bário, vermelho-carmim para estrôncio, verde-esmeralda para cobre e vermelho-intenso para lítio.',
                molecularMechanism: 'Cada cátion possui saltos eletrônicos quantizados únicos (ΔE = hc/λ), gerando uma assinatura cromática inconfundível na chama oxidante.',
                chemicalEquation: 'Ca²⁺ (622 nm) · Ba²⁺ (524 nm) · Sr²⁺ (650 nm) · Cu²⁺ (515 nm) · Li⁺ (671 nm)'
            }
        ]
    }
];
export function getStageById(stageId) {
    const found = CATION_MARCH_STAGES.find((s) => s.id === stageId);
    return found ?? CATION_MARCH_STAGES[0];
}
export function getNextStageId(currentStageId) {
    const idx = CATION_MARCH_STAGES.findIndex((s) => s.id === currentStageId);
    if (idx < 0 || idx >= CATION_MARCH_STAGES.length - 1) {
        return CATION_MARCH_STAGES[0].id;
    }
    return CATION_MARCH_STAGES[idx + 1].id;
}
export function getPreviousStageId(currentStageId) {
    const idx = CATION_MARCH_STAGES.findIndex((s) => s.id === currentStageId);
    if (idx <= 0) {
        return CATION_MARCH_STAGES[CATION_MARCH_STAGES.length - 1].id;
    }
    return CATION_MARCH_STAGES[idx - 1].id;
}
export function getCueIndexForProgress(stage, rawProgress) {
    const progress = Math.max(0, Math.min(1, rawProgress));
    for (let i = 0; i < stage.cues.length; i++) {
        const cue = stage.cues[i];
        if (progress >= cue.startProgress && progress < cue.endProgress) {
            return i;
        }
    }
    return stage.cues.length - 1;
}
/**
 * Advances simulation progress while guaranteeing that the timeline NEVER crosses
 * into the next subtitle cue (or next stage) while the Portuguese narrator is still
 * speaking the current cue.
 */
export function advanceProgressWithNarrationLock(stage, currentProgress, deltaProgress, isNarratorSpeaking) {
    const currentCueIdx = getCueIndexForProgress(stage, currentProgress);
    const currentCue = stage.cues[currentCueIdx];
    const proposed = currentProgress + deltaProgress;
    if (isNarratorSpeaking) {
        // Hold softly just before the cue boundary until speech completes
        const holdCeiling = Math.max(currentCue.startProgress, currentCue.endProgress - 0.004);
        if (proposed >= holdCeiling) {
            return { nextProgress: holdCeiling, reachedStageEnd: false };
        }
        return { nextProgress: proposed, reachedStageEnd: false };
    }
    if (proposed >= 1.0) {
        return { nextProgress: 1.0, reachedStageEnd: true };
    }
    return { nextProgress: proposed, reachedStageEnd: false };
}
export const FIRST_DROP_IMPACT_PROGRESS = 0.405;
/**
 * Pure helper that synchronizes the Bunsen burner flame color and the floating
 * element label above the flame during Grupo V flame spectroscopy.
 */
export function getFlameSpectrumState(elapsedSec, excitation) {
    if (excitation <= 0.08) {
        return {
            active: false,
            elementId: 'none',
            elementName: '',
            symbol: '',
            wavelength: '',
            colorHex: '#38BDF8',
            baseColorHex: '#2563EB',
            blendAlpha: 0,
        };
    }
    // 8-second cycle: 4s Sodium (Na, yellow ~589 nm), 4s Potassium (K, violet ~404 nm)
    const cyclePeriod = 8.0;
    const phase = ((elapsedSec % cyclePeriod) + cyclePeriod) % cyclePeriod;
    const isSodium = phase < 4.0;
    const localT = isSodium ? phase / 4.0 : (phase - 4.0) / 4.0;
    // Smooth fade-in/out near element handoff so text and flame shift gracefully together
    const edgeFade = localT < 0.12
        ? localT / 0.12
        : localT > 0.88
            ? (1 - localT) / 0.12
            : 1.0;
    if (isSodium) {
        return {
            active: true,
            elementId: 'Na',
            elementName: 'SÓDIO',
            symbol: 'Na⁺',
            wavelength: '589 nm',
            colorHex: '#FBBF24',
            baseColorHex: '#F59E0B',
            blendAlpha: Math.min(1, excitation * edgeFade),
        };
    }
    return {
        active: true,
        elementId: 'K',
        elementName: 'POTÁSSIO',
        symbol: 'K⁺',
        wavelength: '404,4 / 404,7 nm',
        colorHex: '#C084FC',
        baseColorHex: '#7C3AED',
        blendAlpha: Math.min(1, excitation * edgeFade),
    };
}
/**
 * Pure lighting, shadow & optical depth-of-field director per analytical group (cena)
 * and narration strophe (estrofe / phaseIndex).
 */
export function getSceneLightingMood(stage, phaseIndex) {
    const accentHex = stage.groupNumber === 3
        ? '#DC2626' // Dramatic blood-red laboratory glow for [Fe(SCN)]²⁺
        : stage.groupNumber === 2
            ? '#FACC15' // Warm sulfide golden accent for CuS/CdS
            : stage.groupNumber === 5
                ? '#F59E0B' // Warm flame spectroscopy accent
                : '#FDE68A'; // Subtle warm halogen analytical accent
    if (phaseIndex === 0) {
        // Strophe 1: Focus on elevated amber reagent bottles & pipette aspiration (subtle warm studio light)
        return {
            focusTarget: 'bottle',
            spotColorHex: '#FEF3C7',
            spotIntensity: 5.5,
            keyColorHex: '#FFF0D1',
            keyIntensity: 2.38,
            rimColorHex: '#FDE68A',
            rimIntensity: 1.55,
            ambientFactor: 0.94,
            dofAperture: 0.00018,
            vignetteStrength: 0.26,
        };
    }
    if (phaseIndex === 1) {
        // Strophe 2: Dramatic spotlight on active test tube during drop impact, turbidity & gas
        return {
            focusTarget: 'tube',
            spotColorHex: accentHex,
            spotIntensity: 7.0,
            keyColorHex: stage.groupNumber === 3 ? '#FFE4E6' : '#FFF1D6',
            keyIntensity: 2.2,
            rimColorHex: accentHex,
            rimIntensity: 2.0,
            ambientFactor: 0.80,
            dofAperture: 0.00032,
            vignetteStrength: 0.40,
        };
    }
    // Strophe 3, 4 & 5: Focus on bottom precipitate settling OR Bunsen flame / Cobalt filter spectroscopy (Grupo V)
    if (stage.groupNumber === 5) {
        if (phaseIndex === 3) {
            return {
                focusTarget: 'bunsen',
                spotColorHex: '#818CF8',
                spotIntensity: 4.8,
                keyColorHex: '#E0E7FF',
                keyIntensity: 1.25,
                rimColorHex: '#C084FC',
                rimIntensity: 2.2,
                ambientFactor: 0.56,
                dofAperture: 0.00044,
                vignetteStrength: 0.50,
            };
        }
        return {
            focusTarget: 'bunsen',
            spotColorHex: '#FDE68A',
            spotIntensity: 4.6,
            keyColorHex: '#FEF3C7',
            keyIntensity: 1.45,
            rimColorHex: '#FDBA74',
            rimIntensity: 1.85,
            ambientFactor: 0.62,
            dofAperture: 0.00040,
            vignetteStrength: 0.46,
        };
    }
    return {
        focusTarget: 'precipitate',
        spotColorHex: '#FEF3C7',
        spotIntensity: 6.4,
        keyColorHex: '#FFF2D6',
        keyIntensity: 2.28,
        rimColorHex: '#FDE68A',
        rimIntensity: 1.75,
        ambientFactor: 0.86,
        dofAperture: 0.00028,
        vignetteStrength: 0.34,
    };
}
function buildFlameChoreoResult(phase, phaseT, saltOnLoop, emissionIntensity, sampleElement, cobaltFilterOn) {
    // Cobalt glass attenuates yellow light from Na (~589 nm), making the violet K lines (~404 nm) easier to see.
    const filteredByCobalt = cobaltFilterOn &&
        emissionIntensity > 0.04 &&
        (sampleElement === 'Na' || sampleElement === 'K');
    const effectiveElement = filteredByCobalt ? 'K' : sampleElement;
    if (emissionIntensity <= 0.04) {
        return {
            phase,
            phaseT,
            saltOnLoop,
            emissionIntensity: 0,
            sampleElement,
            visibleElementId: 'none',
            elementName: '',
            symbol: '',
            wavelength: '',
            colorHex: '#38BDF8',
            baseColorHex: '#2563EB',
            filteredByCobalt: false,
            labelAlpha: 0,
        };
    }
    const spec = getFlameElementSpec(effectiveElement);
    return {
        phase,
        phaseT,
        saltOnLoop,
        emissionIntensity,
        sampleElement,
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
/**
 * Pure 5-stage physical choreography for the Bunsen Flame Test:
 * Cycles across all 7 analytical cations (Na⁺, K⁺, Ca²⁺, Ba²⁺, Sr²⁺, Cu²⁺, Li⁺)
 * or holds on a user-selected cation salt.
 */
export function getFlameTestChoreography(elapsedSec, excitation, cobaltFilterOn, selectedElement = 'auto') {
    if (excitation <= 0.08) {
        return {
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
    }
    const cycleSec = 11.0;
    const totalCycles = Math.floor(Math.max(0, elapsedSec) / cycleSec);
    const sampleElement = selectedElement === 'auto'
        ? FLAME_TEST_ELEMENTS[totalCycles % FLAME_TEST_ELEMENTS.length].id
        : selectedElement;
    const u = (((elapsedSec % cycleSec) + cycleSec) % cycleSec) / cycleSec; // 0..1
    let phase = 'retract';
    let phaseT = 0;
    let saltOnLoop = 0;
    let emissionIntensity = 0;
    if (u < 0.16) {
        phase = 'dip';
        phaseT = u / 0.16;
        saltOnLoop = phaseT < 0.45 ? 0 : (phaseT - 0.45) / 0.55;
        emissionIntensity = 0;
    }
    else if (u < 0.28) {
        phase = 'lift';
        phaseT = (u - 0.16) / 0.12;
        saltOnLoop = 1.0;
        emissionIntensity = phaseT > 0.8 ? ((phaseT - 0.8) / 0.2) * 0.35 : 0;
    }
    else if (u < 0.72) {
        phase = 'burn';
        phaseT = (u - 0.28) / 0.44;
        saltOnLoop = Math.max(0, 1.0 - Math.pow(phaseT, 1.15));
        const flareIn = Math.min(1, phaseT / 0.14);
        const tailFade = phaseT > 0.78 ? Math.max(0, 1 - (phaseT - 0.78) / 0.22) : 1.0;
        emissionIntensity = flareIn * tailFade * excitation;
    }
    else if (u < 0.86) {
        phase = 'extinguish';
        phaseT = (u - 0.72) / 0.14;
        saltOnLoop = 0;
        emissionIntensity = 0;
    }
    else {
        phase = 'retract';
        phaseT = (u - 0.86) / 0.14;
        saltOnLoop = 0;
        emissionIntensity = 0;
    }
    return buildFlameChoreoResult(phase, phaseT, saltOnLoop, emissionIntensity, sampleElement, cobaltFilterOn);
}
export const GROUP5_TUBE_END_PROGRESS = 0.40;
export const GROUP5_COBALT_START_PROGRESS = 0.60;
export const GROUP5_COBALT_END_PROGRESS = 0.80;
export const GROUP5_OTHER_FLAME_ELEMENTS = ['Ca', 'Ba', 'Sr', 'Cu', 'Li'];
/**
 * Deterministic 5-phase sequential choreography for Group V:
 *  - 0.00 - 0.40: Tube precipitation & translucent settling ONLY (flame strictly idle blue, rod parked!)
 *  - 0.40 - 0.60: Direct Flame Test (watch-glass dip -> yellow Na emission near 589 nm -> return to blue)
 *  - 0.60 - 0.80: Cobalt Blue Glass Filter stage (glass glides in front of flame -> yellow Na light attenuated -> violet K light near 404 nm revealed -> blue)
 *  - 0.80 - 1.00: Comparative Flame Spectrum across Ca²⁺, Ba²⁺, Sr²⁺, Cu²⁺, and Li⁺ (Cobalt glass parked on stand!)
 */
export function getGroup5FlameTimelineState(rawProgress, manualCobaltOverride, selectedElement = 'auto') {
    const progress = Math.max(0, Math.min(1, rawProgress));
    const autoCobalt = selectedElement === 'auto'
        ? progress >= GROUP5_COBALT_START_PROGRESS && progress < GROUP5_COBALT_END_PROGRESS
        : selectedElement === 'K';
    const cobaltGlassInPlace = manualCobaltOverride !== null ? manualCobaltOverride : autoCobalt;
    if (progress < GROUP5_TUBE_END_PROGRESS) {
        return {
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
            cobaltGlassInPlace: manualCobaltOverride !== null ? manualCobaltOverride : false,
        };
    }
    let sampleElement = 'Na';
    let u = 0;
    if (progress < GROUP5_COBALT_START_PROGRESS) {
        // Phase 3 (0.40 -> 0.60): Direct Sodium (Na+) flame test
        u = Math.min(1, (progress - GROUP5_TUBE_END_PROGRESS) / (GROUP5_COBALT_START_PROGRESS - GROUP5_TUBE_END_PROGRESS));
        sampleElement = selectedElement === 'auto' ? 'Na' : selectedElement;
    }
    else if (progress < GROUP5_COBALT_END_PROGRESS) {
        // Phase 4 (0.60 -> 0.80): Cobalt Blue Glass isolating Potassium (K+)
        u = Math.min(1, (progress - GROUP5_COBALT_START_PROGRESS) / (GROUP5_COBALT_END_PROGRESS - GROUP5_COBALT_START_PROGRESS));
        sampleElement = selectedElement === 'auto' ? 'K' : selectedElement;
    }
    else {
        // Phase 5 (0.80 -> 1.00): Comparative flame tests across Ca2+, Ba2+, Sr2+, Cu2+, Li+
        const phase5Norm = Math.min(0.9999, (progress - GROUP5_COBALT_END_PROGRESS) / (1 - GROUP5_COBALT_END_PROGRESS));
        const count = GROUP5_OTHER_FLAME_ELEMENTS.length;
        const slotFloat = phase5Norm * count;
        const slotIdx = Math.min(count - 1, Math.floor(slotFloat));
        u = slotFloat - slotIdx;
        sampleElement = selectedElement === 'auto' ? GROUP5_OTHER_FLAME_ELEMENTS[slotIdx] : selectedElement;
    }
    let phase = 'retract';
    let phaseT = 0;
    let saltOnLoop = 0;
    let emissionIntensity = 0;
    if (u < 0.18) {
        phase = 'dip';
        phaseT = u / 0.18;
        saltOnLoop = phaseT < 0.42 ? 0 : (phaseT - 0.42) / 0.58;
        emissionIntensity = 0;
    }
    else if (u < 0.30) {
        phase = 'lift';
        phaseT = (u - 0.18) / 0.12;
        saltOnLoop = 1.0;
        emissionIntensity = phaseT > 0.78 ? ((phaseT - 0.78) / 0.22) * 0.35 : 0;
    }
    else if (u < 0.78) {
        phase = 'burn';
        phaseT = (u - 0.30) / 0.48;
        saltOnLoop = Math.max(0, 1.0 - Math.pow(phaseT, 1.12));
        const flareIn = Math.min(1, phaseT / 0.14);
        const tailFade = phaseT > 0.78 ? Math.max(0, 1 - (phaseT - 0.78) / 0.22) : 1.0;
        emissionIntensity = flareIn * tailFade;
    }
    else if (u < 0.90) {
        phase = 'extinguish';
        phaseT = (u - 0.78) / 0.12;
        saltOnLoop = 0;
        emissionIntensity = 0;
    }
    else {
        phase = 'retract';
        phaseT = (u - 0.90) / 0.10;
        saltOnLoop = 0;
        emissionIntensity = 0;
    }
    const base = buildFlameChoreoResult(phase, phaseT, saltOnLoop, emissionIntensity, sampleElement, cobaltGlassInPlace);
    return {
        ...base,
        cobaltGlassInPlace,
    };
}
export function computeSimulationMetrics(stage, rawProgress) {
    const progress = Math.max(0, Math.min(1, rawProgress));
    const phaseIndex = getCueIndexForProgress(stage, progress);
    const activeCue = stage.cues[phaseIndex];
    // For Group V, tube dripping & settling complete strictly within 0.00 -> 0.48
    // BEFORE the Bunsen flame & Cobalt Glass stages begin (0.48 -> 1.00).
    const tubeProgress = stage.groupNumber === 5 ? Math.min(1, progress / GROUP5_TUBE_END_PROGRESS) : progress;
    // First droplet pinches off at 0.382 and strikes the meniscus briskly at 0.405 (in tubeProgress).
    // No chemical reaction begins before impact (tubeProgress < 0.405).
    const reactionFactor = tubeProgress < FIRST_DROP_IMPACT_PROGRESS
        ? 0
        : Math.min(1, (tubeProgress - FIRST_DROP_IMPACT_PROGRESS) / (1 - FIRST_DROP_IMPACT_PROGRESS));
    const smoothReaction = reactionFactor * reactionFactor * (3 - 2 * reactionFactor);
    // Gravitational settling & supernatant clarification occurs from 0.68 -> 1.0 (in tubeProgress)
    const settleFactor = tubeProgress < 0.68
        ? 0
        : Math.min(1, (tubeProgress - 0.68) / 0.32);
    const clarificationRatio = settleFactor * settleFactor * (3 - 2 * settleFactor);
    const currentPH = Number((stage.pHInitial + (stage.pHFinal - stage.pHInitial) * smoothReaction).toFixed(2));
    const maxMassMg = Math.round(stage.precipitateDensity * 145);
    const precipitateMassMg = Number((maxMassMg * smoothReaction).toFixed(1));
    const maxGasMl = stage.gasFormula ? Math.round(stage.bubbleIntensity * 38) : 0;
    const gasVolumeMl = Number((maxGasMl * smoothReaction).toFixed(1));
    // Turbidity stays 0 until drop impact (0.405), spikes sharply during colloidal bloom (0.405-0.68),
    // then drops near zero as the precipitate settles and supernatant turns crystal-clear translucent!
    const bloomPeak = tubeProgress < FIRST_DROP_IMPACT_PROGRESS
        ? 0
        : Math.sin(Math.min(1, (tubeProgress - FIRST_DROP_IMPACT_PROGRESS) / 0.54) * Math.PI);
    const residualTurbidity = (1 - clarificationRatio * 0.96) * 30 * smoothReaction;
    const turbidityNTU = Math.round(stage.precipitateDensity * (290 * bloomPeak + residualTurbidity));
    return {
        stageId: stage.id,
        progress,
        currentPH,
        precipitateMassMg,
        gasVolumeMl,
        turbidityNTU,
        clarificationRatio,
        activeCue,
        phaseIndex,
    };
}
