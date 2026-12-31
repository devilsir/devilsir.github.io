import { getCueIndexForProgress, GROUP5_TUBE_END_PROGRESS, FIRST_DROP_IMPACT_PROGRESS } from './marchaData.js';
import { getPoemSceneDirectives, POEM_STANZAS } from './poemaData.js';

export function getLensPhaseIndex(stage, progress, poemDirectives = null) {
    if (!poemDirectives) return getCueIndexForProgress(stage, progress);
    if (stage.groupNumber !== 5) return poemDirectives.tubeProgress < FIRST_DROP_IMPACT_PROGRESS ? 0 : poemDirectives.tubeProgress < 0.68 ? 1 : 2;
    if (poemDirectives.isFlameCue) {
        const target = poemDirectives.cue.flameTarget;
        return target === 'Na' ? 2 : target === 'K' ? 3 : 4;
    }
    const tubeProgress = Math.min(GROUP5_TUBE_END_PROGRESS - 0.0001, poemDirectives.tubeProgress * GROUP5_TUBE_END_PROGRESS);
    return getCueIndexForProgress(stage, tubeProgress);
}

export function getLensPhaseTargets(stage, stanza = null) {
    const fractions = stage.groupNumber === 5 ? [0.35, 0.73, 0.60, 0.60, 0.14] : [0.5, 0.83, 0.81];
    const freeTargets = stage.cues.map((cue, i) => cue.startProgress + (cue.endProgress - cue.startProgress) * fractions[i]);
    if (!stanza) return freeTargets.map(progress => ({ progress, stanzaId: null }));
    const targets = stage.cues.map(() => null);
    const scores = stage.cues.map(() => Infinity);
    const sameGroup = [stanza, ...POEM_STANZAS.filter(other => other.id !== stanza.id && other.mappedStageId === stage.id)];
    for (const candidate of sameGroup) {
        for (const cue of candidate.cues) {
            for (let i = 0; i < 64; i++) {
                const local = (i + 0.5) / 64;
                const progress = cue.startProgress + (cue.endProgress - cue.startProgress) * local;
                const directives = getPoemSceneDirectives(candidate.id, progress, null);
                const phase = getLensPhaseIndex(stage, progress, directives);
                const desiredTube = stage.groupNumber === 5 ? freeTargets[phase] / GROUP5_TUBE_END_PROGRESS : freeTargets[phase];
                const score = (candidate.id === stanza.id ? 0 : 2) + (directives.isFlameCue && stage.groupNumber === 5
                    ? Math.abs(local - 0.60)
                    : Math.abs(directives.tubeProgress - desiredTube));
                if (score < scores[phase]) {
                    scores[phase] = score;
                    targets[phase] = { progress, stanzaId: candidate.id };
                }
            }
        }
    }
    return targets;
}
