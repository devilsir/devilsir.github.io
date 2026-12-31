/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GROUP5_TUBE_END_PROGRESS, GROUP5_COBALT_START_PROGRESS, GROUP5_COBALT_END_PROGRESS, getStageById, getNextStageId, getPreviousStageId, computeSimulationMetrics, advanceProgressWithNarrationLock, } from './chemistry/marchaData.js';
import { getStanzaById, getNextStanzaId, getPreviousStanzaId, advancePoemProgressWithNarrationLock, getPoemSceneDirectives, } from './chemistry/poemaData.js';
import { getLensPhaseIndex, getLensPhaseTargets } from './chemistry/lensNavigation.js';
import { LabScene3D } from './components/LabScene3D.js';
import { CinematicOverlay } from './components/CinematicOverlay.js?v=20261231-lente';
import { AnalyticalGuideModal } from './components/AnalyticalGuideModal.js';
import { labAudio } from './utils/audioNarrator.js';
const STAGE_TO_STANZA_ID = {
    'grupo-1': 'estrofe-1',
    'grupo-2': 'estrofe-3',
    'grupo-3': 'estrofe-4',
    'grupo-4': 'estrofe-5',
    'grupo-5': 'estrofe-6',
};
function isTouchMobileDevice() {
    if (typeof window === 'undefined')
        return false;
    const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    return coarse || mobileUa || (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024);
}
export default function App() {
    const [appMode, setAppMode] = useState('livre');
    // Modo Livre state
    const [activeStageId, setActiveStageId] = useState('grupo-1');
    const [progress, setProgress] = useState(0.02);
    // Modo Poema state
    const [activeStanzaId, setActiveStanzaId] = useState('estrofe-1');
    const [poemProgress, setPoemProgress] = useState(0.02);
    const [poemSheetOpen, setPoemSheetOpen] = useState(false);
    // Shared playback, audio & camera controls
    const [isPlaying, setIsPlaying] = useState(true);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [autoAdvance, setAutoAdvance] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [cameraPreset, setCameraPreset] = useState('cinema');
    const [molecularLensOpen, setMolecularLensOpen] = useState(false);
    const [cobaltFilterOverride, setCobaltFilterOverride] = useState(null);
    const [selectedFlameElement, setSelectedFlameElement] = useState('auto');
    const [dofEnabled, setDofEnabled] = useState(() => !isTouchMobileDevice());
    const [dockCollapsed, setDockCollapsed] = useState(false);
    const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
    // Sobe a cada recomeço pedido pela pessoa, para a fala da fase atual tocar de novo mesmo sem trocar de fase
    const [recomecos, setRecomecos] = useState(0);
    const activeStanza = useMemo(() => getStanzaById(activeStanzaId), [activeStanzaId]);
    const poemDirectives = useMemo(() => appMode === 'poema'
        ? getPoemSceneDirectives(activeStanzaId, poemProgress, cobaltFilterOverride)
        : null, [appMode, activeStanzaId, poemProgress, cobaltFilterOverride]);
    const effectiveStageId = appMode === 'poema' && poemDirectives ? poemDirectives.mappedStageId : activeStageId;
    const activeStage = useMemo(() => getStageById(effectiveStageId), [effectiveStageId]);
    const effectiveProgressForMetrics = appMode === 'poema' && poemDirectives ? poemDirectives.tubeProgress : progress;
    const metrics = useMemo(() => computeSimulationMetrics(activeStage, effectiveProgressForMetrics), [activeStage, effectiveProgressForMetrics]);
    const lensPhaseIndex = getLensPhaseIndex(activeStage, progress, poemDirectives);
    const lensPhaseTargets = useMemo(() => getLensPhaseTargets(activeStage, appMode === 'poema' ? activeStanza : null), [activeStage, appMode, activeStanza]);
    // Automatic Cobalt Blue Glass activation (Group V Phase 4 in Livre, or K+ lilac verse in Poema)
    const autoCobaltActive = appMode === 'poema' && poemDirectives
        ? Boolean(poemDirectives.cue.useCobaltGlass)
        : activeStage.groupNumber === 5 &&
            (selectedFlameElement === 'auto'
                ? progress >= GROUP5_COBALT_START_PROGRESS && progress < GROUP5_COBALT_END_PROGRESS
                : selectedFlameElement === 'K');
    const cobaltFilterEnabled = cobaltFilterOverride !== null ? cobaltFilterOverride : autoCobaltActive;
    // Sync playback rate with Portuguese audio narrator
    useEffect(() => {
        labAudio.setPlaybackRate(playbackSpeed);
    }, [playbackSpeed]);
    // Auto-follow scripted camera preset & reset manual cobalt override when poem verse changes
    const activePoemCueId = poemDirectives?.cue.id ?? '';
    const activePoemCueCamera = poemDirectives?.cameraPreset ?? null;
    useEffect(() => {
        if (appMode === 'poema' && activePoemCueCamera) {
            setCobaltFilterOverride(null);
            if (!molecularLensOpen) {
                setCameraPreset(activePoemCueCamera);
            }
        }
    }, [appMode, activePoemCueId, activePoemCueCamera, molecularLensOpen]);
    // Reset manual cobalt override whenever crossing into Phase 4 or Phase 5 in Modo Livre
    useEffect(() => {
        if (appMode === 'livre' &&
            activeStage.groupNumber === 5 &&
            (metrics.phaseIndex === 3 || metrics.phaseIndex === 4)) {
            setCobaltFilterOverride(null);
        }
    }, [appMode, activeStage.groupNumber, metrics.phaseIndex]);
    // Sync data attributes on body for accessibility/verification checks
    useEffect(() => {
        document.body.setAttribute('data-state', isPlaying ? 'playing' : 'paused');
        document.body.setAttribute('data-mode', appMode);
        document.body.setAttribute('data-stage', effectiveStageId);
        document.body.setAttribute('data-stanza', activeStanzaId);
        document.body.setAttribute('data-speed', String(playbackSpeed));
    }, [isPlaying, appMode, effectiveStageId, activeStanzaId, playbackSpeed]);
    // Trigger Portuguese voice narration whenever active subtitle cue or poem verse changes
    useEffect(() => {
        if (!voiceEnabled || !isPlaying)
            return;
        if (appMode === 'poema' && poemDirectives) {
            const cueKey = `poem-${poemDirectives.cue.id}`;
            labAudio.speakNarration(cueKey, poemDirectives.cue.narrationText);
        }
        else {
            const cueKey = `livre-${activeStage.id}-phase-${metrics.phaseIndex}`;
            labAudio.speakNarration(cueKey, metrics.activeCue.narrationText);
        }
    }, [
        appMode,
        poemDirectives?.cue.id,
        poemDirectives?.cue.narrationText,
        activeStage.id,
        metrics.phaseIndex,
        metrics.activeCue.narrationText,
        voiceEnabled,
        isPlaying,
        recomecos,
    ]);
    // Advance timeline smoothly (for Modo Livre OR Modo Poema), holding softly at boundaries until narration completes
    useEffect(() => {
        if (!isPlaying)
            return;
        const intervalMs = 100;
        const timer = window.setInterval(() => {
            if (typeof document !== 'undefined' && document.hidden)
                return;
            const isSpeaking = voiceEnabled && labAudio.isCurrentlySpeaking();
            if (appMode === 'poema') {
                setPoemProgress((prev) => {
                    const delta = (intervalMs / 1000 / activeStanza.durationSeconds) * playbackSpeed;
                    const { nextProgress, reachedStanzaEnd } = advancePoemProgressWithNarrationLock(activeStanza, prev, delta, isSpeaking);
                    if (reachedStanzaEnd) {
                        const isFinalStanza = activeStanza.id === 'estrofe-6';
                        if (!isFinalStanza) {
                            const nextStanzaId = getNextStanzaId(activeStanza.id);
                            setActiveStanzaId(nextStanzaId);
                            setCobaltFilterOverride(null);
                            labAudio.playCrystalChime();
                            return 0.0;
                        }
                        else {
                            // Stop cleanly at 100% of Estrofe VI — never reset/loop automatically!
                            setIsPlaying(false);
                            return 1.0;
                        }
                    }
                    return nextProgress;
                });
                return;
            }
            setProgress((prev) => {
                const delta = (intervalMs / 1000 / activeStage.durationSeconds) * playbackSpeed;
                const { nextProgress, reachedStageEnd } = advanceProgressWithNarrationLock(activeStage, prev, delta, isSpeaking);
                if (reachedStageEnd) {
                    const isFinalStage = activeStage.id === 'grupo-5';
                    if (autoAdvance && !isFinalStage) {
                        const nextId = getNextStageId(activeStage.id);
                        const nextStage = getStageById(nextId);
                        setActiveStageId(nextId);
                        setCameraPreset(nextStage.defaultCameraPreset);
                        setMolecularLensOpen(nextStage.defaultCameraPreset === 'molecular');
                        setCobaltFilterOverride(null);
                        setSelectedFlameElement('auto');
                        labAudio.playCrystalChime();
                        return 0.0;
                    }
                    else {
                        // Stop cleanly at 100% — never reset or loop automatically!
                        setIsPlaying(false);
                        return 1.0;
                    }
                }
                return nextProgress;
            });
        }, intervalMs);
        return () => window.clearInterval(timer);
    }, [isPlaying, appMode, activeStanza, activeStage, autoAdvance, voiceEnabled, playbackSpeed]);
    const handleChangeAppMode = useCallback((nextMode) => {
        if (nextMode === appMode)
            return;
        labAudio.markUserGesture();
        labAudio.stopSpeech(true);
        setCobaltFilterOverride(null);
        setAppMode(nextMode);
        setIsPlaying(true);
        labAudio.playCrystalChime();
        if (nextMode === 'poema') {
            setMolecularLensOpen(false);
            const startProg = poemProgress >= 0.99 ? 0.02 : poemProgress;
            const startStanza = poemProgress >= 0.99 && activeStanzaId === 'estrofe-6' ? 'estrofe-1' : activeStanzaId;
            setActiveStanzaId(startStanza);
            setPoemProgress(startProg);
            const dir = getPoemSceneDirectives(startStanza, startProg, null);
            setCameraPreset(dir.cameraPreset);
        }
        else {
            setPoemSheetOpen(false);
            const target = getStageById(activeStageId);
            setCameraPreset(target.defaultCameraPreset);
            setMolecularLensOpen(target.defaultCameraPreset === 'molecular');
        }
    }, [appMode, activeStanzaId, poemProgress, activeStageId]);
    const handleSelectStage = useCallback((stageId) => {
        labAudio.markUserGesture();
        labAudio.stopSpeech(true);
        setRecomecos((n) => n + 1);
        if (appMode === 'poema') {
            const mappedStanzaId = STAGE_TO_STANZA_ID[stageId] ?? 'estrofe-1';
            setActiveStanzaId(mappedStanzaId);
            setPoemProgress(0.02);
            setIsPlaying(true);
            setCobaltFilterOverride(null);
            const dir = getPoemSceneDirectives(mappedStanzaId, 0.02, null);
            setCameraPreset(dir.cameraPreset);
            setMolecularLensOpen(false);
            labAudio.playCrystalChime();
            return;
        }
        const target = getStageById(stageId);
        setActiveStageId(target.id);
        setProgress(0.02);
        setIsPlaying(true);
        setCameraPreset(target.defaultCameraPreset);
        setMolecularLensOpen(target.defaultCameraPreset === 'molecular');
        setCobaltFilterOverride(null);
        setSelectedFlameElement('auto');
        labAudio.playCrystalChime();
    }, [appMode]);
    const handleSelectStanza = useCallback((stanzaId, initialProgress = 0.02) => {
        labAudio.markUserGesture();
        labAudio.stopSpeech(true);
        setRecomecos((n) => n + 1);
        const target = getStanzaById(stanzaId);
        setActiveStanzaId(target.id);
        setPoemProgress(initialProgress);
        setIsPlaying(true);
        setCobaltFilterOverride(null);
        const dir = getPoemSceneDirectives(target.id, initialProgress, null);
        setCameraPreset(dir.cameraPreset);
        setMolecularLensOpen(false);
        labAudio.playCrystalChime();
    }, []);
    const handlePrev = useCallback(() => {
        if (appMode === 'poema') {
            handleSelectStanza(getPreviousStanzaId(activeStanzaId));
        }
        else {
            handleSelectStage(getPreviousStageId(activeStageId));
        }
    }, [appMode, activeStanzaId, activeStageId, handleSelectStanza, handleSelectStage]);
    const handleNext = useCallback(() => {
        if (appMode === 'poema') {
            handleSelectStanza(getNextStanzaId(activeStanzaId));
        }
        else {
            handleSelectStage(getNextStageId(activeStageId));
        }
    }, [appMode, activeStanzaId, activeStageId, handleSelectStanza, handleSelectStage]);
    const handleTogglePlay = useCallback(() => {
        labAudio.markUserGesture();
        setIsPlaying((prev) => {
            if (prev) {
                labAudio.stopSpeech(true);
                return false;
            }
            if (appMode === 'poema') {
                setPoemProgress((cur) => {
                    if (cur >= 0.999) {
                        if (activeStanzaId === 'estrofe-6') {
                            setActiveStanzaId('estrofe-1');
                        }
                        return 0.0;
                    }
                    return cur;
                });
            }
            else {
                setProgress((cur) => (cur >= 0.999 ? 0.0 : cur));
            }
            return true;
        });
    }, [appMode, activeStanzaId]);
    // Keyboard shortcuts
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }
            if (e.code === 'Space') {
                e.preventDefault();
                handleTogglePlay();
            }
            else if (e.key === 'h' || e.key === 'H') {
                setDockCollapsed((c) => !c);
            }
            else if (e.key === 'm' || e.key === 'M') {
                setMolecularLensOpen((m) => !m);
            }
            else if (e.key === 'ArrowRight') {
                handleNext();
            }
            else if (e.key === 'ArrowLeft') {
                handlePrev();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleNext, handlePrev, handleTogglePlay]);
    const handleScrubProgress = useCallback((val) => {
        setCobaltFilterOverride(null);
        if (appMode === 'poema') {
            setPoemProgress(val);
        }
        else {
            setProgress(val);
        }
    }, [appMode]);
    const handleSelectLensPhase = useCallback((phase) => {
        const target = lensPhaseTargets[phase];
        if (!target || !Number.isFinite(target.progress)) return;
        labAudio.markUserGesture();
        labAudio.stopSpeech(true);
        setIsPlaying(false);
        setCobaltFilterOverride(null);
        setRecomecos((n) => n + 1);
        if (appMode === 'poema') {
            if (target.stanzaId && target.stanzaId !== activeStanzaId) setActiveStanzaId(target.stanzaId);
            setPoemProgress(target.progress);
        }
        else {
            setSelectedFlameElement('auto');
            setProgress(target.progress);
        }
        setMolecularLensOpen(true);
        setCameraPreset('molecular');
    }, [appMode, activeStanzaId, lensPhaseTargets]);
    const handleInjectReagentBoost = useCallback(() => {
        labAudio.playDropSound();
        labAudio.playBubbleSound();
        setIsPlaying(true);
        if (appMode === 'poema') {
            setPoemProgress((prev) => Math.min(0.98, prev + 0.14));
            return;
        }
        setProgress((prev) => {
            if (activeStage.groupNumber === 5) {
                if (prev < 0.14 || prev >= 0.38)
                    return 0.15;
                return Math.min(0.39, prev + 0.08);
            }
            if (prev < 0.365 || prev >= 0.92)
                return 0.368;
            return Math.min(1.0, prev + 0.14);
        });
    }, [appMode, activeStage.groupNumber]);
    const handleResetCurrent = useCallback(() => {
        labAudio.stopSpeech(true);
        setRecomecos((n) => n + 1);
        setCobaltFilterOverride(null);
        setSelectedFlameElement('auto');
        if (appMode === 'poema') {
            setPoemProgress(0.0);
        }
        else {
            setProgress(0.0);
        }
        setIsPlaying(true);
    }, [appMode]);
    const handleChangeCameraPreset = useCallback((preset) => {
        setCameraPreset(preset);
        setMolecularLensOpen(preset === 'molecular');
    }, []);
    const handleToggleMolecularLens = useCallback(() => {
        setMolecularLensOpen((prev) => {
            const next = !prev;
            if (next) {
                setPoemSheetOpen(false);
                setCameraPreset('molecular');
            }
            else if (cameraPreset === 'molecular') {
                setCameraPreset('macro');
            }
            return next;
        });
    }, [cameraPreset]);
    const handleTogglePoemSheet = useCallback(() => {
        setPoemSheetOpen((prev) => {
            const next = !prev;
            if (next) {
                setMolecularLensOpen(false);
            }
            return next;
        });
    }, []);
    const handleToggleCobaltFilter = useCallback(() => {
        setCobaltFilterOverride((prev) => {
            const currentEffective = prev !== null ? prev : autoCobaltActive;
            return !currentEffective;
        });
    }, [autoCobaltActive]);
    const handleSelectFlameElement = useCallback((element) => {
        setSelectedFlameElement(element);
        setCobaltFilterOverride(null);
        if (element !== 'auto') {
            if (activeStage.groupNumber === 5) {
                if (progress < GROUP5_TUBE_END_PROGRESS || progress > 0.94) {
                    setProgress(element === 'K' ? 0.70 : 0.50);
                }
            }
            else {
                setCameraPreset('bunsen');
                setMolecularLensOpen(false);
            }
        }
    }, [activeStage.groupNumber, progress]);
    const handleToggleVoice = useCallback(() => {
        labAudio.markUserGesture();
        setVoiceEnabled((prev) => {
            const next = !prev;
            labAudio.setVoiceEnabled(next);
            if (next) {
                labAudio.stopSpeech(true);
            }
            return next;
        });
    }, []);
    const handleToggleSound = useCallback(() => {
        labAudio.markUserGesture();
        setSoundEnabled((prev) => {
            const next = !prev;
            labAudio.setSoundEnabled(next);
            return next;
        });
    }, []);
    return (React.createElement("main", { className: "relative w-screen h-screen marcha-root overflow-hidden bg-[#0B0A08] select-none" },
        React.createElement(LabScene3D, { appMode: appMode, poemDirectives: poemDirectives, activeStageId: effectiveStageId, progress: appMode === 'poema' ? poemProgress : progress, isPlaying: isPlaying, playbackSpeed: playbackSpeed, cameraPreset: cameraPreset, molecularLensOpen: molecularLensOpen, cobaltFilterEnabled: cobaltFilterEnabled, cobaltFilterOverride: cobaltFilterOverride, selectedFlameElement: selectedFlameElement, dofEnabled: dofEnabled, onSelectStage: handleSelectStage, onInjectReagentBoost: handleInjectReagentBoost }),
        React.createElement(CinematicOverlay, { appMode: appMode, activeStanza: activeStanza, poemProgress: poemProgress, poemDirectives: poemDirectives, poemSheetOpen: poemSheetOpen, activeStage: activeStage, metrics: metrics, isPlaying: isPlaying, playbackSpeed: playbackSpeed, autoAdvance: autoAdvance, voiceEnabled: voiceEnabled, soundEnabled: soundEnabled, cameraPreset: cameraPreset, molecularLensOpen: molecularLensOpen, lensPhaseIndex: lensPhaseIndex, lensPhaseTargets: lensPhaseTargets, onSelectLensPhase: handleSelectLensPhase, cobaltFilterEnabled: cobaltFilterEnabled, selectedFlameElement: selectedFlameElement, dofEnabled: dofEnabled, dockCollapsed: dockCollapsed, onChangeAppMode: handleChangeAppMode, onSelectStage: handleSelectStage, onSelectStanza: handleSelectStanza, onTogglePoemSheet: handleTogglePoemSheet, onTogglePlay: handleTogglePlay, onChangePlaybackSpeed: setPlaybackSpeed, onPrevStage: handlePrev, onNextStage: handleNext, onScrubProgress: handleScrubProgress, onInjectReagentBoost: handleInjectReagentBoost, onResetStage: handleResetCurrent, onChangeCameraPreset: handleChangeCameraPreset, onToggleMolecularLens: handleToggleMolecularLens, onToggleCobaltFilter: handleToggleCobaltFilter, onSelectFlameElement: handleSelectFlameElement, onToggleDof: () => setDofEnabled((d) => !d), onToggleVoice: handleToggleVoice, onToggleSound: handleToggleSound, onToggleAutoAdvance: () => setAutoAdvance((a) => !a), onToggleDockCollapsed: () => setDockCollapsed((c) => !c), onOpenGuideModal: () => setIsGuideModalOpen(true) }),
        React.createElement(AnalyticalGuideModal, { isOpen: isGuideModalOpen, onClose: () => setIsGuideModalOpen(false), activeStageId: effectiveStageId, onSelectStage: (id) => {
                setAppMode('livre');
                handleSelectStage(id);
            } })));
}
