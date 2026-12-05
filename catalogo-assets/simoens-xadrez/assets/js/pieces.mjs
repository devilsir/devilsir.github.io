import { useRef, useMemo } from '../vendor/esm/165657ceb040a70fb178.mjs';
import { jsx as _jsx, jsxs as _jsxs } from '../vendor/esm/a704dae695af8191e215.mjs';
import { MeshPhysicalMaterial, MeshStandardMaterial, Group, DoubleSide } from '../vendor/esm/f81291fe84ec02e0ba5d.mjs';
import { useFrame } from '../vendor/esm/a8accaddd22d9ad368dd.mjs';

    function ChessPiece({ type, team, position, origin = position, onClick, isHighlighted, isBreaking, themeId = 1 }) {
    const isWhite = team === 'w';
    const groupRef = useRef(null); // The outer translation root
    const pieceRotRef = useRef(null); // The inner rotation root for tipping
    const liquidRef = useRef(null);
    const puddleRef = useRef(null);
    // Create base glass material
    const material = useMemo(() => {
        // Only Frasco de Reagentes (Rooks in Theme 3) should be amber, the rest is standard clear glass.
        const isAmberGlass = themeId === 3 && type === 'r';
        return new MeshPhysicalMaterial({
            transmission: 0,
            opacity: isAmberGlass ? 0.42 : 0.32,
            transparent: true,
            metalness: 0,
            roughness: 0.08,
            ior: 1.45,
            thickness: 0,
            color: isAmberGlass ? '#c96a1a' : (isWhite ? '#f8fafc' : '#d9e2ec'),
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            emissive: isHighlighted ? '#aaffaa' : (isAmberGlass ? '#2b1305' : '#000000'),
            emissiveIntensity: isHighlighted ? 0.4 : (isAmberGlass ? 0.025 : 0),
            side: DoubleSide,
            depthWrite: false,
        });
    }, [isWhite, isHighlighted, isBreaking, themeId, type]);
    // Opaque and vibrant liquid material
    const liquidMat = useMemo(() => {
        const isAmber = themeId === 3 && type === 'r';
        let color = isWhite ? '#10b981' : '#0ea5e9';
        let emissive = isWhite ? '#064e3b' : '#0f172a';
        let opacity = 0.85;
        if (isAmber) {
            // Keep reagent-bottle liquids clearly differentiated by team color, even through amber glass.
            color = isWhite ? '#22c55e' : '#2563eb';
            emissive = isWhite ? '#064e3b' : '#0c4a6e';
            opacity = 0.98;
        }
        return new MeshStandardMaterial({
            color, // Vibrant Green and Deep Sky Blue normally
            transparent: true,
            opacity,
            roughness: 0.2,
            metalness: 0.1,
            side: DoubleSide, // ensure it's fully filled from all angles
            emissive,
            emissiveIntensity: isAmber ? 0.1 : 0.3
        });
    }, [isWhite, isBreaking, themeId, type]);
    useFrame((state, delta) => {
        if (!groupRef.current)
            return;
        if (isBreaking) {
            // Slower breaking: Sink down and fall over sharply
            if (pieceRotRef.current) {
                pieceRotRef.current.position.y -= 0.4 * delta;
                pieceRotRef.current.rotation.x += (Math.PI / 2 - pieceRotRef.current.rotation.x) * 4 * delta;
            }
            // Lock group Y to 0 so the puddle stays exactly on the ground
            groupRef.current.position.y = position[1];
            // FADE OUT COMPLETELY: Smooth fade out over ~3-4 seconds
            material.opacity = Math.max(0, material.opacity - 0.25 * delta);
            liquidMat.opacity = Math.max(0, liquidMat.opacity - 0.25 * delta);
            // Spilling effect using a flat puddle mesh
            if (puddleRef.current) {
                // Grow to a controlled spill radius
                if (puddleRef.current.scale.x < 1.4) {
                    puddleRef.current.scale.x += 3.5 * delta;
                    puddleRef.current.scale.y += 3.5 * delta;
                    puddleRef.current.scale.z += 3.5 * delta;
                }
                // Fade puddle (deliberately slower fade than the piece so we can see the liquid linger)
                // Only start fading when scale has reached almost max
                if (puddleRef.current.material && puddleRef.current.scale.x > 1.2) {
                    puddleRef.current.material.opacity = Math.max(0, puddleRef.current.material.opacity - 0.35 * delta);
                }
            }
            return; // Skip normal lerp
        }
        const dx = (position[0] - groupRef.current.position.x);
        const dy = (position[1] - groupRef.current.position.y);
        const dz = (position[2] - groupRef.current.position.z);
        const distSq = dx * dx + dz * dz;
        // SLOW/GENTLE WALK
        if (distSq > 0.0001) {
            // DRAG-OUT slow walking for majestic movement
            groupRef.current.position.x += dx * 1.5 * delta;
            groupRef.current.position.y += dy * 1.5 * delta;
            groupRef.current.position.z += dz * 1.5 * delta;
            // Setup movement / walking physics
            if (liquidRef.current) {
                const speed = Math.sqrt(distSq);
                // Tilt liquid gently
                liquidRef.current.rotation.x += (dz * 2.5 - liquidRef.current.rotation.x) * 8 * delta;
                liquidRef.current.rotation.z += (-dx * 2.5 - liquidRef.current.rotation.z) * 8 * delta;
                // Sloshing volume
                const wobble = 1 + Math.sin(state.clock.elapsedTime * 20) * speed * 1.2;
                liquidRef.current.scale.y += (wobble - liquidRef.current.scale.y) * 10 * delta;
                // Reset idle scales during walk
                liquidRef.current.scale.x += (1 - liquidRef.current.scale.x) * 10 * delta;
                liquidRef.current.scale.z += (1 - liquidRef.current.scale.z) * 10 * delta;
            }
            // Snap base rotation straight
            groupRef.current.rotation.y += (0 - groupRef.current.rotation.y) * 5 * delta;
        }
        else {
            // IDLE PHASE
            groupRef.current.position.x = position[0];
            groupRef.current.position.z = position[2];
            // Idle hover sway (bobbing up and down)
            if (isHighlighted) {
                groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 6) * 0.08;
            }
            else {
                groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.015;
            }
            // Idle group swaying rotation
            groupRef.current.rotation.y = position[0] * 0.1 + Math.sin(state.clock.elapsedTime * 0.5 + position[2]) * 0.05;
            // Idle bubbling of the liquids to bring it to life
            if (liquidRef.current) {
                liquidRef.current.rotation.x += (0 - liquidRef.current.rotation.x) * 5 * delta;
                liquidRef.current.rotation.z += (0 - liquidRef.current.rotation.z) * 5 * delta;
                // Gentle bubbling effect in all 3 axis
                liquidRef.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 5 + position[0]) * 0.04;
                liquidRef.current.scale.x = 1 + Math.cos(state.clock.elapsedTime * 4 + position[2]) * 0.015;
                liquidRef.current.scale.z = 1 + Math.sin(state.clock.elapsedTime * 4.5 + position[0]) * 0.015;
            }
        }
    });
    return (_jsxs("group", { ref: groupRef, position: origin, children: [_jsxs("group", { ref: pieceRotRef, onClick: (e) => {
                    e.stopPropagation();
                    if (onClick)
                        onClick();
                }, children: [type === 'p' && _jsx(Pawn, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId }), type === 'r' && _jsx(Rook, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId }), type === 'n' && _jsx(Knight, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId }), type === 'b' && _jsx(Bishop, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId }), type === 'q' && _jsx(Queen, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId }), type === 'k' && _jsx(King, { material: material, liquid: liquidMat, liquidRef: liquidRef, themeId: themeId })] }), isHighlighted && !isBreaking && (_jsx(Billboard, { position: [0, 2.4, 0], children: _jsx(Text, { fontSize: 0.25, color: isWhite ? '#10b981' : '#0ea5e9', anchorX: "center", anchorY: "middle", outlineWidth: 0.03, outlineColor: "#000000", textAlign: "center", lineHeight: 1.2, depthOffset: -1, children: GLASSWARE_THEMES[themeId]?.[type]?.name?.replace(" (", "\n(") || 'PEÇA' }) })), isBreaking && (_jsxs("mesh", { ref: puddleRef, position: [0, -0.045, 0], rotation: [-Math.PI / 2, 0, 0], scale: [0.01, 0.01, 0.01], renderOrder: 1, children: [_jsx("circleGeometry", { args: [0.45, 32] }), _jsx("meshStandardMaterial", { color: isWhite ? '#10b981' : '#0ea5e9', transparent: true, opacity: 1.0, depthWrite: false, depthTest: true, roughness: 0.1, metalness: 0.2, emissive: isWhite ? '#064e3b' : '#0f172a', emissiveIntensity: 0.6 })] }))] }));
}
// -- Helpers --
// Graduações (linhas de marcação)
function Graduations({ radius, topRadius, bottomRadius, height, count, startY }) {
    const marks = [];
    for (let i = 0; i < count; i++) {
        const t = count > 1 ? i / (count - 1) : 0;
        const y = startY + t * height;
        const currentRadius = topRadius !== undefined
            ? bottomRadius + t * (topRadius - bottomRadius)
            : radius;
        const isMajor = i % 2 === 0;
        marks.push(_jsxs("mesh", { position: [0, y, 0], rotation: [0, -Math.PI / 2.5, 0], children: [_jsx("cylinderGeometry", { args: [currentRadius + 0.005, currentRadius + 0.005, 0.015, 32, 1, true, 0, isMajor ? 0.8 : 0.4] }), _jsx("meshBasicMaterial", { color: "#000000", side: DoubleSide })] }, i));
    }
    return _jsx("group", { children: marks });
}
// -- Piece Geometries --
// Pawn Variations
function Pawn({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Vial de Amostra (Analítica): Compact, short cylinder with a cap
        return (_jsxs("group", { position: [0, 0.25, 0], children: [_jsx("mesh", { position: [0, -0.2, 0], material: new MeshPhysicalMaterial({ color: '#4a3b32', roughness: 0.9 }), children: _jsx("cylinderGeometry", { args: [0.2, 0.22, 0.1, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.1, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.15, 0.4, 32, 1, false] }) }), _jsx("mesh", { position: [0, 0.35, 0], material: new MeshStandardMaterial({ color: '#1f2937', roughness: 0.7 }), children: _jsx("cylinderGeometry", { args: [0.16, 0.16, 0.1, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, 0.05, 0], children: _jsx("cylinderGeometry", { args: [0.14, 0.14, 0.3, 32] }) }) }), _jsx(Graduations, { radius: 0.15, count: 3, height: 0.2, startY: -0.05 })] }));
    }
    if (themeId === 3) {
        // Tubo de Nessler (Síntese): Taller, flatter bottom, more elongated
        return (_jsxs("group", { position: [0, 0.55, 0], children: [_jsx("mesh", { position: [0, -0.45, 0], material: new MeshPhysicalMaterial({ color: '#4a3b32', roughness: 0.9 }), children: _jsx("cylinderGeometry", { args: [0.2, 0.22, 0.1, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.15, 0], children: _jsx("cylinderGeometry", { args: [0.11, 0.11, 1.0, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.65, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.12, 0.02, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.1, 0.1, 0.7, 32] }) }) }), _jsx(Graduations, { radius: 0.11, count: 1, height: 0, startY: 0.4 })] }));
    }
    if (themeId === 4) {
        // Tubo de Cultura (Conceitual): Conical elongated bottom
        return (_jsxs("group", { position: [0, 0.5, 0], children: [_jsx("mesh", { position: [0, -0.35, 0], material: new MeshPhysicalMaterial({ color: '#4a3b32', roughness: 0.9 }), children: _jsx("cylinderGeometry", { args: [0.2, 0.22, 0.1, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.05, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 0.5, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, -0.3, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.02, 0.2, 32] }) }), _jsx("mesh", { position: [0, 0.35, 0], material: new MeshStandardMaterial({ color: '#eab308' }), children: _jsx("cylinderGeometry", { args: [0.14, 0.14, 0.15, 16] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.11, 0.11, 0.3, 32] }) }), _jsx("mesh", { material: liquid, position: [0, -0.25, 0], children: _jsx("cylinderGeometry", { args: [0.11, 0.02, 0.1, 32] }) })] })] }));
    }
    // Default: Tubo de Ensaio
    return (_jsxs("group", { position: [0, 0.5, 0], children: [_jsx("mesh", { position: [0, -0.45, 0], material: new MeshPhysicalMaterial({ color: '#4a3b32', roughness: 0.9 }), children: _jsx("cylinderGeometry", { args: [0.2, 0.22, 0.1, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.1, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 0.8, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, -0.3, 0], children: _jsx("sphereGeometry", { args: [0.12, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2] }) }), _jsx("mesh", { material: material, position: [0, 0.5, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.13, 0.015, 16, 32] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.11, 0.11, 0.5, 32] }) }), _jsx("mesh", { material: liquid, position: [0, -0.3, 0], children: _jsx("sphereGeometry", { args: [0.11, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2] }) })] }), _jsx(Graduations, { radius: 0.12, count: 4, height: 0.35, startY: -0.1 })] }));
}
// Rook: Béquer Grande
function Rook({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Cristalizador
        return (_jsxs("group", { position: [0, 0.25, 0], children: [_jsx("mesh", { material: material, position: [0, -0.2, 0], children: _jsx("cylinderGeometry", { args: [0.45, 0.45, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.45, 0.45, 0.4, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.2, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.45, 0.015, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.44, 0.44, 0.25, 32] }) }) }), _jsx(Graduations, { radius: 0.45, count: 2, height: 0.15, startY: -0.1 })] }));
    }
    if (themeId === 3) {
        // Frasco de reagente âmbar
        // Corrige a lacuna do vidro conectando o corpo com o topo arredondado.
        return (_jsxs("group", { position: [0, 0.5, 0], children: [_jsx("mesh", { material: material, position: [0, -0.4, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.04, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.78, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.34, 0], children: _jsx("cylinderGeometry", { args: [0.298, 0.298, 0.06, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.35, 0], children: _jsx("sphereGeometry", { args: [0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2] }) }), _jsx("mesh", { material: material, position: [0, 0.5, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.15, 0.3, 32, 1, false] }) }), _jsx("mesh", { position: [0, 0.65, 0], material: new MeshStandardMaterial({ color: '#222222' }), children: _jsx("cylinderGeometry", { args: [0.16, 0.16, 0.08, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.15, 0], children: _jsx("cylinderGeometry", { args: [0.28, 0.28, 0.5, 32] }) }) })] }));
    }
    if (themeId === 4) {
        // Cuba cromatográfica (square/architectural)
        return (_jsxs("group", { position: [0, 0.5, 0], children: [_jsx("mesh", { material: material, position: [0, -0.4, 0], children: _jsx("boxGeometry", { args: [0.5, 0.1, 0.5] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("boxGeometry", { args: [0.5, 0.8, 0.5] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.2, 0], children: _jsx("boxGeometry", { args: [0.48, 0.35, 0.48] }) }) })] }));
    }
    // Default: Bequer
    return (_jsxs("group", { position: [0, 0.5, 0], children: [_jsx("mesh", { material: material, position: [0, -0.4, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.8, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.4, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.3, 0.01, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.1, 0], children: _jsx("cylinderGeometry", { args: [0.29, 0.29, 0.6, 32] }) }) }), _jsx(Graduations, { radius: 0.3, count: 6, height: 0.6, startY: -0.25 })] }));
}
// Knight: Proveta
function Knight({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Pipeta Graduada (fine, tall, tapering to a fine tip at the bottom)
        return (_jsxs("group", { position: [0, 0.7, 0], children: [_jsx("mesh", { material: material, position: [0, 0.1, 0], children: _jsx("cylinderGeometry", { args: [0.07, 0.07, 1.0, 16, 1, false] }) }), _jsx("mesh", { material: material, position: [0, -0.5, 0], children: _jsx("cylinderGeometry", { args: [0.07, 0.02, 0.2, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.1, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.7, 16] }) }) }), _jsx(Graduations, { radius: 0.07, count: 16, height: 0.9, startY: -0.3 })] }));
    }
    if (themeId === 3) {
        // Pipeta Pasteur (refaça a pipeta de pauster: squeezy bulb -> body -> taper -> thin capillary point)
        return (_jsxs("group", { position: [0, 0.1, 0], children: [_jsx("mesh", { material: material, position: [0, 0.25, 0], children: _jsx("cylinderGeometry", { args: [0.02, 0.015, 0.5, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.6, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.02, 0.2, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.9, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.4, 16] }) }), _jsx("mesh", { position: [0, 1.25, 0], material: new MeshPhysicalMaterial({ transmission: 0.8, opacity: 1, roughness: 0.1, color: '#e2e8f0', transparent: true }), children: _jsx("capsuleGeometry", { args: [0.1, 0.2, 16, 16] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, 0.85, 0], children: _jsx("cylinderGeometry", { args: [0.05, 0.05, 0.3, 16] }) }), _jsx("mesh", { material: liquid, position: [0, 0.6, 0], children: _jsx("cylinderGeometry", { args: [0.05, 0.015, 0.2, 16] }) })] })] }));
    }
    if (themeId === 4) {
        // Pipeta Volumétrica (central bulb, pointed tip)
        return (_jsxs("group", { position: [0, 0.7, 0], children: [_jsx("mesh", { material: material, position: [0, 0.4, 0], children: _jsx("cylinderGeometry", { args: [0.04, 0.04, 0.4, 16, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.1, 0], children: _jsx("sphereGeometry", { args: [0.14, 32, 16] }) }), _jsx("mesh", { material: material, position: [0, -0.25, 0], children: _jsx("cylinderGeometry", { args: [0.04, 0.04, 0.5, 16, 1, false] }) }), _jsx("mesh", { material: material, position: [0, -0.6, 0], children: _jsx("cylinderGeometry", { args: [0.04, 0.015, 0.2, 16, 1, false] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, -0.2, 0], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.4, 16] }) }), _jsx("mesh", { material: liquid, position: [0, 0.1, 0], children: _jsx("sphereGeometry", { args: [0.13, 32, 16] }) })] }), _jsx(Graduations, { radius: 0.04, count: 1, height: 0, startY: 0.5 })] }));
    }
    // Default: Proveta
    return (_jsxs("group", { position: [0, 0.65, 0], children: [_jsx("mesh", { material: material, position: [0, -0.6, 0], children: _jsx("cylinderGeometry", { args: [0.25, 0.25, 0.05, 6] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 1.2, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.6, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.125, 0.01, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.15, 0], children: _jsx("cylinderGeometry", { args: [0.11, 0.11, 0.9, 32] }) }) }), _jsx(Graduations, { radius: 0.12, count: 14, height: 0.9, startY: -0.5 })] }));
}
// Bishop: Balão de Fundo Redondo
function Bishop({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Bureta: very fine tip below stopcock
        return (_jsxs("group", { position: [0, 0.75, 0], children: [_jsx("mesh", { material: material, position: [0, 0.1, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 1.0, 16, 1, false] }) }), _jsx("mesh", { position: [0, -0.45, 0], material: new MeshStandardMaterial({ color: '#e5e7eb' }), children: _jsx("boxGeometry", { args: [0.15, 0.04, 0.04] }) }), _jsx("mesh", { position: [-0.08, -0.45, 0], rotation: [0, 0, Math.PI / 2], material: new MeshStandardMaterial({ color: '#ef4444' }), children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.06, 16] }) }), _jsx("mesh", { material: material, position: [0, -0.6, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.015, 0.25, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, 0.1, 0], children: _jsx("cylinderGeometry", { args: [0.05, 0.05, 0.8, 16] }) }) }), _jsx(Graduations, { radius: 0.06, count: 10, height: 0.9, startY: -0.3 })] }));
    }
    if (themeId === 3) {
        // Condensador Liebig (tube inside a tube)
        return (_jsxs("group", { position: [0, 0.7, 0], children: [_jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.15, 0.8, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.05, 0.05, 1.2, 16, 1, false] }) }), _jsx("mesh", { material: material, position: [0.15, -0.3, 0], rotation: [0, 0, Math.PI / 4], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.15, 16] }) }), _jsx("mesh", { material: material, position: [-0.15, 0.3, 0], rotation: [0, 0, Math.PI / 4], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.15, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.04, 0.04, 1.0, 16] }) }) })] }));
    }
    if (themeId === 4) {
        // Condensador Allihn (bulbs sequence with bico at the bottom)
        // Remove também a conexão extra junto da primeira esfera, mantendo o Allihn mais limpo.
        return (_jsxs("group", { position: [0, 0.9, 0], children: [_jsx("mesh", { material: material, position: [0, 0.55, 0], children: _jsx("cylinderGeometry", { args: [0.08, 0.08, 0.3, 16] }) }), _jsx("mesh", { material: material, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.16, 0.16, 0.9, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0.16, -0.35, 0], rotation: [0, 0, Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.15, 16] }) }), _jsx("mesh", { material: material, position: [-0.16, 0.25, 0], rotation: [0, 0, Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.15, 16] }) }), [...Array(4)].map((_, i) => (_jsx("mesh", { material: material, position: [0, -0.35 + i * 0.2, 0], children: _jsx("sphereGeometry", { args: [0.1, 32, 16] }) }, i))), _jsx("mesh", { material: material, position: [0, -0.55, 0], children: _jsx("cylinderGeometry", { args: [0.16, 0.08, 0.1, 16, 1, false] }) }), _jsx("mesh", { position: [0, -0.65, 0], material: new MeshStandardMaterial({ color: '#e5e7eb', roughness: 1 }), children: _jsx("cylinderGeometry", { args: [0.08, 0.06, 0.1, 16, 1, false] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, -0.35, 0], children: _jsx("sphereGeometry", { args: [0.09, 32, 16] }) }), _jsx("mesh", { material: liquid, position: [0, -0.15, 0], children: _jsx("sphereGeometry", { args: [0.09, 32, 16] }) }), _jsx("mesh", { material: liquid, position: [0, 0.05, 0], children: _jsx("sphereGeometry", { args: [0.09, 32, 16] }) }), _jsx("mesh", { material: liquid, position: [0, 0.25, 0], children: _jsx("sphereGeometry", { args: [0.09, 32, 16] }) })] })] }));
    }
    // Default: Balão fundo redondo
    return (_jsxs("group", { position: [0, 0.55, 0], children: [_jsx("mesh", { material: new MeshPhysicalMaterial({ color: '#8b5a2b', roughness: 1 }), position: [0, -0.4, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.18, 0.08, 16, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.05, 0], children: _jsx("sphereGeometry", { args: [0.35, 32, 32] }) }), _jsx("mesh", { material: material, position: [0, 0.45, 0], children: _jsx("cylinderGeometry", { args: [0.1, 0.1, 0.4, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.65, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.11, 0.02, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("sphereGeometry", { args: [0.34, 32, 32, 0, Math.PI * 2, 0, Math.PI / 1.5] }) }) }), _jsx(Graduations, { radius: 0.1, count: 1, height: 0, startY: 0.45 })] }));
}
// Queen: Erlenmeyer
function Queen({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Funil de Separação (Squat pear shape with stopcock -> making it more pear-like)
        return (_jsxs("group", { position: [0, 0.75, 0], children: [_jsx("mesh", { material: material, position: [0, 0.55, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.15, 16, 1, false] }) }), _jsx("mesh", { position: [0, 0.65, 0], material: new MeshStandardMaterial({ color: '#e5e7eb' }), children: _jsx("cylinderGeometry", { args: [0.08, 0.08, 0.08, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.25, 0], children: _jsx("sphereGeometry", { args: [0.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2] }) }), _jsx("mesh", { material: material, position: [0, 0.0, 0], children: _jsx("cylinderGeometry", { args: [0.25, 0.04, 0.5, 32, 1, false] }) }), _jsx("mesh", { position: [0, -0.35, 0], material: new MeshStandardMaterial({ color: '#e5e7eb' }), children: _jsx("boxGeometry", { args: [0.14, 0.04, 0.04] }) }), _jsx("mesh", { position: [-0.08, -0.35, 0], rotation: [0, 0, Math.PI / 2], material: new MeshStandardMaterial({ color: '#ef4444' }), children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.06, 16] }) }), _jsx("mesh", { material: material, position: [0, -0.55, 0], children: _jsx("cylinderGeometry", { args: [0.03, 0.02, 0.4, 16, 1, false] }) }), _jsxs("group", { ref: liquidRef, children: [_jsx("mesh", { material: liquid, position: [0, 0.15, 0], children: _jsx("sphereGeometry", { args: [0.23, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2] }) }), _jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.23, 0.03, 0.4, 32] }) })] })] }));
    }
    if (themeId === 3) {
        // Balão de Destilação (round bottom, long neck, side arm angle)
        return (_jsxs("group", { position: [0, 0.6, 0], children: [_jsx("mesh", { material: material, position: [0, -0.3, 0], children: _jsx("sphereGeometry", { args: [0.4, 32, 32] }) }), _jsx("mesh", { material: material, position: [0, 0.4, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 1.0, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.9, 0], children: _jsx("cylinderGeometry", { args: [0.14, 0.14, 0.05, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.95, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.14, 0.03, 16, 32] }) }), _jsx("mesh", { material: material, position: [0.4, 0.3, 0], rotation: [0, 0, -Math.PI / 3], children: _jsx("cylinderGeometry", { args: [0.04, 0.04, 0.7, 16, 1, false] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.3, 0], children: _jsx("sphereGeometry", { args: [0.38, 32, 32, 0, Math.PI * 2, Math.PI / 2.5, Math.PI] }) }) })] }));
    }
    if (themeId === 4) {
        // Coluna de Vigreux (tube with downward indentations inside)
        const vigreuxSpikes = [];
        for (let i = 0; i < 6; i++) {
            const y = -0.3 + i * 0.15;
            vigreuxSpikes.push(_jsx("mesh", { material: material, position: [0.06, y, 0], rotation: [0, 0, Math.PI / 4], children: _jsx("coneGeometry", { args: [0.04, 0.1, 16] }) }, `v1_${i}`));
            vigreuxSpikes.push(_jsx("mesh", { material: material, position: [-0.06, y + 0.07, 0], rotation: [0, 0, -Math.PI / 4], children: _jsx("coneGeometry", { args: [0.04, 0.1, 16] }) }, `v2_${i}`));
        }
        return (_jsxs("group", { position: [0, 0.8, 0], children: [_jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("cylinderGeometry", { args: [0.13, 0.13, 1.2, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.65, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.13, 0.1, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, -0.65, 0], children: _jsx("cylinderGeometry", { args: [0.13, 0.08, 0.1, 32, 1, false] }) }), _jsx("mesh", { position: [0, -0.75, 0], material: new MeshStandardMaterial({ color: '#e5e7eb', roughness: 1 }), children: _jsx("cylinderGeometry", { args: [0.08, 0.07, 0.1, 32, 1, false] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.42, 0], children: _jsx("cylinderGeometry", { args: [0.095, 0.095, 0.38, 32] }) }) }), vigreuxSpikes] }));
    }
    // Default: Erlenmeyer
    return (_jsxs("group", { position: [0, 0.6, 0], children: [_jsx("mesh", { material: material, position: [0, -0.5, 0], children: _jsx("cylinderGeometry", { args: [0.4, 0.4, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.1, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.4, 0.8, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.45, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 0.3, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.6, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.14, 0.02, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.2, 0], children: _jsx("cylinderGeometry", { args: [0.18, 0.38, 0.6, 32] }) }) }), _jsx(Graduations, { topRadius: 0.16, bottomRadius: 0.33, count: 5, height: 0.5, startY: -0.4 })] }));
}
// King: Kitasato
function King({ material, liquid, liquidRef, themeId }) {
    if (themeId === 2) {
        // Balão Volumétrico (solene, very tall neck)
        return (_jsxs("group", { position: [0, 0.6, 0], children: [_jsx("mesh", { material: material, position: [0, -0.4, 0], children: _jsx("cylinderGeometry", { args: [0.25, 0.25, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, 0, 0], children: _jsx("sphereGeometry", { args: [0.35, 32, 32, 0, Math.PI * 2, 0, Math.PI / 1.3] }) }), _jsx("mesh", { material: material, position: [0, 0.5, 0], children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.8, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.9, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.08, 0.015, 16, 32] }) }), _jsx("mesh", { material: new MeshPhysicalMaterial({ color: 'white', roughness: 0 }), position: [0, 0.6, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.065, 0.005, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.05, 0], children: _jsx("sphereGeometry", { args: [0.33, 32, 32, 0, Math.PI * 2, Math.PI / 3, Math.PI / 1.3] }) }) })] }));
    }
    if (themeId === 3) {
        // Dessecador (Image 2: base bowl -> ridge -> body -> wide flange -> domed lid -> knob)
        return (_jsxs("group", { position: [0, 0.4, 0], children: [_jsx("mesh", { material: material, position: [0, -0.4, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.2, 0.3, 32, 1, false] }) }), _jsx("mesh", { material: new MeshPhysicalMaterial({ color: '#a855f7', roughness: 0.8 }), position: [0, -0.45, 0], children: _jsx("cylinderGeometry", { args: [0.26, 0.18, 0.18, 32] }) }), _jsx("mesh", { material: new MeshStandardMaterial({ color: '#e5e7eb' }), position: [0, -0.3, 0], children: _jsx("cylinderGeometry", { args: [0.28, 0.28, 0.03, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.45, 0.3, 0.4, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.18, 0], children: _jsx("cylinderGeometry", { args: [0.48, 0.48, 0.06, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.2, 0], children: _jsx("sphereGeometry", { args: [0.45, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2] }) }), _jsx("mesh", { material: material, position: [0, 0.7, 0], children: _jsx("cylinderGeometry", { args: [0.04, 0.1, 0.15, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.85, 0], children: _jsx("sphereGeometry", { args: [0.1, 16, 16] }) })] }));
    }
    if (themeId === 4) {
        // Frasco Drechsel (lavador de gases, com tampão azul e conectores)
        return (_jsxs("group", { position: [0, 0.6, 0], children: [_jsx("mesh", { material: material, position: [0, -0.55, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.2, 0], children: _jsx("cylinderGeometry", { args: [0.3, 0.3, 0.65, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.2, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.3, 0.15, 32, 1, false] }) }), _jsx("mesh", { material: material, position: [0, 0.33, 0], children: _jsx("cylinderGeometry", { args: [0.12, 0.12, 0.12, 32, 1, false] }) }), _jsx("mesh", { position: [0, 0.42, 0], material: new MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.7 }), children: _jsx("cylinderGeometry", { args: [0.18, 0.18, 0.15, 32] }) }), _jsx("mesh", { material: material, position: [0, 0.65, 0], children: _jsx("capsuleGeometry", { args: [0.07, 0.2, 16, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.2, 0], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 1.2, 16, 1, false] }) }), _jsx("mesh", { material: material, position: [0.15, 0.7, 0], rotation: [0, 0, -Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.18, 16] }) }), _jsx("mesh", { position: [0.27, 0.7, 0], rotation: [0, 0, -Math.PI / 2], material: new MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.7 }), children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.12, 16] }) }), _jsx("mesh", { material: material, position: [0.36, 0.7, 0], rotation: [0, 0, -Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.02, 0.02, 0.12, 16] }) }), _jsx("mesh", { material: material, position: [-0.15, 0.55, 0], rotation: [0, 0, Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.18, 16] }) }), _jsx("mesh", { position: [-0.27, 0.55, 0], rotation: [0, 0, Math.PI / 2], material: new MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.7 }), children: _jsx("cylinderGeometry", { args: [0.06, 0.06, 0.12, 16] }) }), _jsx("mesh", { material: material, position: [-0.36, 0.55, 0], rotation: [0, 0, Math.PI / 2], children: _jsx("cylinderGeometry", { args: [0.02, 0.02, 0.12, 16] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.3, 0], children: _jsx("cylinderGeometry", { args: [0.28, 0.28, 0.45, 32] }) }) }), _jsx(Graduations, { radius: 0.3, count: 4, height: 0.4, startY: -0.45 })] }));
    }
    // Default: Kitasato
    return (_jsxs("group", { position: [0, 0.65, 0], children: [_jsx("mesh", { material: material, position: [0, -0.5, 0], children: _jsx("cylinderGeometry", { args: [0.45, 0.45, 0.05, 32] }) }), _jsx("mesh", { material: material, position: [0, -0.05, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.45, 0.9, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0, 0.55, 0], children: _jsx("cylinderGeometry", { args: [0.15, 0.15, 0.3, 32, 1, true] }) }), _jsx("mesh", { material: material, position: [0.2, 0.55, 0], rotation: [0, 0, -Math.PI / 3], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.25, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.7, 0], rotation: [Math.PI / 2, 0, 0], children: _jsx("torusGeometry", { args: [0.17, 0.02, 16, 32] }) }), _jsx("group", { ref: liquidRef, children: _jsx("mesh", { material: liquid, position: [0, -0.15, 0], children: _jsx("cylinderGeometry", { args: [0.21, 0.43, 0.7, 32] }) }) }), _jsx("mesh", { material: new MeshPhysicalMaterial({ color: '#222' }), position: [0, 0.75, 0], children: _jsx("cylinderGeometry", { args: [0.16, 0.13, 0.15, 16] }) }), _jsx("mesh", { material: material, position: [0, 0.85, 0], children: _jsx("cylinderGeometry", { args: [0.03, 0.03, 0.25, 16] }) }), _jsx(Graduations, { topRadius: 0.19, bottomRadius: 0.38, count: 5, height: 0.5, startY: -0.4 })] }));
}

    const GLASSWARE_THEMES = {
    1: {
        'p': { name: 'Tubo de Ensaio (Peão)', desc: 'Usado para conter pequenas amostras líquidas ou sólidas, e realizar reações químicas em pequena escala ou sob aquecimento brando.' },
        'r': { name: 'Béquer (Torre)', desc: 'Recipiente de uso geral em laboratório. Muito utilizado para misturar líquidos, dissolver substâncias e realizar reações que não exijam alta precisão volumétrica.' },
        'n': { name: 'Proveta (Cavalo)', desc: 'Cilindro graduado projetado para medir volumes de líquidos com precisão moderada. Por ser um instrumento de medição, nunca deve ser aquecida.' },
        'b': { name: 'Balão de Fundo Redondo (Bispo)', desc: 'Seu formato esférico distribui o calor de maneira perfeitamente uniforme. Ideal para aquecimento prolongado, refluxo e destilações.' },
        'q': { name: 'Erlenmeyer (Rainha)', desc: 'Possui formato cônico e gargalo estreito, ideal para agitar líquidos vigorosamente sem risco de derramamento. Muito usado em titulações.' },
        'k': { name: 'Kitasato (Rei)', desc: 'Semelhante ao Erlenmeyer, mas possui uma saída lateral (espiga). É amplamente utilizado em filtrações a vácuo, conectando a espiga a uma bomba de vácuo.' }
    },
    2: {
        'p': { name: 'Vial de Amostra (Peão)', desc: 'Frasco compacto usado para acondicionar delicadas amostras em análises de alta precisão analítica e repetibilidade, como equipamentos de cromatografia.' },
        'r': { name: 'Cristalizador (Torre)', desc: 'Recipiente largo de bordas muito baixas. Desenvolvido para permitir a evaporação livre de solventes sobre uma grande área, facilitando a obtenção de cristais puros.' },
        'n': { name: 'Pipeta Graduada (Cavalo)', desc: 'Tubo de vidro longo com graduação estrita em todo o seu corpo, empregado para medir e transferir amostras de volumes variáveis com grande rigor analítico.' },
        'b': { name: 'Bureta (Bispo)', desc: 'Tubo cilíndrico de precisão com uma torneira de controle instalada na extremidade inferior. Componente clássico essencial para escoamento durante uma titulação.' },
        'q': { name: 'Funil de Separação (Rainha)', desc: 'Equipamento em forma de pera, munido de uma torneira. Útil de forma contundente ao se aplicar a técnica de extração para decantar líquidos imiscíveis.' },
        'k': { name: 'Balão Volumétrico (Rei)', desc: 'Frasco solene e elegante contendo um gargalo incrivelmente fino com marca de calibração única, construído unicamente para preparar soluções de exatidão vital.' }
    },
    3: {
        'p': { name: 'Tubo de Nessler (Peão)', desc: 'Cilindro limpo, reto e nivelado de base estritamente plana. Foi originalmente concebido para colorimetria, comparando visualmente as cores de líquidos.' },
        'r': { name: 'Frasco de Reagente (Torre)', desc: 'Compartimento espesso originado em vidro de propriedades fotoprotetoras tipo âmbar, conservando eficientemente estoques de substâncias suscetíveis a luz.' },
        'n': { name: 'Pipeta Pasteur (Cavalo)', desc: 'Vidraria longa que colapsa e afina drasticamente para uma ponta capilar estreita, manipulada com um bulbo flexível em transferências seguras a nível de gota.' },
        'b': { name: 'Condensador Liebig (Bispo)', desc: 'Unidade linear de resfriamento que contem estritamente um tubo interno envolto uniformemente por uma camada de refrigeração à água usada na destilação simples.' },
        'q': { name: 'Balão de Destilação (Rainha)', desc: 'Frasco cilíndrico robusto provido da particularidade de um braço de vapor lateral fixo utilizado ativamente para redirecionar o material recém encandescente.' },
        'k': { name: 'Dessecador (Rei)', desc: 'Santuário de vidro hermético de proporção pesada contendo um compartimento secante inferior blindado, forçando amostras complexas ao resfriamento sem umidade.' }
    },
    4: {
        'p': { name: 'Tubo de Cultura (Peão)', desc: 'Especializado elemento tubular cilíndrico forte que abriga roscagem, perfeitamente adotado mundialmente no armazenamento e purificação celular.' },
        'r': { name: 'Cuba Cromatográfica (Torre)', desc: 'Câmara base essencial de vidro translúcido desenvolvida retangularmente focando em propiciar aos solventes migratórios da técnica CCD um micro-ambiente isolado livre das instabilidades.' },
        'n': { name: 'Pipeta Volumétrica (Cavalo)', desc: 'Equipamento distinto onde repousa um dilatado bojo esférico com marca esmerilhada única, cujo escoamento de altíssimo nível repassa exclusivamente uma medida fechada e luxuosa sem alteração de varianças.' },
        'b': { name: 'Condensador Allihn (Bispo)', desc: 'Condensador ornamental ornamentado verticalmente onde a área expande-se visualmente nos bulbos e proporciona alta dinâmica em taxa efetiva condensativa requerida de um sistema em refluxo ininterrupto.' },
        'q': { name: 'Coluna de Vigreux (Rainha)', desc: 'Atípica via tubular salpicada minuciosamente de indentificações verticais intrincadas projetadas pra impor inúmeros ciclos fracionados num mesmo procedimento purificando e rebatendo vapores indesejados à base.' },
        'k': { name: 'Frasco de Drechsel (Rei)', desc: 'Poderoso lavador de gases engenhado magistralmente com sistema de fluxo vedante contendo tubo mergulhado interno onde fluidos gasosos passam inibitivamente num contínuo e exaustivo borbulhar processado.' }
    }
};

export {ChessPiece,GLASSWARE_THEMES};
