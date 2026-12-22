#!/usr/bin/env python3
"""Build js/game.bundle.js cleanly from all ES modules in js/.

Preserves exact `  // js/<module>` section markers required by
`tools/run_patch_validation.mjs`, `tools/smoke_bundle_runtime.mjs`, and
`tools/combat_regression_runtime.mjs`.
"""

from __future__ import annotations

import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BUNDLE = ROOT / "js/game.bundle.js"


def source(name: str) -> str:
    return (ROOT / "js" / name).read_text(encoding="utf-8")


def strip_module(text: str) -> str:
    text = re.sub(r"^import\s+[^;]+;\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"^export\s*\{[^;]+\};\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"\bexport\s+(?=(?:async\s+function|class|function|const|let|var)\b)", "", text)
    return text.strip()


def indent_block(text: str, prefix: str = "  ") -> str:
    return "\n".join(prefix + line if line else "" for line in text.splitlines())


def inline_section(filename: str) -> str:
    body = indent_block(strip_module(source(filename)), "  ")
    return f"  // js/{filename}\n{body}\n\n"


def module_wrapper(
    variable: str,
    filename: str,
    exports: list[str],
    dependencies: dict[str, str] | None = None,
    aliases: dict[str, str] | None = None,
) -> str:
    dependencies = dependencies or {}
    aliases = aliases or {}
    dependency_line = ""
    invocation = "()"
    if dependencies:
        dependency_line = f"  const {{{', '.join(dependencies)}}}=deps;\n"
        invocation = "({" + ", ".join(f"{name}: {value}" for name, value in dependencies.items()) + "})"
    exported = [
        f"{aliases.get(name, name)}: {name}" if name in aliases else name
        for name in exports
    ]
    body = strip_module(source(filename))
    return (
        f"  // js/{filename}\n"
        f"  var {variable}=((deps)=>{{\n"
        f"{dependency_line}{body}\n"
        f"  return {{{', '.join(exported)}}};\n"
        f"  }}){invocation};\n"
    )


def build_bundle() -> str:
    parts: list[str] = ['(() => {\n']

    # Core inline modules (exact boundaries read by tools/run_patch_validation.mjs)
    for core_file in [
        "data.js",
        "tower_data.js",
        "state.js",
        "audio.js",
        "dialogue.js",
        "navigation.js",
        "exploration.js",
        "combat.js",
        "ui.js",
    ]:
        parts.append(inline_section(core_file))

    # Isolated Tower + Presentation + Override modules
    manifest = module_wrapper(
        "TowerManifestModule",
        "tower_manifest.js",
        ["TOWER_MANIFEST_META", "TOWER_ASSETS", "towerAssets", "towerVisualAssets"],
    ) + (
        "  var TOWER_MANIFEST_META=TowerManifestModule.TOWER_MANIFEST_META;\n"
        "  var TOWER_ASSETS=TowerManifestModule.TOWER_ASSETS;\n"
    )
    prop = module_wrapper(
        "PropPresentationModule",
        "prop_presentation.js",
        [
            "presentationFromAsset", "normalizePropPresentation", "propCollisionBounds",
            "propVisualBounds", "propShadowSpec", "propSortY", "rectangleOverlap",
            "propBlocksPoint",
        ],
    ) + (
        "  var normalizePropPresentation=PropPresentationModule.normalizePropPresentation;\n"
        "  var propBlocksPoint=PropPresentationModule.propBlocksPoint;\n"
        "  var propShadowSpec=PropPresentationModule.propShadowSpec;\n"
        "  var propSortY=PropPresentationModule.propSortY;\n"
        "  var propVisualBounds=PropPresentationModule.propVisualBounds;\n"
    )
    map_overrides = module_wrapper(
        "MapOverridesModule", "map_overrides.js",
        [
            "WORLD_MAP_OVERRIDES", "TOWER_FLOOR_OVERRIDES", "worldMapOverride",
            "towerFloorOverride", "worldNavigationValue", "applyWorldEntityOverride",
            "applyTowerFloorOverride",
        ],
    ) + (
        "  var worldMapOverride=MapOverridesModule.worldMapOverride;\n"
        "  var worldNavigationValue=MapOverridesModule.worldNavigationValue;\n"
        "  var applyWorldEntityOverride=MapOverridesModule.applyWorldEntityOverride;\n"
    )
    parts.append(manifest + prop + map_overrides + "\n")

    visual = module_wrapper(
        "TowerVisualModule",
        "tower_visual.js",
        [
            "createVisualTerrainPlan", "visualTerrainSignature", "validateTowerManifestVisuals",
            "validateVisualTerrainPlan", "towerManifestAsset",
        ],
        {
            "TOWER_ASSETS": "TOWER_ASSETS",
            "TOWER_MANIFEST_META": "TOWER_MANIFEST_META",
            "TOWER_CONFIG": "TOWER_CONFIG",
        },
    ) + "\n".join(
        f"  var {name}=TowerVisualModule.{name};"
        for name in [
            "createVisualTerrainPlan", "visualTerrainSignature", "validateTowerManifestVisuals",
            "validateVisualTerrainPlan", "towerManifestAsset",
        ]
    ) + "\n\n"
    parts.append(visual)

    generator_dependencies = {
        "TOWER_ASSETS": "TOWER_ASSETS",
        "TOWER_MANIFEST_META": "TOWER_MANIFEST_META",
        "TOWER_CONFIG": "TOWER_CONFIG",
        "TOWER_FAMILIES": "TOWER_FAMILIES",
        "TOWER_GRAMMARS": "TOWER_GRAMMARS",
        "TOWER_MUTATIONS": "TOWER_MUTATIONS",
        "TOWER_OBJECTIVES": "TOWER_OBJECTIVES",
        "TOWER_WHISPERS": "TOWER_WHISPERS",
        "towerBossName": "towerBossName",
        "towerEnemyPool": "towerEnemyPool",
        "createVisualTerrainPlan": "createVisualTerrainPlan",
        "validateTowerManifestVisuals": "validateTowerManifestVisuals",
        "validateVisualTerrainPlan": "validateVisualTerrainPlan",
        "visualTerrainSignature": "visualTerrainSignature",
        "presentationFromAsset": "PropPresentationModule.presentationFromAsset",
        "propCollisionBounds": "PropPresentationModule.propCollisionBounds",
        "rectangleOverlap": "PropPresentationModule.rectangleOverlap",
        "towerFloorOverride": "MapOverridesModule.towerFloorOverride",
        "applyTowerFloorOverride": "MapOverridesModule.applyTowerFloorOverride",
    }
    generator = module_wrapper(
        "TowerGeneratorModule",
        "tower_generator.js",
        [
            "hashString", "TowerRandom", "towerFloorSeed", "validateTowerFloor",
            "generateTowerFloor", "rebuildTowerVisualPlan", "validateTowerSeeds",
        ],
        generator_dependencies,
    ) + "\n".join(
        f"  var {alias}=TowerGeneratorModule.{name};"
        for alias, name in [
            ("hashString", "hashString"), ("hashString2", "hashString"),
            ("TowerRandom", "TowerRandom"), ("towerFloorSeed", "towerFloorSeed"),
            ("validateTowerFloor", "validateTowerFloor"), ("generateTowerFloor", "generateTowerFloor"),
            ("rebuildTowerVisualPlan", "rebuildTowerVisualPlan"), ("validateTowerSeeds", "validateTowerSeeds"),
        ]
    ) + "\n\n"
    parts.append(generator)

    tower_dependencies = {
        "REGIONS": "REGIONS", "ROUTES": "ROUTES", "asset": "asset",
        "characterArt": "characterArt", "formSprite": "formSprite", "mobSprite": "mobSprite",
        "TOWER_CONFIG": "TOWER_CONFIG", "generateTowerFloor": "generateTowerFloor",
        "normalizePropPresentation": "PropPresentationModule.normalizePropPresentation",
        "propBlocksPoint": "PropPresentationModule.propBlocksPoint",
        "propCollisionBounds": "PropPresentationModule.propCollisionBounds",
        "propShadowSpec": "PropPresentationModule.propShadowSpec",
        "propSortY": "PropPresentationModule.propSortY",
        "propVisualBounds": "PropPresentationModule.propVisualBounds",
    }
    tower = module_wrapper("TowerEngineModule", "tower.js", ["TowerEngine"], tower_dependencies)
    tower += "  var TowerEngine=TowerEngineModule.TowerEngine;\n"

    history = module_wrapper(
        "EditorHistoryModule", "editor_history.js", ["EditorHistory", "cloneValue"],
        aliases={"cloneValue": "cloneEditorValue"},
    )
    editor_export = module_wrapper(
        "EditorExportModule", "editor_export.js",
        [
            "stableClean", "stableStringify", "buildWorldExport", "buildWorldExportCollection", "buildTowerDelta",
            "asJavaScriptModule", "downloadText", "copyText", "cloneExportValue",
        ],
    )
    map_editor = module_wrapper(
        "MapEditorModule", "map_editor.js", ["MapEditor"],
        {
            "EditorHistory": "EditorHistoryModule.EditorHistory",
            "cloneEditorValue": "EditorHistoryModule.cloneEditorValue",
            "buildTowerDelta": "EditorExportModule.buildTowerDelta",
            "buildWorldExport": "EditorExportModule.buildWorldExport",
            "buildWorldExportCollection": "EditorExportModule.buildWorldExportCollection",
            "stableStringify": "EditorExportModule.stableStringify",
            "presentationFromAsset": "PropPresentationModule.presentationFromAsset",
            "normalizePropPresentation": "PropPresentationModule.normalizePropPresentation",
            "propBlocksPoint": "PropPresentationModule.propBlocksPoint",
            "propCollisionBounds": "PropPresentationModule.propCollisionBounds",
            "propShadowSpec": "PropPresentationModule.propShadowSpec",
            "propSortY": "PropPresentationModule.propSortY",
            "propVisualBounds": "PropPresentationModule.propVisualBounds",
            "rebuildTowerVisualPlan": "TowerGeneratorModule.rebuildTowerVisualPlan",
            "validateTowerFloor": "TowerGeneratorModule.validateTowerFloor",
            "shippedWorldMapOverride": "MapOverridesModule.worldMapOverride",
            "shippedWorldNavigationValue": "MapOverridesModule.worldNavigationValue",
        },
    )
    dev = module_wrapper(
        "DeveloperModeModule", "dev_mode.js", ["DeveloperMode", "createDeveloperMode"],
        {
            "MapEditor": "MapEditorModule.MapEditor", "TOWER_ASSETS": "TOWER_ASSETS",
            "asJavaScriptModule": "EditorExportModule.asJavaScriptModule",
            "copyText": "EditorExportModule.copyText",
            "downloadText": "EditorExportModule.downloadText",
            "stableStringify": "EditorExportModule.stableStringify",
        },
    )
    parts.append(
        tower + history + editor_export + map_editor + dev
        + "  var createDeveloperMode=DeveloperModeModule.createDeveloperMode;\n"
        + "  var VozDevPatch={...DeveloperModeModule,MapEditor:MapEditorModule.MapEditor,MapOverridesModule};\n\n"
    )

    # Entrypoint
    parts.append(inline_section("main.js"))
    parts.append("})();\n")
    return "".join(parts)


def main() -> None:
    text = build_bundle()
    BUNDLE.write_text(text, encoding="utf-8")
    print(f"Built {BUNDLE} cleanly from all 20 ES modules ({len(text):,} bytes)")


if __name__ == "__main__":
    main()
