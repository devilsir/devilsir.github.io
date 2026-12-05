import {ChessPiece,GLASSWARE_THEMES} from './pieces.mjs';
import {StudioEnvironment} from './studio.mjs';
import React, { StrictMode, useState, useEffect, useRef, useMemo } from '../vendor/esm/165657ceb040a70fb178.mjs';
    import { createRoot } from '../vendor/esm/c2bf345ca787d044f7c8.mjs';
    import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from '../vendor/esm/a704dae695af8191e215.mjs';
    import { MeshPhysicalMaterial, MeshStandardMaterial, Group, DoubleSide } from '../vendor/esm/f81291fe84ec02e0ba5d.mjs';
    import { Canvas, useFrame } from '../vendor/esm/a8accaddd22d9ad368dd.mjs';
    import { OrbitControls, Environment, ContactShadows, Text, Billboard } from '../vendor/esm/93921314bcf8d5e5d189.mjs';
    import { Chess } from '../vendor/esm/d46699019a86e2da6d3d.mjs';

    const WORKER_CHESS_URL = new URL("../vendor/esm/d46699019a86e2da6d3d.mjs", import.meta.url).href;
const WORKER_SOURCE = "import { Chess } from '" + WORKER_CHESS_URL + "';\n// Chess piece evaluation tables and minimax implementation\n\n// Piece values\nconst PIECE_VALUES = {\n    p: 100,\n    n: 320,\n    b: 330,\n    r: 500,\n    q: 900,\n    k: 20000,\n};\n// Simplified Piece-Square Tables (PST) for positional evaluation\n// These give bonuses to pieces on certain squares (center control, development, etc.)\nconst PST_PAWN = [\n    [0, 0, 0, 0, 0, 0, 0, 0],\n    [50, 50, 50, 50, 50, 50, 50, 50],\n    [10, 10, 20, 30, 30, 20, 10, 10],\n    [5, 5, 10, 25, 25, 10, 5, 5],\n    [0, 0, 0, 20, 20, 0, 0, 0],\n    [5, -5, -10, 0, 0, -10, -5, 5],\n    [5, 10, 10, -20, -20, 10, 10, 5],\n    [0, 0, 0, 0, 0, 0, 0, 0]\n];\nconst PST_KNIGHT = [\n    [-50, -40, -30, -30, -30, -30, -40, -50],\n    [-40, -20, 0, 0, 0, 0, -20, -40],\n    [-30, 0, 10, 15, 15, 10, 0, -30],\n    [-30, 5, 15, 20, 20, 15, 5, -30],\n    [-30, 0, 15, 20, 20, 15, 0, -30],\n    [-30, 5, 10, 15, 15, 10, 5, -30],\n    [-40, -20, 0, 5, 5, 0, -20, -40],\n    [-50, -40, -30, -30, -30, -30, -40, -50]\n];\nfunction evaluateBoard(chess) {\n    let totalEvaluation = 0;\n    const board = chess.board();\n    for (let r = 0; r < 8; r++) {\n        for (let c = 0; c < 8; c++) {\n            const piece = board[r][c];\n            if (piece) {\n                const val = PIECE_VALUES[piece.type];\n                let pstScore = 0;\n                // Add positional score based on piece and color\n                const rankPST = piece.color === 'w' ? r : 7 - r;\n                if (piece.type === 'p')\n                    pstScore = PST_PAWN[rankPST][c];\n                else if (piece.type === 'n')\n                    pstScore = PST_KNIGHT[rankPST][c];\n                // Keep it simplified for others to save compute, could add them if needed\n                const score = val + pstScore;\n                totalEvaluation += piece.color === 'w' ? score : -score;\n            }\n        }\n    }\n    return totalEvaluation;\n}\nfunction minimax(chess, depth, alpha, beta, isMaximizingPlayer) {\n    if (depth === 0) {\n        return evaluateBoard(chess);\n    }\n    const moves = chess.moves({ verbose: true });\n    if (moves.length === 0) {\n        if (chess.isCheckmate()) {\n            return isMaximizingPlayer ? -99999 : 99999;\n        }\n        return 0; // Stalemate\n    }\n    // Move ordering: put captures first to improve alpha-beta pruning\n    moves.sort((a, b) => {\n        let scoreA = a.captured ? PIECE_VALUES[a.captured] : 0;\n        let scoreB = b.captured ? PIECE_VALUES[b.captured] : 0;\n        return scoreB - scoreA;\n    });\n    if (isMaximizingPlayer) {\n        let bestVal = -Infinity;\n        for (const move of moves) {\n            chess.move(move);\n            const val = minimax(chess, depth - 1, alpha, beta, !isMaximizingPlayer);\n            chess.undo();\n            bestVal = Math.max(bestVal, val);\n            alpha = Math.max(alpha, bestVal);\n            if (beta <= alpha) {\n                break;\n            }\n        }\n        return bestVal;\n    }\n    else {\n        let bestVal = Infinity;\n        for (const move of moves) {\n            chess.move(move);\n            const val = minimax(chess, depth - 1, alpha, beta, !isMaximizingPlayer);\n            chess.undo();\n            bestVal = Math.min(bestVal, val);\n            beta = Math.min(beta, bestVal);\n            if (beta <= alpha) {\n                break;\n            }\n        }\n        return bestVal;\n    }\n}\nfunction getBestMove(fen, difficulty) {\n    const chess = new Chess(fen);\n    const moves = chess.moves({ verbose: true });\n    if (moves.length === 0)\n        return null;\n    // Difficulty Mapping\n    // Facil: Pick a random move, sometimes evaluating 1 depth.\n    if (difficulty === 'Fácil') {\n        if (Math.random() > 0.5) {\n            return moves[Math.floor(Math.random() * moves.length)].san;\n        }\n        // else depth 1\n        return calculateBest(chess, moves, 1);\n    }\n    // Medio: Depth 2\n    else if (difficulty === 'Médio') {\n        return calculateBest(chess, moves, 2);\n    }\n    // Dificil: Depth 3\n    else if (difficulty === 'Difícil') {\n        return calculateBest(chess, moves, 3);\n    }\n    // Profissional: Depth 4 (will take up to a few seconds in JS)\n    else {\n        return calculateBest(chess, moves, 4);\n    }\n}\nfunction calculateBest(chess, moves, depth) {\n    let bestMove = null;\n    let bestValue = chess.turn() === 'w' ? -Infinity : Infinity;\n    // Sort moves for better pruning\n    moves.sort((a, b) => {\n        return (b.captured ? 1 : 0) - (a.captured ? 1 : 0);\n    });\n    for (const move of moves) {\n        chess.move(move);\n        const boardValue = minimax(chess, depth - 1, -Infinity, Infinity, chess.turn() === 'w');\n        chess.undo();\n        if (chess.turn() === 'w') {\n            if (boardValue > bestValue) {\n                bestValue = boardValue;\n                bestMove = move;\n            }\n        }\n        else {\n            if (boardValue < bestValue) {\n                bestValue = boardValue;\n                bestMove = move;\n            }\n        }\n    }\n    return (bestMove || moves[Math.floor(Math.random() * moves.length)]).san;\n}\nself.onmessage = (e) => {\n    const { fen, difficulty } = e.data;\n    try {\n        const bestMove = getBestMove(fen, difficulty);\n        self.postMessage({ bestMove });\n    }\n    catch (err) {\n        self.postMessage({ bestMove: null, error: err });\n    }\n};";
    const AI_WORKER_URL = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }));

    const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
function ChessBoardFloor({ onSquareClick, highlightedSquares }) {
    const squares = [];
    // Tiled board layout
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const isLight = (rank + file) % 2 !== 0;
            const squareName = `${FILES[file]}${8 - rank}`;
            const highlighted = highlightedSquares.includes(squareName);
            // Centered coordinates:
            // a1 is (-3.5, -3.5), h8 is (3.5, 3.5)
            const x = file - 3.5;
            const z = rank - 3.5;
            // Lab tile theme: White and dark gray tiles
            let color = isLight ? '#e2e2e2' : '#333333';
            if (highlighted) {
                color = isLight ? '#aadaaa' : '#5a8a5a'; // Highlight valid moves with green tint
            }
            squares.push(_jsxs("mesh", { position: [x, -0.05, z], rotation: [-Math.PI / 2, 0, 0], onClick: (e) => {
                    e.stopPropagation();
                    onSquareClick(squareName);
                }, children: [_jsx("planeGeometry", { args: [1, 1] }), _jsx("meshStandardMaterial", { color: color })] }, squareName));
        }
    }
    return (_jsxs("group", { children: [squares, _jsxs("mesh", { position: [0, -0.3, 0], receiveShadow: true, children: [_jsx("boxGeometry", { args: [8.4, 0.4, 8.4] }), _jsx("meshStandardMaterial", { color: "#1f1f1f" })] })] }));
}
// Convert Square to 3D position
function squareToPos(sq) {
    const file = FILES.indexOf(sq[0]);
    const rank = 8 - parseInt(sq[1], 10);
    return [file - 3.5, 0, rank - 3.5];
}

    const playGlassClink = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext)
            return;
        const ctx = new AudioContext();
        // Main high-pitch "tink"
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        // Second oscillator for complex harmonic
        const osc2 = ctx.createOscillator();
        const gainNode2 = ctx.createGain();
        // White noise for the clatter
        const bufferSize = ctx.sampleRate * 0.1; // 100ms
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.value = 5000;
        const noiseGain = ctx.createGain();
        // 1. Setup Tink
        osc.type = 'sine';
        osc.frequency.setValueAtTime(3000 + Math.random() * 500, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        // 2. Setup Harmonic
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(5000 + Math.random() * 400, ctx.currentTime);
        gainNode2.gain.setValueAtTime(0.5, ctx.currentTime);
        gainNode2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc2.connect(gainNode2);
        gainNode2.connect(ctx.destination);
        // 3. Setup Noise click
        noiseGain.gain.setValueAtTime(0.2, ctx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        // Play
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.1);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.08);
        noise.start(ctx.currentTime);
    }
    catch (e) {
        console.warn("Audio context failed", e);
    }
};
const playClickSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext)
            return;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);
    }
    catch (e) { }
};
const playGlassBreakSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext)
            return;
        const ctx = new AudioContext();
        const bufferSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 3000;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.6, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(ctx.currentTime);
    }
    catch (e) { }
};
const playVictorySound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext)
            return;
        const ctx = new AudioContext();
        const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
            gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + i * 0.1 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + i * 0.1);
            osc.stop(ctx.currentTime + i * 0.1 + 0.5);
        });
    }
    catch (e) { }
};

    // Chess piece evaluation tables and minimax implementation

// Piece values
const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000,
};
// Simplified Piece-Square Tables (PST) for positional evaluation
// These give bonuses to pieces on certain squares (center control, development, etc.)
const PST_PAWN = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 25, 25, 10, 5, 5],
    [0, 0, 0, 20, 20, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0]
];
const PST_KNIGHT = [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50]
];
function evaluateBoard(chess) {
    let totalEvaluation = 0;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece) {
                const val = PIECE_VALUES[piece.type];
                let pstScore = 0;
                // Add positional score based on piece and color
                const rankPST = piece.color === 'w' ? r : 7 - r;
                if (piece.type === 'p')
                    pstScore = PST_PAWN[rankPST][c];
                else if (piece.type === 'n')
                    pstScore = PST_KNIGHT[rankPST][c];
                // Keep it simplified for others to save compute, could add them if needed
                const score = val + pstScore;
                totalEvaluation += piece.color === 'w' ? score : -score;
            }
        }
    }
    return totalEvaluation;
}
function minimax(chess, depth, alpha, beta, isMaximizingPlayer) {
    if (depth === 0) {
        return evaluateBoard(chess);
    }
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0) {
        if (chess.isCheckmate()) {
            return isMaximizingPlayer ? -99999 : 99999;
        }
        return 0; // Stalemate
    }
    // Move ordering: put captures first to improve alpha-beta pruning
    moves.sort((a, b) => {
        let scoreA = a.captured ? PIECE_VALUES[a.captured] : 0;
        let scoreB = b.captured ? PIECE_VALUES[b.captured] : 0;
        return scoreB - scoreA;
    });
    if (isMaximizingPlayer) {
        let bestVal = -Infinity;
        for (const move of moves) {
            chess.move(move);
            const val = minimax(chess, depth - 1, alpha, beta, !isMaximizingPlayer);
            chess.undo();
            bestVal = Math.max(bestVal, val);
            alpha = Math.max(alpha, bestVal);
            if (beta <= alpha) {
                break;
            }
        }
        return bestVal;
    }
    else {
        let bestVal = Infinity;
        for (const move of moves) {
            chess.move(move);
            const val = minimax(chess, depth - 1, alpha, beta, !isMaximizingPlayer);
            chess.undo();
            bestVal = Math.min(bestVal, val);
            beta = Math.min(beta, bestVal);
            if (beta <= alpha) {
                break;
            }
        }
        return bestVal;
    }
}
function getBestMove(fen, difficulty) {
    const chess = new Chess(fen);
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0)
        return null;
    // Difficulty Mapping
    // Facil: Pick a random move, sometimes evaluating 1 depth.
    if (difficulty === 'Fácil') {
        if (Math.random() > 0.5) {
            return moves[Math.floor(Math.random() * moves.length)].san;
        }
        // else depth 1
        return calculateBest(chess, moves, 1);
    }
    // Medio: Depth 2
    else if (difficulty === 'Médio') {
        return calculateBest(chess, moves, 2);
    }
    // Dificil: Depth 3
    else if (difficulty === 'Difícil') {
        return calculateBest(chess, moves, 3);
    }
    // Profissional: Depth 4 (will take up to a few seconds in JS)
    else {
        return calculateBest(chess, moves, 4);
    }
}
function calculateBest(chess, moves, depth) {
    let bestMove = null;
    let bestValue = chess.turn() === 'w' ? -Infinity : Infinity;
    // Sort moves for better pruning
    moves.sort((a, b) => {
        return (b.captured ? 1 : 0) - (a.captured ? 1 : 0);
    });
    for (const move of moves) {
        chess.move(move);
        const boardValue = minimax(chess, depth - 1, -Infinity, Infinity, chess.turn() === 'w');
        chess.undo();
        if (chess.turn() === 'w') {
            if (boardValue > bestValue) {
                bestValue = boardValue;
                bestMove = move;
            }
        }
        else {
            if (boardValue < bestValue) {
                bestValue = boardValue;
                bestMove = move;
            }
        }
    }
    return (bestMove || moves[Math.floor(Math.random() * moves.length)]).san;
}

const CHESS_VOICE_PIECES = {
    p: 'Peão',
    r: 'Torre',
    n: 'Cavalo',
    b: 'Bispo',
    q: 'Rainha',
    k: 'Rei'
};
function chessVoiceGlassware(theme, type) {
    const name = GLASSWARE_THEMES[theme]?.[type]?.name || 'Vidraria';
    return String(name).replace(/\s*\([^)]*\)\s*$/, '').trim();
}
function chessVoicePieceData(chess, theme, square, piece, extra) {
    const data = Object.assign({
        type: piece?.type || '',
        color: piece?.color || '',
        pieceName: CHESS_VOICE_PIECES[piece?.type] || 'Peça',
        glassware: chessVoiceGlassware(theme, piece?.type),
        square
    }, extra || {});
    return data;
}
function chessVoiceFindKing(chess, theme, color) {
    const board = chess.board();
    for (let r = 0; r < 8; r += 1) {
        for (let c = 0; c < 8; c += 1) {
            const piece = board[r][c];
            if (piece && piece.type === 'k' && piece.color === color) {
                const square = `${['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'][c]}${8 - r}`;
                return chessVoicePieceData(chess, theme, square, piece);
            }
        }
    }
    return null;
}
function chessVoiceFenForTurn(chess, color) {
    const parts = chess.fen().split(' ');
    parts[1] = color;
    parts[3] = '-';
    return parts.join(' ');
}
function chessVoiceCaptureCard(theme, type) {
    const item = GLASSWARE_THEMES[theme]?.[type] || null;
    return {
        title: 'Vidraria Capturada!',
        name: item?.name || 'Vidraria',
        heading: 'Uso em Laboratório',
        desc: item?.desc || 'Descrição não encontrada.'
    };
}
function chessVoiceCaptureMovesForColor(chess, theme, color) {
    try {
        const probe = new Chess(chessVoiceFenForTurn(chess, color));
        return probe.moves({ verbose: true }).filter(move => move.captured).map(move => {
            const capturedSquare = move.flags && move.flags.includes('e') ? move.to[0] + move.from[1] : move.to;
            const attackerPiece = chess.get(move.from) || { type: move.piece, color };
            const targetPiece = chess.get(capturedSquare) || { type: move.captured, color: color === 'w' ? 'b' : 'w' };
            return {
                from: move.from,
                to: capturedSquare,
                attacker: chessVoicePieceData(chess, theme, move.from, attackerPiece),
                target: chessVoicePieceData(chess, theme, capturedSquare, targetPiece)
            };
        });
    } catch (error) {
        return [];
    }
}
function chessVoiceTacticalState(chess, theme, includeEmpty = false) {
    return {
        includeEmpty,
        enemyThreats: chessVoiceCaptureMovesForColor(chess, theme, 'b'),
        allyCaptures: chessVoiceCaptureMovesForColor(chess, theme, 'w')
    };
}
function chessVoiceEmit(detail) {
    try {
        const type = detail?.type || detail?.action || '';
        if (type === 'select') {
            const piece = detail.piece || {};
            const options = (detail.options || []).map(v => String(v || '').toUpperCase()).join(', ') || 'nenhuma opção disponível';
            window.__simoensChessVoiceCurrentSelectionText = `Selecionado: ${piece.pieceName || 'Peça'}, ${piece.glassware || 'vidraria não identificada'}, ${String(piece.square || '').toUpperCase()}. Opções: ${options}.`;
        } else if (type === 'move' || type === 'capture' || (type === 'status' && (detail.status === 'reset' || detail.status === 'cancel'))) {
            window.__simoensChessVoiceCurrentSelectionText = '';
        }
        window.dispatchEvent(new CustomEvent('simoens-chess-voice', { detail }));
    } catch (error) {}
}
function chessVoiceController() {
    return window.SiMoEnsChessVoice && typeof window.SiMoEnsChessVoice.isActive === 'function' ? window.SiMoEnsChessVoice : null;
}
function chessVoiceIsActive() {
    const voice = chessVoiceController();
    return !!(voice && voice.isActive());
}
function chessVoiceRunAfterSpeech(detail, callback) {
    const voice = chessVoiceController();
    if (voice && voice.isActive() && typeof voice.runAfterSpeech === 'function') {
        voice.runAfterSpeech(detail || '', callback);
        return true;
    }
    callback();
    return false;
}
function chessVoiceAfterCurrentSpeech(callback) {
    const voice = chessVoiceController();
    if (voice && voice.isActive() && typeof voice.runAfterSpeech === 'function') {
        voice.runAfterSpeech('', callback);
        return true;
    }
    callback();
    return false;
}
function chessVoiceMoveActionMessage(chess, theme, move) {
    const movingPiece = chess.get(move.from);
    const moving = chessVoicePieceData(chess, theme, move.from, movingPiece || { type: move.piece, color: chess.turn() }, { from: move.from, to: move.to });
    let capturedSquare = move.to;
    if (move.flags && move.flags.includes('e')) capturedSquare = move.to[0] + move.from[1];
    const capturedPiece = move.captured ? chess.get(capturedSquare) || { type: move.captured, color: moving.color === 'w' ? 'b' : 'w' } : null;
    const from = String(move.from || '').toUpperCase();
    const to = String(move.to || '').toUpperCase();
    if (capturedPiece) {
        const captured = chessVoicePieceData(chess, theme, capturedSquare, capturedPiece);
        return 'Ação escolhida: ' + moving.pieceName + ', ' + moving.glassware + ', de ' + from + ' para ' + to + '. Vai capturar ' + captured.pieceName + ', ' + captured.glassware + ' em ' + String(capturedSquare).toUpperCase() + '.';
    }
    return 'Ação escolhida: mover ' + moving.pieceName + ', ' + moving.glassware + ', de ' + from + ' para ' + to + '.';
}
function chessVoiceMoveDetail(chess, theme, result, capturedSquare) {
    const movingPiece = { type: result.piece, color: result.color };
    const capturedPiece = result.captured ? { type: result.captured, color: result.color === 'w' ? 'b' : 'w' } : null;
    return {
        type: result.captured ? 'capture' : 'move',
        from: result.from,
        to: result.to,
        turn: chess.turn(),
        check: chess.inCheck(),
        checkmate: chess.isCheckmate(),
        inCheckColor: chess.inCheck() ? chess.turn() : '',
        moving: chessVoicePieceData(chess, theme, result.to, movingPiece, { from: result.from, to: result.to }),
        captured: capturedPiece ? chessVoicePieceData(chess, theme, capturedSquare || result.to, capturedPiece) : null,
        captureCard: capturedPiece ? chessVoiceCaptureCard(theme, result.captured) : null,
        tactical: chessVoiceTacticalState(chess, theme, false),
        kings: {
            w: chessVoiceFindKing(chess, theme, 'w'),
            b: chessVoiceFindKing(chess, theme, 'b')
        }
    };
}
function chessVoiceSelectDetail(chess, theme, square, piece, moves) {
    return {
        type: 'select',
        piece: chessVoicePieceData(chess, theme, square, piece),
        options: (moves || []).map(m => m.to),
        tactical: chessVoiceTacticalState(chess, theme, false),
        kings: {
            w: chessVoiceFindKing(chess, theme, 'w'),
            b: chessVoiceFindKing(chess, theme, 'b')
        }
    };
}
function App() {
    const [chess] = useState(() => new Chess());
    const [fen, setFen] = useState(chess.fen());
    const [selectedSquare, setSelectedSquare] = useState(null);
    const [validMoves, setValidMoves] = useState([]);
    const [difficulty, setDifficulty] = useState('Fácil');
    const [theme, setTheme] = useState(1);
    const [isEngineThinking, setIsEngineThinking] = useState(false);
    const [gameOver, setGameOver] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(true);
    const [capturedPieces, setCapturedPieces] = useState([]);
    const [isAnimatingCapture, setIsAnimatingCapture] = useState(false);
    const [capturePopup, setCapturePopup] = useState(null);
    const aiMoveQueuedRef = useRef(false);
    const voiceActionPendingRef = useRef(false);
    const workerRef = useRef(null);
    // Initialize the AI worker
    useEffect(() => {
        workerRef.current = new Worker(AI_WORKER_URL, { type: 'module' });
        workerRef.current.onmessage = (e) => {
            const { bestMove, error } = e.data;
            if (error) {
                console.error('AI Error:', error);
                setIsEngineThinking(false);
                return;
            }
            if (bestMove) {
                chessVoiceAfterCurrentSpeech(() => {
                    executeMove(bestMove);
                    chessVoiceAfterCurrentSpeech(() => {
                        setIsEngineThinking(false);
                    });
                });
                return;
            }
            setIsEngineThinking(false);
        };
        return () => {
            workerRef.current?.terminate();
        };
    }, [chess]);
    // Handle deferred AI move
    const triggerAIMove = () => {
        if (aiMoveQueuedRef.current && chess.turn() === 'b' && !chess.isGameOver()) {
            const sendMoveRequest = () => {
                if (!aiMoveQueuedRef.current || chess.turn() !== 'b' || chess.isGameOver()) return;
                aiMoveQueuedRef.current = false;
                workerRef.current?.postMessage({
                    fen: chess.fen(),
                    difficulty
                });
            };
            chessVoiceAfterCurrentSpeech(sendMoveRequest);
        }
    };
    // Trigger whenever popup is closed (if AI move is pending)
    useEffect(() => {
        if (!capturePopup && aiMoveQueuedRef.current) {
            triggerAIMove();
        }
    }, [capturePopup]);
    // Clean up captured animations over time
    useEffect(() => {
        const interval = setInterval(() => {
            setCapturedPieces(prev => prev.filter(p => Date.now() - p.timestamp < 4500));
        }, 1000);
        return () => clearInterval(interval);
    }, []);
    const checkGameOver = () => {
        if (chess.isCheckmate()) {
            setGameOver(`Xeque-mate! ${chess.turn() === 'w' ? 'Azuis' : 'Verdes'} vencem.`);
            playVictorySound();
        }
        else if (chess.isDraw()) {
            setGameOver('Empate!');
        }
        else if (chess.isStalemate()) {
            setGameOver('Stalemate!');
        }
        else {
            setGameOver('');
        }
    };
    const executeMove = (moveInput) => {
        try {
            const result = chess.move(moveInput);
            let capPos = result.to;
            if (result.captured) {
                playGlassBreakSound();
                setIsAnimatingCapture(true);
                setTimeout(() => setIsAnimatingCapture(false), 3500);
                if (result.flags.includes('e')) {
                    // Adjust for En Passant
                    capPos = (result.to[0] + result.from[1]);
                }
                setCapturedPieces(prev => [...prev, {
                        id: Math.random().toString(),
                        type: result.captured,
                        team: result.color === 'w' ? 'b' : 'w',
                        position: squareToPos(capPos),
                        timestamp: Date.now()
                    }]);
                // Delay the popup so user can see it break first
                setTimeout(() => {
                    setCapturePopup({ type: result.captured, team: result.color === 'w' ? 'b' : 'w', card: chessVoiceCaptureCard(theme, result.captured) });
                }, 1200);
            }
            else {
                playGlassClink();
            }
            const voiceDetail = chessVoiceMoveDetail(chess, theme, result, result.captured ? capPos : result.to);
            setFen(chess.fen());
            setSelectedSquare(null);
            setValidMoves([]);
            chessVoiceEmit(voiceDetail);
            checkGameOver();
            if (chess.history().length === 1 || chess.history().length === 2) {
                setIsMenuOpen(false); // Hide menu organically when match starts
            }
            return result;
        }
        catch (e) {
            console.error("Move error:", e);
            return null;
        }
    };
    const handleSquareClick = (square) => {
        if (voiceActionPendingRef.current) {
            return;
        }
        playClickSound();
        if (isEngineThinking || chess.turn() === 'b' || gameOver || isAnimatingCapture) {
            if (!chessVoiceIsActive()) {
                chessVoiceEmit({ type: 'status', status: 'blocked', message: isEngineThinking || chess.turn() === 'b' ? 'Aguarde. Movimento da máquina em andamento.' : 'Aguarde a animação atual terminar.' });
            }
            return;
        }
        if (selectedSquare) {
            // Trying to move
            const move = validMoves.find((m) => m.to === square);
            if (move) {
                let moveAlreadyExecuted = false;
                const runMove = () => {
                    if (moveAlreadyExecuted) return;
                    moveAlreadyExecuted = true;
                    const result = executeMove(move);
                    voiceActionPendingRef.current = false;
                    if (result && !chess.isGameOver()) {
                        setIsEngineThinking(true);
                        aiMoveQueuedRef.current = true;
                        if (!result.captured) {
                            const delay = chessVoiceIsActive() ? 650 : 1500;
                            setTimeout(() => {
                                triggerAIMove();
                            }, delay);
                        }
                    }
                };
                if (chessVoiceIsActive()) {
                    voiceActionPendingRef.current = true;
                    const pendingWatchdog = setTimeout(() => {
                        if (voiceActionPendingRef.current) {
                            runMove();
                        }
                    }, 18000);
                    chessVoiceRunAfterSpeech(chessVoiceMoveActionMessage(chess, theme, move), () => {
                        clearTimeout(pendingWatchdog);
                        runMove();
                    });
                } else {
                    runMove();
                }
            }
            else {
                // Did we click another piece of ours?
                const piece = chess.get(square);
                if (piece && piece.color === 'w') {
                    const moves = chess.moves({ square, verbose: true });
                    setSelectedSquare(square);
                    setValidMoves(moves);
                    chessVoiceEmit(chessVoiceSelectDetail(chess, theme, square, piece, moves));
                }
                else {
                    setSelectedSquare(null);
                    setValidMoves([]);
                    chessVoiceEmit({ type: 'status', status: piece ? 'invalid' : 'cancel', message: piece ? 'Esta peça pertence ao inimigo. Selecione uma peça branca.' : 'Seleção cancelada.' });
                }
            }
        }
        else {
            // Select piece
            const piece = chess.get(square);
            if (piece && piece.color === 'w') {
                const moves = chess.moves({ square, verbose: true });
                setSelectedSquare(square);
                setValidMoves(moves);
                chessVoiceEmit(chessVoiceSelectDetail(chess, theme, square, piece, moves));
            }
            else if (piece) {
                chessVoiceEmit({ type: 'status', status: 'invalid', message: 'Esta peça pertence ao inimigo. Selecione uma peça branca.' });
            }
        }
    };
    const resetGame = () => {
        chess.reset();
        setFen(chess.fen());
        setSelectedSquare(null);
        setValidMoves([]);
        setCapturedPieces([]);
        setGameOver('');
        setIsEngineThinking(false);
        voiceActionPendingRef.current = false;
        setIsMenuOpen(true);
        chessVoiceEmit({ type: 'status', status: 'reset' });
    };
    const gameHistory = chess.history();
    const historyPairs = [];
    for (let i = 0; i < gameHistory.length; i += 2) {
        historyPairs.push({ w: gameHistory[i], b: gameHistory[i + 1] });
    }
    // Convert board state to workable array and include stable IDs for items so they animate correctly when moved
    const pieces = useMemo(() => {
        const p = [];
        const board = chess.board();
        // Warning: for flawless animations, pieces need permanent IDs.
        // For simplicity, using position-content ID here works well enough for simple interpolation.
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = board[r][c];
                if (piece) {
                    const sq = `${['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'][c]}${8 - r}`;
                    p.push(_jsx(ChessPiece, { type: piece.type, team: piece.color, position: squareToPos(sq), onClick: () => handleSquareClick(sq), isHighlighted: selectedSquare === sq, themeId: theme }, `${piece.type}-${piece.color}-${sq}`));
                }
            }
        }
        // Add breaking animations
        capturedPieces.forEach(cap => {
            p.push(_jsx(ChessPiece, { type: cap.type, team: cap.team, position: cap.position, isBreaking: true, themeId: theme }, `cap-${cap.id}`));
        });
        return p;
    }, [fen, selectedSquare, handleSquareClick, capturedPieces, theme]);
    return (_jsxs("div", { className: "relative flex flex-col md:flex-row h-screen bg-gray-950 text-white font-sans overflow-hidden", children: [_jsx("button", { onClick: () => setIsMenuOpen(!isMenuOpen), className: "absolute top-4 left-4 z-50 p-3 bg-gray-900 border border-gray-700 rounded-full text-gray-300 hover:text-white hover:bg-gray-800 shadow-xl transition-all", children: _jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("circle", { cx: "12", cy: "12", r: "3" }), _jsx("path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" })] }) }), _jsxs("div", { className: `absolute top-0 left-0 h-full w-full md:w-80 bg-gray-900 border-r border-gray-800 p-6 pt-20 flex flex-col gap-6 z-40 shadow-2xl overflow-hidden transition-transform duration-300 ease-in-out ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`, children: [_jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent", children: "LabChess 3D" }), _jsx("p", { className: "text-gray-400 text-sm mt-1", children: "Qu\u00EDmica Encontra Estrat\u00E9gia" })] }), _jsxs("div", { className: "space-y-4", children: [_jsx("h2", { className: "text-sm uppercase tracking-wider text-gray-500 font-semibold", children: "Kit de Vidraria (Tema)" }), _jsxs("select", { value: theme, onChange: (e) => setTheme(Number(e.target.value)), className: "w-full bg-gray-800 text-white border border-gray-700 rounded-md py-2 px-3 text-sm outline-none focus:border-emerald-500", children: [_jsx("option", { value: 1, children: "1. Cl\u00E1ssica (B\u00E9quer/Erlenmeyer)" }), _jsx("option", { value: 2, children: "2. Anal\u00EDtica Fina (Bureta/Vial)" }), _jsx("option", { value: 3, children: "3. S\u00EDntese/Destila\u00E7\u00E3o (\u00C2mbar/Condensador)" }), _jsx("option", { value: 4, children: "4. Conceitual Premium (Vigreux/Drechsel)" })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsx("h2", { className: "text-sm uppercase tracking-wider text-gray-500 font-semibold", children: "N\u00EDvel da IA" }), _jsx("div", { className: "grid grid-cols-2 gap-2", children: ['Fácil', 'Médio', 'Difícil', 'Profissional'].map((d) => (_jsx("button", { onClick: () => setDifficulty(d), disabled: gameHistory.length > 0 && !gameOver, className: `py-2 px-3 rounded-md text-sm font-medium transition-all ${difficulty === d
                                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/30'
                                        : gameHistory.length > 0 && !gameOver
                                            ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed'
                                            : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'}`, children: d }, d))) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto space-y-4 pr-1", children: [_jsx("h2", { className: "text-sm uppercase tracking-wider text-gray-500 font-semibold", children: "Hist\u00F3rico de Jogadas" }), historyPairs.length === 0 ? (_jsx("div", { className: "text-gray-600 text-sm italic", children: "Nenhuma jogada feita." })) : (_jsx("div", { className: "space-y-1 bg-gray-950 p-2 rounded-lg border border-gray-800 h-40 overflow-y-auto", children: historyPairs.map((pair, idx) => (_jsxs("div", { className: "flex justify-between border-b border-gray-800 last:border-0 py-1 text-sm px-1", children: [_jsxs("span", { className: "text-gray-600 w-6", children: [idx + 1, "."] }), _jsx("span", { className: "text-emerald-400 font-medium flex-1 pl-2", children: pair.w }), _jsx("span", { className: "text-sky-400 font-medium flex-1", children: pair.b || '' })] }, idx))) })), _jsxs("div", { className: "space-y-2 mt-4", children: [_jsx("h2", { className: "text-sm uppercase tracking-wider text-gray-500 font-semibold", children: "Status" }), gameOver ? (_jsx("div", { className: "bg-red-900/30 border border-red-800 rounded-lg p-3 text-red-200", children: _jsx("span", { className: "font-bold text-md", children: gameOver }) })) : (_jsx("div", { className: `rounded-lg p-3 border transition-colors ${isEngineThinking
                                            ? 'bg-cyan-900/30 border-cyan-800 text-cyan-200 animate-pulse'
                                            : isAnimatingCapture
                                                ? 'bg-amber-900/30 border-amber-800 text-amber-200'
                                                : 'bg-green-900/40 border-green-500 text-green-300 shadow-lg shadow-green-900/20'}`, children: isEngineThinking ? 'A Máquina está pensando...' : isAnimatingCapture ? 'Garantindo reações químicas...' : 'Sua vez de jogar (Verdes)' })), chess.inCheck() && !gameOver && (_jsx("div", { className: "bg-yellow-900/30 border border-yellow-800 rounded-lg p-3 text-yellow-200", children: _jsx("span", { className: "font-bold", children: "Aviso: Voc\u00EA est\u00E1 em Xeque!" }) }))] })] }), _jsx("button", { onClick: resetGame, className: "w-full py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg font-bold text-white transition-colors", children: "Reiniciar Partida" }), _jsx("div", { className: "text-xs text-center text-gray-600 space-y-1" })] }), _jsx("div", { className: "flex-1 relative w-full h-full", children: _jsxs(Canvas, { camera: { position: [0, 6, 8], fov: 45 }, children: [_jsx("ambientLight", { intensity: 0.4 }), _jsx("spotLight", { position: [10, 15, 10], angle: 0.3, penumbra: 1, intensity: 2, castShadow: true }), _jsx("pointLight", { position: [-10, 10, -10], intensity: 1, color: "#e0f7fa" }), _jsx(StudioEnvironment, {}), _jsxs("group", { position: [0, -0.5, 0], children: [_jsx(ChessBoardFloor, { onSquareClick: handleSquareClick, highlightedSquares: validMoves.map(m => m.to) }), pieces, gameOver && chess.isCheckmate() && (_jsx(Text, { position: [0, 4, 0], fontSize: 1.5, color: chess.turn() === 'w' ? '#0ea5e9' : '#10b981', anchorX: "center", anchorY: "middle", outlineWidth: 0.05, outlineColor: "#ffffff", depthOffset: -1, rotation: [-Math.PI / 6, 0, 0], children: "VIT\u00D3RIA" })), _jsx(ContactShadows, { position: [0, -0.29, 0], opacity: 0.5, scale: 15, blur: 2.5, far: 4.5 })] }), _jsx(OrbitControls, { minPolarAngle: 0, maxPolarAngle: Math.PI / 2 - 0.1, minDistance: 4, maxDistance: 15 })] }) }), capturePopup && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4", children: _jsxs("div", { className: "bg-gray-900 border border-gray-700/50 rounded-2xl shadow-2xl p-6 max-w-md w-full relative", children: [_jsxs("div", { className: "text-center mb-4", children: [_jsx("h3", { className: "text-2xl font-bold text-white mb-1", children: "Vidraria Capturada!" }), _jsx("p", { className: "text-emerald-400 font-medium", children: capturePopup.card?.name || GLASSWARE_THEMES[theme]?.[capturePopup.type]?.name || 'Vidraria' })] }), _jsx("div", { className: "h-64 w-full rounded-xl bg-gradient-to-tr from-gray-800 to-gray-900 border border-gray-800 mb-6 overflow-hidden relative shadow-inner", children: _jsxs(Canvas, { camera: { position: [0, 1.5, 3.5], fov: 40 }, children: [_jsx("ambientLight", { intensity: 0.6 }), _jsx("spotLight", { position: [5, 10, 5], angle: 0.3, penumbra: 1, intensity: 2 }), _jsx(StudioEnvironment, {}), _jsx("group", { position: [0, -0.6, 0], children: _jsx(ChessPiece, { type: capturePopup.type, team: capturePopup.team, position: [0, 0, 0], isHighlighted: false, themeId: theme }) }), _jsx(OrbitControls, { autoRotate: true, autoRotateSpeed: 4, enableZoom: false, enablePan: false, maxPolarAngle: Math.PI / 2 + 0.2, minPolarAngle: 0.2 })] }) }), _jsxs("div", { className: "bg-gray-800/60 p-4 rounded-lg mb-6 border border-gray-700", children: [_jsx("h4", { className: "text-xs uppercase tracking-wider text-gray-500 font-bold mb-2", children: "Uso em Laborat\u00F3rio" }), _jsx("p", { className: "text-gray-300 text-sm leading-relaxed", children: capturePopup.card?.desc || GLASSWARE_THEMES[theme]?.[capturePopup.type]?.desc || 'Descrição não encontrada.' })] }), _jsx("button", { onClick: () => setCapturePopup(null), className: "w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-900/30 active:scale-[0.98]", children: "Entendi!" })] }) }))] }));
}

    createRoot(document.getElementById('root')).render(
      _jsx(StrictMode, {
        children: _jsx(App, {})
      })
    );
