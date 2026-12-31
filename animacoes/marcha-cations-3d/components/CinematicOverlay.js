import React, { useState, useRef, useEffect } from 'react';
import { IconPlay, IconPause, IconPrev, IconNext, IconVolumeOn, IconVolumeOff, IconEye, IconEyeOff, IconMolecularLens, IconPipetteDrop, IconCameraLens, IconSliders, IconReset, IconCobaltGlass, IconSpeedDial, IconBunsenFlame, IconOpenBook, IconGuideBook, IconFlask, IconPoemVerse, IconClose, IconCameraWide, IconTestTube, IconCrystal, IconRepeatFlow, IconApertureDof, IconSoundWave, IconCheck, IconSpectrumPrism, IconIonSphere, MolecularPhaseDiagramSvg, } from './LabIcons.js';
import { CATION_MARCH_STAGES, PLAYBACK_SPEED_OPTIONS, FLAME_TEST_ELEMENTS, getFlameElementSpec, getSceneLightingMood, } from '../chemistry/marchaData.js';
import { POEM_META, POEM_STANZAS, } from '../chemistry/poemaData.js';
const CAMERA_PRESETS = [
    { id: 'cinema', label: 'Panorâmica', Icon: IconCameraWide },
    { id: 'macro', label: 'Macro Tubo', Icon: IconTestTube },
    { id: 'precipitate', label: 'Precipitado', Icon: IconCrystal },
    { id: 'dropper', label: 'Gotejamento', Icon: IconPipetteDrop },
    { id: 'bunsen', label: 'Chama Bunsen', Icon: IconBunsenFlame },
    { id: 'molecular', label: 'Lente Molecular', Icon: IconMolecularLens },
];
function getIonRoleLabel(role) {
    if (role === 'cation')
        return 'Cátion';
    if (role === 'reagent_anion')
        return 'Ânion';
    if (role === 'complex')
        return 'Complexo';
    return 'Gás';
}
const SHORT_GROUP_LABELS = ['I · Cloretos', 'II · Sulfetos', 'III · Hidróxidos', 'IV · Carbonatos', 'V · Chama'];
function formatPtDecimal(val, decimals) {
    return val.toFixed(decimals).replace('.', ',');
}
function formatSpeedLabel(speed) {
    return `${speed.toFixed(2).replace('.', ',')}×`;
}
/** Groups 3–5 short poetic verses into compact 2-line couplets for cinema subtitles */
function groupVersesIntoCouplets(verses) {
    if (verses.length <= 2)
        return verses.map((v) => [v]);
    const couplets = [];
    for (let i = 0; i < verses.length; i += 2) {
        couplets.push(verses.slice(i, i + 2));
    }
    return couplets;
}
/** Renders Kps / Qps with authentic chemical subscripts (Kₚₛ / Qₚₛ) */
function renderChemicalNotation(text) {
    const parts = text.split(/(Kps|Qps)/g);
    return parts.map((part, idx) => {
        if (part === 'Kps') {
            return (React.createElement("span", { key: idx },
                "K",
                React.createElement("sub", { className: "text-[0.72em] leading-none" }, "ps")));
        }
        if (part === 'Qps') {
            return (React.createElement("span", { key: idx },
                "Q",
                React.createElement("sub", { className: "text-[0.72em] leading-none" }, "ps")));
        }
        return React.createElement(React.Fragment, { key: idx }, part);
    });
}
export const CinematicOverlay = ({ appMode, activeStanza, poemProgress, poemDirectives, poemSheetOpen, activeStage, metrics, isPlaying, playbackSpeed, autoAdvance, voiceEnabled, soundEnabled, cameraPreset, molecularLensOpen, lensPhaseIndex, lensPhaseTargets, onSelectLensPhase, cobaltFilterEnabled, selectedFlameElement, dofEnabled, dockCollapsed, onChangeAppMode, onSelectStage, onSelectStanza, onTogglePoemSheet, onTogglePlay, onChangePlaybackSpeed, onPrevStage, onNextStage, onScrubProgress, onInjectReagentBoost, onResetStage, onChangeCameraPreset, onToggleMolecularLens, onToggleCobaltFilter, onSelectFlameElement, onToggleDof, onToggleVoice, onToggleSound, onToggleAutoAdvance, onToggleDockCollapsed, onOpenGuideModal, }) => {
    const [openMenu, setOpenMenu] = useState(null);
    const menuContainerRef = useRef(null);
    const isPoemMode = appMode === 'poema' && poemDirectives !== null;
    const progressPercent = Math.round((isPoemMode ? poemProgress : metrics.progress) * 100);
    const lightingMood = getSceneLightingMood(activeStage, metrics.phaseIndex);
    const showFlamePickerInLivre = !isPoemMode && (activeStage.groupNumber === 5 || cameraPreset === 'bunsen');
    const showCobaltButton = isPoemMode
        ? Boolean(poemDirectives?.isFlameCue) || cameraPreset === 'bunsen'
        : activeStage.groupNumber === 5 || cameraPreset === 'bunsen';
    const activeFlameSpec = selectedFlameElement === 'auto' ? null : getFlameElementSpec(selectedFlameElement);
    const isGroup5 = activeStage.groupNumber === 5;
    const isFlameLensPhase = isGroup5 && lensPhaseIndex >= 2;
    const lensPhaseSteps = isGroup5
        ? [
            { id: 0, shortLabel: '1. Solvatação' },
            { id: 1, shortLabel: '2. Decantação' },
            { id: 2, shortLabel: '3. Chama Na⁺' },
            { id: 3, shortLabel: '4. Cobalto K⁺' },
            { id: 4, shortLabel: '5. Espectro' },
        ]
        : [
            { id: 0, shortLabel: '1. Solvatação' },
            { id: 1, shortLabel: '2. Colisão' },
            { id: 2, shortLabel: '3. Retículo' },
        ];
    const lensDiagramMode = isFlameLensPhase
        ? lensPhaseIndex === 3
            ? 'cobalt_filter'
            : lensPhaseIndex === 4
                ? 'spectrum'
                : 'flame_excitation'
        : lensPhaseIndex === 0
            ? 'solvation'
            : lensPhaseIndex === 1 && !isGroup5
                ? 'collision'
                : 'lattice';
    const primaryCationIon = activeStage.ions.find((ion) => ion.role === 'cation') ?? activeStage.ions[0];
    const primaryAnionIon = activeStage.ions.find((ion) => ion.role === 'reagent_anion') ??
        activeStage.ions[1] ??
        primaryCationIon;
    const freeLensPhaseExplanation = isFlameLensPhase
        ? lensPhaseIndex === 3
            ? {
                badge: 'Fase 4 · Filtragem Óptica (Vidro de Cobalto)',
                text: 'O vidro de cobalto atenua o amarelo do Na neutro (~589 nm), deixando mais visíveis as linhas violetas do K neutro (404,4 e 404,7 nm; transição 5p → 4s).',
                footerStatus: 'Filtro de cobalto ativo · Atenua ~589 nm',
            }
            : lensPhaseIndex === 4
                ? {
                    badge: 'Fase 5 · Espectro Comparativo dos Cátions',
                    text: 'Cada metal emite fótons de energia quantizada distinta (ΔE = hc/λ): Ca²⁺ laranja-tijolo, Ba²⁺ verde-maçã, Sr²⁺ carmim, Cu²⁺ verde-esmeralda e Li⁺ vermelho.',
                    footerStatus: 'Espectroscopia de Emissão Atômica · ΔE = hc/λ',
                }
                : {
                    badge: 'Fase 3 · Excitação Térmica (Teste de Chama)',
                    text: 'Os sais coletados no vidro de relógio vaporizam na chama oxidante; átomos neutros de Na emitem luz amarela (~589 nm) na transição 3p → 3s.',
                    footerStatus: 'Excitação Térmica · Transição Eletrônica 3p → 3s',
                }
        : lensPhaseIndex === 0
            ? {
                badge: 'Fase 1 · Solvatação Aquosa',
                text: 'Os cátions flutuam livres cercados por camadas de hidratação (moléculas de H₂O) que estabilizam a carga e impedem a agregação espontânea.',
                footerStatus: 'Equilíbrio: Qps < Kps · Íons livres solvatados',
            }
            : lensPhaseIndex === 1 && isGroup5
                ? {
                    badge: 'Fase 2 · Retículo e Decantação',
                    text: 'Os cristais de fosfato amoniacal de magnésio sedimentam enquanto a amônia se libera da solução; os íons solúveis seguem para o teste de chama.',
                    footerStatus: 'Decantação · Sobrenadante translúcido',
                }
                : lensPhaseIndex === 1
                ? {
                    badge: 'Fase 2 · Colisão Efetiva (Qps > Kps)',
                    text: 'Os ânions reagentes rompem a camada de hidratação e estabelecem ligações iônicas diretas, nucleando os primeiros cristais do precipitado.',
                    footerStatus: 'Supersaturação: Qps > Kps · Nucleação ativa',
                }
                : {
                    badge: 'Fase 3 · Retículo Cristalino & Decantação',
                    text: 'Os íons travam em uma rede cristalina ordenada insolúvel que sedimenta por gravidade, deixando o sobrenadante límpido e translúcido.',
                    footerStatus: 'Fase Sólida Estável · Sobrenadante translúcido',
                };
    const lensPhaseExplanation = isPoemMode
        ? { ...freeLensPhaseExplanation, text: poemDirectives.cue.chemicalNote, footerStatus: poemDirectives.cue.chemicalEquation }
        : freeLensPhaseExplanation;
    // Close popovers when clicking outside
    useEffect(() => {
        if (!openMenu)
            return;
        const handleOutside = (e) => {
            if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
                setOpenMenu(null);
            }
        };
        document.addEventListener('pointerdown', handleOutside);
        return () => document.removeEventListener('pointerdown', handleOutside);
    }, [openMenu]);
    const activeCameraLabel = CAMERA_PRESETS.find((c) => c.id === cameraPreset)?.label ?? 'Câmera';
    return (React.createElement("div", { className: "fixed inset-0 z-10 pointer-events-none flex flex-col justify-between" },
        dofEnabled && (React.createElement("div", { "aria-hidden": "true", className: "fixed inset-0 pointer-events-none transition-opacity duration-700", style: {
                background: `radial-gradient(circle at 50% 48%, transparent 52%, rgba(4, 7, 14, ${lightingMood.vignetteStrength}) 100%)`,
            } })),
        React.createElement("div", { className: "relative z-10 shrink-0 pointer-events-none bg-gradient-to-b from-[#060A11]/95 via-[#060A11]/72 to-transparent pb-4 marcha-top-bar" },
            React.createElement("header", { className: "pointer-events-auto flex items-center justify-between gap-8 px-6 py-3.5 marcha-header" },
                React.createElement("a", { href: "#marcha-top", onClick: (e) => {
                        e.preventDefault();
                        if (isPoemMode) {
                            onSelectStanza('estrofe-1');
                        }
                        else {
                            onSelectStage('grupo-1');
                        }
                    }, className: "text-lg font-display font-bold tracking-wide text-slate-100 whitespace-nowrap shrink-0 marcha-brand" }, "Marcha dos C\u00E1tions 3D"),
                React.createElement("nav", { "aria-label": isPoemMode
                        ? 'Estrofes do Poema da Marcha dos Cátions'
                        : 'Grupos Analíticos da Marcha dos Cátions', className: "hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium" }, isPoemMode
                    ? POEM_STANZAS.map((stanza) => {
                        const isCurrent = stanza.id === activeStanza.id;
                        return (React.createElement("a", { key: stanza.id, href: `#${stanza.id}`, onClick: (e) => {
                                e.preventDefault();
                                onSelectStanza(stanza.id);
                            }, "aria-current": isCurrent ? 'page' : undefined, className: `transition-colors whitespace-nowrap shrink-0 py-1 border-b ${isCurrent
                                ? 'text-amber-300 border-amber-400 font-semibold'
                                : 'text-slate-400 border-transparent hover:text-slate-100'}` }, stanza.shortNavLabel));
                    })
                    : CATION_MARCH_STAGES.map((stage, idx) => {
                        const isCurrent = stage.id === activeStage.id;
                        return (React.createElement("a", { key: stage.id, href: `#${stage.id}`, onClick: (e) => {
                                e.preventDefault();
                                onSelectStage(stage.id);
                            }, "aria-current": isCurrent ? 'page' : undefined, className: `transition-colors whitespace-nowrap shrink-0 py-1 border-b ${isCurrent
                                ? 'text-sky-300 border-sky-400 font-semibold'
                                : 'text-slate-400 border-transparent hover:text-slate-100'}` }, SHORT_GROUP_LABELS[idx] ?? stage.shortLabel));
                    })),
                React.createElement("div", { className: "flex items-center shrink-0" },
                    React.createElement("button", { type: "button", onClick: onOpenGuideModal, className: "flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-[#0F172A]/90 border border-slate-700/80 rounded-lg hover:bg-slate-800 hover:text-white transition-colors whitespace-nowrap shrink-0 marcha-guide-btn" },
                        React.createElement(IconGuideBook, { className: "w-3.5 h-3.5 text-sky-400 shrink-0" }),
                        React.createElement("span", { className: "marcha-guide-label-full" }, "Guia & Pipeline 3D"),
                        React.createElement("span", { className: "marcha-guide-label-short", "aria-hidden": "true" }, "Guia 3D")))),
            !dockCollapsed && (React.createElement("nav", { "aria-label": isPoemMode
                    ? 'Navegação móvel das estrofes do poema'
                    : 'Navegação móvel dos grupos de cátions', "data-testid": "mobile-stage-nav", className: "pointer-events-auto marcha-mobile-nav" }, isPoemMode
                ? POEM_STANZAS.map((stanza) => {
                    const isCurrent = stanza.id === activeStanza.id;
                    return (React.createElement("button", { key: stanza.id, type: "button", onClick: () => onSelectStanza(stanza.id), "aria-current": isCurrent ? 'page' : undefined, className: `marcha-mobile-pill is-poem ${isCurrent ? 'is-active' : ''}` }, stanza.shortNavLabel));
                })
                : CATION_MARCH_STAGES.map((stage, idx) => {
                    const isCurrent = stage.id === activeStage.id;
                    return (React.createElement("button", { key: stage.id, type: "button", onClick: () => onSelectStage(stage.id), "aria-current": isCurrent ? 'page' : undefined, className: `marcha-mobile-pill ${isCurrent ? 'is-active' : ''}` }, SHORT_GROUP_LABELS[idx] ?? stage.shortLabel));
                }))),
            !dockCollapsed && (React.createElement("div", { className: "px-6 pt-0.5 flex flex-wrap items-center justify-between gap-4 marcha-subheader" },
                React.createElement("div", { className: "max-w-2xl min-w-0 marcha-title-block" }, isPoemMode ? (React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300", style: { textShadow: '0 2px 8px rgba(4, 7, 14, 0.95)' } },
                        React.createElement("span", { className: "text-amber-300 font-semibold" }, activeStanza.reagentHint),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", null, POEM_META.author),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", null, "1924")),
                    React.createElement("h1", { className: "text-base md:text-lg font-display font-semibold text-amber-50 mt-0.5 tracking-tight", style: { textShadow: '0 2px 12px rgba(4, 7, 14, 0.98)' } }, activeStanza.title))) : (React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300", style: { textShadow: '0 2px 8px rgba(4, 7, 14, 0.95)' } },
                        React.createElement("span", { className: "text-sky-300 font-semibold" }, activeStage.groupReagentFormula),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", { className: "tabular-nums" },
                            "pH ",
                            formatPtDecimal(metrics.currentPH, 1)),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", null, activeStage.targetCations.join(', '))),
                    React.createElement("h1", { className: "text-base md:text-lg font-display font-semibold text-white mt-0.5 tracking-tight", style: { textShadow: '0 2px 12px rgba(4, 7, 14, 0.98)' } }, activeStage.title)))),
                React.createElement("div", { className: "pointer-events-auto flex items-center gap-5 shrink-0" },
                    !isPoemMode && (React.createElement("div", { className: "hidden 2xl:flex items-center gap-4 text-xs font-mono text-slate-300 tabular-nums shrink-0", style: { textShadow: '0 2px 8px rgba(4, 7, 14, 0.95)' } },
                        React.createElement("span", null,
                            "Precipitado ",
                            React.createElement("strong", { className: "text-white font-semibold" },
                                metrics.precipitateMassMg.toFixed(0),
                                " mg")),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", null,
                            "G\u00E1s ",
                            React.createElement("strong", { className: "text-emerald-300 font-semibold" },
                                formatPtDecimal(metrics.gasVolumeMl, 1),
                                " mL")),
                        React.createElement("span", { "aria-hidden": "true", className: "text-slate-500" }, "\u00B7"),
                        React.createElement("span", null,
                            "Turbidez ",
                            React.createElement("strong", { className: "text-amber-300 font-semibold" },
                                metrics.turbidityNTU,
                                " NTU")))),
                    React.createElement("div", { role: "tablist", "aria-label": "Modo de Experi\u00EAncia do Laborat\u00F3rio", className: "flex items-center gap-1 p-1 rounded-xl bg-[#0B111E]/95 border border-slate-700/80 shadow-lg marcha-mode-tabs" },
                        React.createElement("button", { type: "button", role: "tab", "data-testid": "mode-livre-btn", "aria-selected": !isPoemMode, onClick: () => onChangeAppMode('livre'), className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${!isPoemMode
                                ? 'bg-sky-400 text-slate-950 font-semibold'
                                : 'text-slate-300 hover:text-white hover:bg-slate-800/80'}` },
                            React.createElement(IconFlask, { className: "w-3.5 h-3.5" }),
                            React.createElement("span", null, "Modo Livre")),
                        React.createElement("button", { type: "button", role: "tab", "data-testid": "mode-poema-btn", "aria-selected": isPoemMode, onClick: () => onChangeAppMode('poema'), className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${isPoemMode
                                ? 'bg-amber-400 text-slate-950 font-semibold'
                                : 'text-slate-300 hover:text-white hover:bg-slate-800/80'}` },
                            React.createElement(IconPoemVerse, { className: "w-3.5 h-3.5" }),
                            React.createElement("span", null, "Modo Poema"))))))),
        React.createElement("div", { className: "relative z-10 flex-1 min-h-0 flex items-center justify-end px-6 py-3 marcha-mid-stage" },
            isPoemMode && poemSheetOpen && !dockCollapsed && (React.createElement("aside", { "aria-label": "Texto Completo do Poema da Marcha dos C\u00E1tions", "data-testid": "poem-fulltext-panel", className: "pointer-events-auto w-[348px] max-w-[92vw] max-h-full flex flex-col rounded-2xl bg-[#0B0F18]/96 border border-amber-500/45 shadow-2xl text-slate-200 overflow-hidden" },
                React.createElement("div", { className: "flex items-start justify-between gap-2 px-4 py-3 border-b border-slate-800/90 bg-[#0D121D] shrink-0" },
                    React.createElement("div", null,
                        React.createElement("div", { className: "text-[11px] font-mono text-amber-300" },
                            POEM_META.author,
                            " \u00B7 1924"),
                        React.createElement("h2", { className: "text-base font-display font-bold text-amber-50 leading-tight mt-0.5" }, POEM_META.title),
                        React.createElement("p", { className: "text-[11px] text-slate-400 mt-0.5" }, POEM_META.source)),
                    React.createElement("button", { type: "button", onClick: onTogglePoemSheet, "aria-label": "Fechar Texto do Poema", className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0" },
                        React.createElement(IconClose, { className: "w-4 h-4" }))),
                React.createElement("div", { className: "flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-4" }, POEM_STANZAS.map((stanza) => {
                    const isStanzaActive = stanza.id === activeStanza.id;
                    return (React.createElement("div", { key: stanza.id, className: "space-y-1.5" },
                        React.createElement("div", { className: "flex items-center justify-between text-[11px] font-mono" },
                            React.createElement("span", { className: isStanzaActive ? 'text-amber-300 font-semibold' : 'text-slate-400' },
                                "Estrofe ",
                                stanza.roman,
                                " \u00B7 ",
                                stanza.reagentHint)),
                        React.createElement("div", { className: "space-y-1" }, stanza.cues.map((cue) => {
                            const isCueActive = poemDirectives?.cue.id === cue.id;
                            return (React.createElement("button", { key: cue.id, type: "button", onClick: () => onSelectStanza(stanza.id, Math.min(0.98, cue.startProgress + 0.02)), className: `w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors ${isCueActive
                                    ? 'bg-amber-500/18 border-amber-400/50 text-amber-50'
                                    : 'border-transparent text-slate-300 hover:bg-slate-800/80 hover:text-white'}` },
                                React.createElement("div", { className: "font-display italic text-[15px] leading-snug" }, cue.verses.map((line, i) => (React.createElement("div", { key: i }, line))))));
                        }))));
                })),
                React.createElement("div", { className: "px-4 py-2 border-t border-slate-800/90 bg-[#0D121D] text-[11px] text-slate-400 shrink-0" }, "Clique em qualquer trecho para ir direto \u00E0 rea\u00E7\u00E3o 3D."))),
            molecularLensOpen && !dockCollapsed && (React.createElement("aside", { "aria-label": "Explica\u00E7\u00E3o Cient\u00EDfica e Did\u00E1tica da Lente Molecular 3D", "data-testid": "molecular-lens-panel", className: "pointer-events-auto w-[378px] max-w-[92vw] max-h-full flex flex-col rounded-2xl bg-[#09101D]/97 border border-sky-400/50 shadow-2xl text-slate-100 overflow-hidden" },
                React.createElement("div", { className: "flex items-start justify-between gap-3 px-4 py-3 border-b border-slate-800/90 bg-[#0C1628] shrink-0" },
                    React.createElement("div", { className: "flex items-start gap-2.5 min-w-0" },
                        React.createElement("div", { className: "p-2 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 shrink-0 mt-0.5" },
                            React.createElement(IconMolecularLens, { className: "w-4 h-4" })),
                        React.createElement("div", { className: "min-w-0" },
                            React.createElement("div", { className: "flex flex-wrap items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-sky-300" },
                                React.createElement("span", null, "Lente Molecular 3D"),
                                React.createElement("span", { className: "text-slate-600", "aria-hidden": "true" }, "\u00B7"),
                                React.createElement("span", { className: "text-amber-300 font-semibold" }, "10\u2077\u00D7")),
                            React.createElement("h2", { className: "text-[15px] font-display font-bold text-white leading-tight mt-0.5" }, "Microscopia I\u00F4nica em Tempo Real"))),
                    React.createElement("button", { type: "button", onClick: onToggleMolecularLens, "aria-label": "Fechar Lente Molecular 3D", className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0" },
                        React.createElement(IconClose, { className: "w-4 h-4" }))),
                React.createElement("div", { className: "flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-3.5" },
                    React.createElement("div", { className: "grid grid-cols-3 gap-1.5", role: "group", "aria-label": "Etapas Moleculares" }, lensPhaseSteps.map((step) => {
                        const isStepActive = lensPhaseIndex === step.id;
                        const isStepDone = lensPhaseIndex > step.id;
                        const target = lensPhaseTargets[step.id];
                        const available = Boolean(target);
                        const otherStanza = target?.stanzaId && target.stanzaId !== activeStanza.id;
                        return (React.createElement("button", { key: step.id, type: "button", "data-testid": `lens-phase-${step.id}`, "aria-pressed": isStepActive, disabled: !available, title: available ? `Visualizar ${step.shortLabel}${otherStanza ? ` na estrofe ${target.stanzaId.split('-').pop()}` : ''}` : 'Esta fase não ocorre neste grupo do poema', onClick: () => onSelectLensPhase(step.id), className: `marcha-lens-step px-2 py-1.5 rounded-lg border text-center text-[11px] font-mono transition-colors ${isStepActive
                                ? 'bg-sky-500/20 border-sky-400/70 text-sky-100 font-semibold'
                                : isStepDone
                                    ? 'bg-slate-900/90 border-emerald-500/35 text-emerald-300'
                                    : 'bg-slate-900/60 border-slate-800 text-slate-400'}` }, step.shortLabel));
                    })),
                    React.createElement("p", { className: "text-[11px] text-slate-400", role: "status" }, isPoemMode ? 'Selecione uma etapa para observar. Se necessário, a lente vai à estrofe correspondente. Play retoma a narração.' : 'Selecione uma etapa para observar. Play retoma a animação.'),
                    React.createElement("div", { className: "rounded-xl bg-[#0D1627] border border-sky-500/30 p-3 space-y-2.5" },
                        React.createElement("div", { className: "flex items-center justify-between gap-2" },
                            React.createElement("span", { className: "text-xs font-mono text-amber-300 font-semibold leading-snug" }, renderChemicalNotation(lensPhaseExplanation.badge))),
                        React.createElement(MolecularPhaseDiagramSvg, { mode: lensDiagramMode, cationSymbol: primaryCationIon.symbol, cationColor: primaryCationIon.colorHex, anionSymbol: primaryAnionIon.symbol, anionColor: primaryAnionIon.colorHex }),
                        React.createElement("p", { className: "text-[12.5px] text-slate-200 leading-relaxed" }, renderChemicalNotation(lensPhaseExplanation.text))),
                    React.createElement("div", { className: "space-y-2" },
                        React.createElement("div", { className: "rounded-xl bg-slate-900/80 border border-slate-800/90 p-3" },
                            React.createElement("div", { className: "flex items-center gap-1.5 text-xs font-semibold text-sky-300 mb-1" },
                                React.createElement(IconFlask, { className: "w-3.5 h-3.5 shrink-0" }),
                                React.createElement("span", null, "Fun\u00E7\u00E3o Cient\u00EDfica")),
                            React.createElement("p", { className: "text-[12.5px] text-slate-200 leading-relaxed" },
                                "Amplia colis\u00F5es subnanom\u00E9tricas, a ruptura da solvata\u00E7\u00E3o (H\u2082O) e a nuclea\u00E7\u00E3o cristalina regida por",
                                ' ',
                                React.createElement("strong", { className: "font-mono text-amber-300 font-semibold" }, renderChemicalNotation(activeStage.kpsLabel)),
                                ".")),
                        React.createElement("div", { className: "rounded-xl bg-slate-900/80 border border-slate-800/90 p-3" },
                            React.createElement("div", { className: "flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-1" },
                                React.createElement(IconOpenBook, { className: "w-3.5 h-3.5 shrink-0" }),
                                React.createElement("span", null, "Fun\u00E7\u00E3o Did\u00E1tica")),
                            React.createElement("p", { className: "text-[12.5px] text-slate-200 leading-relaxed" }, "Conecta em tempo real o que se v\u00EA no tubo (turva\u00E7\u00E3o, cor e decanta\u00E7\u00E3o) com a organiza\u00E7\u00E3o at\u00F4mica invis\u00EDvel a olho nu."))),
                    React.createElement("div", null,
                        React.createElement("div", { className: "flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2" },
                            React.createElement("span", null, "Esp\u00E9cies na Lente"),
                            React.createElement("span", { className: "text-sky-300" }, activeStage.shortLabel)),
                        React.createElement("div", { className: "grid grid-cols-2 gap-2" }, activeStage.ions.map((ion) => (React.createElement("div", { key: ion.symbol, className: "flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-slate-900/85 border border-slate-800/90" },
                            React.createElement(IconIonSphere, { colorHex: ion.colorHex, className: "w-5 h-5 shrink-0" }),
                            React.createElement("div", { className: "min-w-0" },
                                React.createElement("div", { className: "flex items-center gap-1.5" },
                                    React.createElement("span", { className: "text-xs font-mono font-bold text-white leading-none" }, ion.symbol),
                                    React.createElement("span", { className: "text-[10px] font-mono text-sky-300/90" }, getIonRoleLabel(ion.role))),
                                React.createElement("div", { className: "text-[11px] text-slate-300 truncate mt-0.5" }, ion.name)))))))),
                React.createElement("div", { className: "px-4 py-2 border-t border-slate-800/90 bg-[#0C1628] text-[11px] font-mono text-sky-200/90 shrink-0" }, renderChemicalNotation(lensPhaseExplanation.footerStatus))))),
        React.createElement("div", { className: "relative z-10 shrink-0 w-full flex flex-col items-center bg-gradient-to-t from-[#060A11]/98 via-[#060A11]/86 to-transparent pt-6 pb-3.5 px-4 pointer-events-none marcha-bottom-bar" },
            cobaltFilterEnabled &&
                showCobaltButton &&
                (isPoemMode
                    ? !poemDirectives?.cue.useCobaltGlass
                    : !(activeStage.groupNumber === 5 && metrics.phaseIndex === 3)) && (React.createElement("div", { "data-testid": "cobalt-filter-notice", className: "mb-2 px-3.5 py-1 rounded-lg bg-indigo-950/95 border border-indigo-400/55 text-[11px] font-mono text-indigo-100 text-center shadow-lg" }, "Vidro de cobalto ativo: atenua o amarelo do Na (~589 nm) e facilita a observação do violeta do K (~404 nm).")),
            React.createElement("section", { "aria-label": isPoemMode
                    ? 'Versos do Poema da Marcha dos Cátions e Nota Química'
                    : 'Legendas Educativas e Equação Química', className: "w-full max-w-4xl text-center mb-2.5 px-3 marcha-subtitle-section", style: { textShadow: '0 2px 10px rgba(4, 7, 14, 0.96)' } }, isPoemMode && poemDirectives ? (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-mono mb-1" },
                    React.createElement("span", { className: "text-amber-300 font-semibold" },
                        "Estrofe ",
                        activeStanza.roman,
                        " de VI"),
                    React.createElement("span", { className: "text-slate-600", "aria-hidden": "true" }, "\u00B7"),
                    React.createElement("span", { className: "text-sky-300" }, renderChemicalNotation(poemDirectives.cue.chemicalEquation))),
                React.createElement("blockquote", { "data-testid": "poem-verse-subtitle", className: "font-display italic text-[16px] md:text-[19px] text-amber-50 font-semibold leading-snug tracking-wide" }, groupVersesIntoCouplets(poemDirectives.cue.verses).map((pair, idx) => (React.createElement("span", { key: idx, className: "block" },
                    pair[0],
                    pair[1] && (React.createElement(React.Fragment, null,
                        React.createElement("span", { className: "mx-2 text-amber-400/65 not-italic font-sans text-xs" }, "/"),
                        pair[1])))))),
                !dockCollapsed && (React.createElement("p", { className: "text-xs text-slate-300/90 mt-1 leading-relaxed marcha-subtitle-secondary" }, renderChemicalNotation(poemDirectives.cue.chemicalNote))))) : (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs font-mono mb-1" },
                    React.createElement("span", { className: "text-amber-300 font-semibold" }, metrics.activeCue.phaseTitle),
                    React.createElement("span", { className: "text-slate-600", "aria-hidden": "true" }, "\u00B7"),
                    React.createElement("span", { className: "text-sky-300" }, renderChemicalNotation(metrics.activeCue.chemicalEquation))),
                React.createElement("p", { "data-testid": "narration-subtitle", className: "text-sm md:text-[15px] text-slate-50 font-medium leading-relaxed marcha-subtitle-primary" }, metrics.activeCue.narrationText),
                !dockCollapsed && (React.createElement("p", { className: "text-xs text-slate-300/90 mt-1 leading-relaxed marcha-subtitle-secondary" }, renderChemicalNotation(metrics.activeCue.molecularMechanism)))))),
            React.createElement("div", { ref: menuContainerRef, className: "pointer-events-auto relative flex items-center justify-center marcha-dock-wrap" }, dockCollapsed ? (React.createElement("button", { type: "button", onClick: onToggleDockCollapsed, "aria-expanded": false, className: "flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B111E]/95 border border-slate-700/80 text-xs font-medium text-slate-200 hover:text-white hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 marcha-expand-btn" },
                React.createElement(IconEye, { className: "w-3.5 h-3.5 text-sky-400" }),
                React.createElement("span", null, "Mostrar Controles"))) : (React.createElement(React.Fragment, null,
                openMenu === 'speed' && (React.createElement("div", { role: "menu", "data-testid": "speed-menu", "aria-label": "Velocidade de Reprodu\u00E7\u00E3o", className: "absolute bottom-14 right-32 w-44 rounded-xl bg-[#0B111E] border border-slate-700/90 p-1.5 shadow-2xl space-y-0.5 marcha-popover" },
                    React.createElement("div", { className: "flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400" },
                        React.createElement(IconSpeedDial, { className: "w-3 h-3 text-sky-400" }),
                        React.createElement("span", null, "Velocidade")),
                    PLAYBACK_SPEED_OPTIONS.map((spd) => {
                        const active = playbackSpeed === spd;
                        return (React.createElement("button", { key: spd, type: "button", role: "menuitemradio", "aria-checked": active, onClick: () => {
                                onChangePlaybackSpeed(spd);
                                setOpenMenu(null);
                            }, className: `w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${active
                                ? 'bg-sky-400 text-slate-950 font-semibold'
                                : 'text-slate-200 hover:bg-slate-800 hover:text-white'}` },
                            React.createElement("span", null, formatSpeedLabel(spd)),
                            React.createElement("span", { className: "flex items-center gap-1" },
                                spd === 1 && (React.createElement("span", { className: `text-[10px] font-sans ${active ? 'text-slate-900' : 'text-slate-400'}` }, "Normal")),
                                active && React.createElement(IconCheck, { className: "w-3.5 h-3.5" }))));
                    }))),
                openMenu === 'flame' && showFlamePickerInLivre && (React.createElement("div", { role: "menu", "data-testid": "flame-element-menu", "aria-label": "Selecionar C\u00E1tion no Teste de Chama", className: "absolute bottom-14 right-44 w-64 rounded-xl bg-[#0B111E] border border-slate-700/90 p-1.5 shadow-2xl space-y-0.5 marcha-popover" },
                    React.createElement("div", { className: "flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400" },
                        React.createElement(IconBunsenFlame, { className: "w-3 h-3 text-amber-400" }),
                        React.createElement("span", null, "Sais no Teste de Chama")),
                    React.createElement("button", { type: "button", role: "menuitemradio", "aria-checked": selectedFlameElement === 'auto', onClick: () => {
                            onSelectFlameElement('auto');
                            setOpenMenu(null);
                        }, className: `w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${selectedFlameElement === 'auto'
                            ? 'bg-amber-400 text-slate-950 font-semibold'
                            : 'text-slate-200 hover:bg-slate-800 hover:text-white'}` },
                        React.createElement("span", { className: "flex items-center gap-2" },
                            React.createElement(IconSpectrumPrism, { className: "w-3.5 h-3.5 shrink-0" }),
                            React.createElement("span", null, "Autom\u00E1tico (Todos)")),
                        React.createElement("span", { className: `text-[10px] font-mono ${selectedFlameElement === 'auto' ? 'text-slate-900' : 'text-slate-400'}` }, "7 c\u00E1tions")),
                    FLAME_TEST_ELEMENTS.map((el) => {
                        const active = selectedFlameElement === el.id;
                        return (React.createElement("button", { key: el.id, type: "button", role: "menuitemradio", "data-testid": `flame-option-${el.id}`, "aria-checked": active, onClick: () => {
                                onSelectFlameElement(el.id);
                                setOpenMenu(null);
                            }, className: `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${active
                                ? 'bg-slate-800 text-white font-semibold border border-amber-400/70'
                                : 'border border-transparent text-slate-200 hover:bg-slate-800/80 hover:text-white'}` },
                            React.createElement("span", { className: "flex items-center gap-2 min-w-0" },
                                React.createElement(IconIonSphere, { colorHex: el.colorHex, className: "w-3.5 h-3.5 shrink-0" }),
                                React.createElement("span", { className: "font-mono font-semibold" }, el.symbol),
                                React.createElement("span", { className: "text-[11px] text-slate-300 truncate" }, el.colorNamePt)),
                            React.createElement("span", { className: "flex items-center gap-1 text-[10px] font-mono text-slate-400 shrink-0" },
                                React.createElement("span", null, el.wavelength),
                                active && React.createElement(IconCheck, { className: "w-3 h-3 text-amber-400" }))));
                    }))),
                openMenu === 'camera' && (React.createElement("div", { role: "menu", "data-testid": "camera-menu", "aria-label": "\u00C2ngulos de C\u00E2mera", className: "absolute bottom-14 right-20 w-48 rounded-xl bg-[#0B111E] border border-slate-700/90 p-1.5 shadow-2xl space-y-0.5 marcha-popover" },
                    React.createElement("div", { className: "flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400" },
                        React.createElement(IconCameraLens, { className: "w-3 h-3 text-sky-400" }),
                        React.createElement("span", null, "\u00C2ngulos de C\u00E2mera")),
                    CAMERA_PRESETS.map((preset) => {
                        const active = cameraPreset === preset.id;
                        const PresetIcon = preset.Icon;
                        return (React.createElement("button", { key: preset.id, type: "button", role: "menuitem", onClick: () => {
                                onChangeCameraPreset(preset.id);
                                setOpenMenu(null);
                            }, className: `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${active
                                ? 'bg-sky-400 text-slate-950 font-semibold'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'}` },
                            React.createElement("span", { className: "flex items-center gap-2" },
                                React.createElement(PresetIcon, { className: "w-3.5 h-3.5 shrink-0" }),
                                React.createElement("span", null, preset.label)),
                            active && React.createElement(IconCheck, { className: "w-3.5 h-3.5 shrink-0" })));
                    }))),
                openMenu === 'options' && (React.createElement("div", { role: "menu", "data-testid": "options-menu", "aria-label": "Op\u00E7\u00F5es da Simula\u00E7\u00E3o", className: "absolute bottom-14 right-4 w-64 rounded-xl bg-[#0B111E] border border-slate-700/90 p-2 shadow-2xl space-y-1 marcha-popover" },
                    React.createElement("div", { className: "flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400" },
                        React.createElement(IconSliders, { className: "w-3 h-3 text-sky-400" }),
                        React.createElement("span", null, "Op\u00E7\u00F5es da Simula\u00E7\u00E3o")),
                    !isPoemMode && (React.createElement("button", { type: "button", role: "menuitemcheckbox", "aria-checked": autoAdvance, onClick: onToggleAutoAdvance, className: "w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-slate-800 transition-colors" },
                        React.createElement("span", { className: "flex items-center gap-2" },
                            React.createElement(IconRepeatFlow, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }),
                            React.createElement("span", null, "Marcha Cont\u00EDnua")),
                        React.createElement("span", { className: `font-mono ${autoAdvance ? 'text-emerald-400' : 'text-slate-500'}` }, autoAdvance ? 'Ativa' : 'Manual'))),
                    React.createElement("button", { type: "button", role: "menuitemcheckbox", "aria-checked": dofEnabled, onClick: onToggleDof, className: "w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-slate-800 transition-colors" },
                        React.createElement("span", { className: "flex items-center gap-2" },
                            React.createElement(IconApertureDof, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }),
                            React.createElement("span", null, "Desfoque \u00D3ptico (DoF)")),
                        React.createElement("span", { className: `font-mono ${dofEnabled ? 'text-sky-400' : 'text-slate-500'}` }, dofEnabled ? 'Ativo' : 'Desligado')),
                    React.createElement("button", { type: "button", role: "menuitemcheckbox", "aria-checked": soundEnabled, onClick: onToggleSound, className: "w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-slate-800 transition-colors" },
                        React.createElement("span", { className: "flex items-center gap-2" },
                            React.createElement(IconSoundWave, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }),
                            React.createElement("span", null, "Efeitos Sonoros Lab")),
                        React.createElement("span", { className: `font-mono ${soundEnabled ? 'text-sky-400' : 'text-slate-500'}` }, soundEnabled ? 'Ligado' : 'Mudo')),
                    React.createElement("button", { type: "button", role: "menuitem", onClick: () => {
                            onResetStage();
                            setOpenMenu(null);
                        }, className: "w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-slate-800 transition-colors" },
                        React.createElement("span", { className: "flex items-center gap-2" },
                            React.createElement(IconReset, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }),
                            React.createElement("span", null, isPoemMode ? 'Reiniciar Estrofe Atual' : 'Reiniciar Etapa Atual'))))),
                React.createElement("div", { className: "flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-xl bg-[#0B111E]/95 border border-slate-800/90 shadow-2xl max-w-[97vw] marcha-dock" },
                    React.createElement("div", { className: "flex items-center gap-1 shrink-0" },
                        React.createElement("button", { type: "button", onClick: onPrevStage, "aria-label": isPoemMode ? 'Estrofe Anterior' : 'Grupo Anterior', className: "p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors" },
                            React.createElement(IconPrev, { className: "w-4 h-4" })),
                        React.createElement("button", { type: "button", onClick: onTogglePlay, "aria-label": isPlaying ? 'Pausar Animação' : 'Reproduzir Animação', className: `p-2 rounded-lg text-slate-950 transition-colors ${isPoemMode
                                ? 'bg-amber-400 hover:bg-amber-300'
                                : 'bg-sky-400 hover:bg-sky-300'}` }, isPlaying ? React.createElement(IconPause, { className: "w-4 h-4" }) : React.createElement(IconPlay, { className: "w-4 h-4" })),
                        React.createElement("button", { type: "button", onClick: onNextStage, "aria-label": isPoemMode ? 'Próxima Estrofe' : 'Próximo Grupo', className: "p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors" },
                            React.createElement(IconNext, { className: "w-4 h-4" }))),
                    React.createElement("div", { className: "flex items-center gap-2 w-24 sm:w-40 md:w-48 px-1 shrink-0 marcha-slider-wrap" },
                        React.createElement("label", { htmlFor: "reaction-progress-slider", className: "sr-only" }, isPoemMode ? 'Progresso da Estrofe' : 'Progresso da Reação'),
                        React.createElement("input", { id: "reaction-progress-slider", type: "range", min: 0, max: 100, value: progressPercent, onChange: (e) => onScrubProgress(Number(e.target.value) / 100), className: `w-full cursor-pointer h-1 bg-slate-700 rounded-lg marcha-slider ${isPoemMode ? 'accent-amber-400' : 'accent-sky-400'}` }),
                        React.createElement("span", { className: "text-[11px] font-mono text-slate-400 tabular-nums w-8 text-right shrink-0" },
                            progressPercent,
                            "%")),
                    React.createElement("div", { className: "h-5 w-px bg-slate-800 hidden sm:block", "aria-hidden": "true" }),
                    isPoemMode ? (React.createElement("button", { type: "button", "data-testid": "poem-sheet-btn", onClick: onTogglePoemSheet, "aria-pressed": poemSheetOpen, className: `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${poemSheetOpen
                            ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                            : 'bg-amber-500/12 border-amber-500/35 text-amber-300 hover:bg-amber-500/22 hover:text-white'}` },
                        React.createElement(IconOpenBook, { className: "w-3.5 h-3.5" }),
                        React.createElement("span", null, "Poema Completo"))) : (React.createElement("button", { type: "button", onClick: onInjectReagentBoost, className: "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0" },
                        React.createElement(IconPipetteDrop, { className: "w-3.5 h-3.5" }),
                        React.createElement("span", null, "Gotejar"))),
                    React.createElement("button", { type: "button", "data-testid": "molecular-lens-btn", onClick: onToggleMolecularLens, "aria-pressed": molecularLensOpen, className: `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${molecularLensOpen
                            ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                            : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white'}` },
                        React.createElement(IconMolecularLens, { className: "w-3.5 h-3.5" }),
                        React.createElement("span", { className: "hidden sm:inline" }, "Lente 3D")),
                    showFlamePickerInLivre && (React.createElement("button", { type: "button", "data-testid": "flame-selector-btn", onClick: () => setOpenMenu((m) => (m === 'flame' ? null : 'flame')), "aria-expanded": openMenu === 'flame', "aria-label": "Selecionar Sal no Teste de Chama", className: `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${openMenu === 'flame' || selectedFlameElement !== 'auto'
                            ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                            : 'bg-slate-900/80 border-amber-500/35 text-amber-300 hover:bg-amber-950/40 hover:text-white'}` },
                        React.createElement(IconBunsenFlame, { className: "w-3.5 h-3.5" }),
                        React.createElement("span", { className: "hidden md:inline font-mono" }, activeFlameSpec ? activeFlameSpec.symbol : 'Sais (7)'))),
                    showCobaltButton && (React.createElement("button", { type: "button", "data-testid": "cobalt-filter-btn", onClick: onToggleCobaltFilter, "aria-pressed": cobaltFilterEnabled, className: `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${cobaltFilterEnabled
                            ? 'bg-indigo-600/40 border-indigo-400 text-indigo-100'
                            : 'bg-slate-900/80 border-indigo-500/40 text-indigo-300 hover:bg-indigo-950/60 hover:text-white'}` },
                        React.createElement(IconCobaltGlass, { className: "w-3.5 h-3.5" }),
                        React.createElement("span", { className: "hidden lg:inline" }, "Vidro de Cobalto"))),
                    React.createElement("button", { type: "button", "data-testid": "speed-selector-btn", onClick: () => setOpenMenu((m) => (m === 'speed' ? null : 'speed')), "aria-haspopup": "menu", "aria-expanded": openMenu === 'speed', "aria-label": `Velocidade: ${formatSpeedLabel(playbackSpeed)}`, className: `flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 ${playbackSpeed > 1 || openMenu === 'speed'
                            ? 'bg-sky-500/18 border-sky-400/60 text-sky-200'
                            : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white'}` },
                        React.createElement(IconSpeedDial, { className: "w-3.5 h-3.5 text-sky-400" }),
                        React.createElement("span", null, formatSpeedLabel(playbackSpeed))),
                    React.createElement("button", { type: "button", onClick: () => setOpenMenu((m) => (m === 'camera' ? null : 'camera')), "aria-haspopup": "menu", "aria-expanded": openMenu === 'camera', "aria-label": `Câmera: ${activeCameraLabel}`, className: `flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${openMenu === 'camera'
                            ? 'bg-slate-800 border-slate-600 text-white'
                            : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white'}` },
                        React.createElement(IconCameraLens, { className: "w-3.5 h-3.5 text-sky-400" }),
                        React.createElement("span", { className: "hidden lg:inline" }, activeCameraLabel)),
                    React.createElement("button", { type: "button", onClick: onToggleVoice, "aria-pressed": voiceEnabled, "aria-label": voiceEnabled ? 'Desativar Narração por Voz' : 'Ativar Narração por Voz', className: `p-1.5 rounded-lg border transition-colors ${voiceEnabled
                            ? 'bg-slate-800/80 border-slate-700 text-sky-300'
                            : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'}` }, voiceEnabled ? React.createElement(IconVolumeOn, { className: "w-4 h-4" }) : React.createElement(IconVolumeOff, { className: "w-4 h-4" })),
                    React.createElement("button", { type: "button", "data-testid": "more-options-btn", onClick: () => setOpenMenu((m) => (m === 'options' ? null : 'options')), "aria-haspopup": "menu", "aria-expanded": openMenu === 'options', "aria-label": "Mais Op\u00E7\u00F5es", className: "p-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white transition-colors" },
                        React.createElement(IconSliders, { className: "w-4 h-4" })),
                    React.createElement("button", { type: "button", onClick: () => {
                            setOpenMenu(null);
                            onToggleDockCollapsed();
                        }, "aria-label": "Modo Cinema (Ocultar Controles)", className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors" },
                        React.createElement(IconEyeOff, { className: "w-4 h-4" })))))))));
};
