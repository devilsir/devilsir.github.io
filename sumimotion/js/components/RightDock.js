import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { memo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CAMERA_PRESETS, COLOR_PALETTES } from "../engine/presets.js";
function SliderRow({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.05,
  format = (v) => `${Math.round(v * 100)}%`,
  onChange
}) {
  return /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[#CFC6B8]", children: label }),
      /* @__PURE__ */ jsx("span", { className: "font-mono text-[11px] tabular-nums text-[#9E9485]", children: format(value) })
    ] }),
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "range",
        min,
        max,
        step,
        value,
        onChange: (e) => onChange(Number(e.target.value)),
        className: "studio-slider"
      }
    )
  ] });
}
function ToggleRow({ label, description, checked, onChange }) {
  return /* @__PURE__ */ jsxs("label", { className: "flex items-start justify-between gap-3 cursor-pointer py-1", children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("div", { className: "text-xs font-medium text-[#E8E0D2]", children: label }),
      description && /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#8E8475] leading-snug mt-0.5", children: description })
    ] }),
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        checked,
        onChange: (e) => onChange(e.target.checked),
        className: "mt-0.5 h-4 w-4 accent-[#C84332] cursor-pointer shrink-0"
      }
    )
  ] });
}
const PARTICLE_OPTIONS = [
  { id: "leaves", label: "Folhas ao Vento" },
  { id: "ink-drops", label: "Gotas de Tinta" },
  { id: "gold-dust", label: "Poeira Dourada" },
  { id: "snow", label: "Flocos de Neve" }
];
const PAINT_STYLE_OPTIONS = [
  { id: "sumi-watercolor", label: "Aquarela Sumi-\xEA (Padr\xE3o)" },
  { id: "ink-sketch-only", label: "Esbo\xE7o Nanquim Puro" },
  { id: "gold-leaf-scroll", label: "Pergaminho Folha de Ouro" },
  { id: "fel-splatter", label: "Vis\xE3o Vil & Manchas Verdes" },
  { id: "high-contrast-sumi", label: "Nanquim Alto Contraste" }
];
const RightDock = memo(function RightDock2({
  activeScene,
  onUpdateScene,
  onUpdateEffects,
  onUpdateText,
  onOpenVoice
}) {
  const [tab, setTab] = useState("text");
  const [visualTab, setVisualTab] = useState("effects");
  const clipCount = (activeScene.voiceClips ?? []).length;
  const dialogueLines = activeScene.text.dialogue ?? [];
  const handleUpdateDialogueLine = (idx, patch) => {
    const next = dialogueLines.map((line, i) => i === idx ? { ...line, ...patch } : line);
    onUpdateText({
      dialogue: next,
      subtitle: activeScene.text.subtitle === dialogueLines[0]?.text ? next[0]?.text ?? "" : activeScene.text.subtitle
    });
  };
  const handleAddDialogueLine = () => {
    const next = [
      ...dialogueLines,
      { speaker: "", text: "" }
    ];
    onUpdateText({ dialogue: next });
  };
  const handleRemoveDialogueLine = (idx) => {
    const next = dialogueLines.filter((_, i) => i !== idx);
    onUpdateText({
      dialogue: next,
      subtitle: activeScene.text.subtitle === dialogueLines[0]?.text ? next[0]?.text ?? "" : activeScene.text.subtitle
    });
  };
  const narrationFields = [
            /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "Narração da cena" }),
              /* @__PURE__ */ jsx(
                "textarea",
                {
                  rows: 2,
                  value: activeScene.text.subtitle,
                  onChange: (e) => onUpdateText({ subtitle: e.target.value }),
                  placeholder: "Digite a narra\xE7\xE3o exibida na base do quadro...",
                  className: "w-full bg-[#121110] border border-[#302B26] rounded-md px-3 py-2 text-xs text-[#F2ECE0] placeholder:text-[#696156] resize-none focus-visible:outline-2 focus-visible:outline-[#C84332]"
                }
              )
            ] }),
            jsx("button", { className: "studio-button", type: "button", onClick: () => onOpenVoice("narration"), disabled: !activeScene.text.subtitle.trim(), children: "Gerar voz para a narração" })
  ];
  return /* @__PURE__ */ jsxs(
    "aside",
    {
      "aria-label": "Editar cena",
      className: "studio-inspector w-full lg:w-[296px] shrink-0 bg-[#181614] border-t lg:border-t-0 lg:border-l border-[#2A2622] flex flex-col min-h-0",
      children: [
        jsxs("header", { className: "studio-panel-head", children: [
          jsx("h2", { children: "Editar cena" }),
          jsx("div", { className: "studio-panel-switch", role: "group", "aria-label": "Editar cena", children: [["text","Texto e vozes"],["visual","Ajustes visuais"]].map(([id,label]) => jsx("button", { type:"button", "aria-pressed":tab===id, onClick:()=>setTab(id), children:label }, id)) }),
          tab === "visual" && jsx("div", { className: "studio-sub-switch", role: "group", "aria-label": "Ajustes visuais da cena", children: [["effects","Efeitos"],["camera","Câmera e cor"]].map(([id,label]) => jsx("button", { type:"button", "aria-pressed":visualTab===id, onClick:()=>setVisualTab(id), children:label }, id)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-4 pb-8 space-y-5", children: [
          tab === "visual" && visualTab === "effects" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("section", { className: "space-y-3.5", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-[#D3B266]", children: "Atmosfera e Pinceladas Vivas" }),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Fitas de Vento em Espiral",
                  value: activeScene.effects.windRibbons,
                  onChange: (windRibbons) => onUpdateEffects({ windRibbons })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Tent\xE1culos de Tinta Sombria",
                  value: activeScene.effects.shaTendrils,
                  onChange: (shaTendrils) => onUpdateEffects({ shaTendrils })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Raios de Luz Divina",
                  value: activeScene.effects.sunbeams,
                  onChange: (sunbeams) => onUpdateEffects({ sunbeams })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Ondula\xE7\xF5es na \xC1gua",
                  value: activeScene.effects.waterRipples,
                  onChange: (waterRipples) => onUpdateEffects({ waterRipples })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("section", { className: "pt-4 border-t border-[#2A2622] space-y-3.5", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-[#D3B266]", children: "Clima e Part\xEDculas" }),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Chuva Diagonal",
                  value: activeScene.effects.stormRain,
                  onChange: (stormRain) => onUpdateEffects({ stormRain })
                }
              ),
              /* @__PURE__ */ jsx(
                ToggleRow,
                {
                  label: "Rel\xE2mpagos em Pincelada",
                  description: "Clar\xF5es peri\xF3dicos com tremor de impacto",
                  checked: activeScene.effects.lightning,
                  onChange: (lightning) => onUpdateEffects({ lightning })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Part\xEDculas ao Vento",
                  value: activeScene.effects.particles,
                  onChange: (particles) => onUpdateEffects({ particles })
                }
              ),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
                /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "Tipo de Part\xEDcula" }),
                /* @__PURE__ */ jsx(
                  "select",
                  {
                    value: activeScene.effects.particleKind,
                    onChange: (e) => onUpdateEffects({ particleKind: e.target.value }),
                    className: "w-full bg-[#121110] border border-[#302B26] rounded-md px-2.5 py-1.5 text-xs text-[#ECE5D8] focus-visible:outline-2 focus-visible:outline-[#C84332]",
                    children: PARTICLE_OPTIONS.map((opt) => /* @__PURE__ */ jsx("option", { value: opt.id, children: opt.label }, opt.id))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs("section", { className: "pt-4 border-t border-[#2A2622] space-y-3.5", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-[#D3B266]", children: "Pintura Viva e Acabamento Sumi-\xEA" }),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
                /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "Estilo de Pintura" }),
                /* @__PURE__ */ jsx(
                  "select",
                  {
                    "aria-label": "Estilo de Pintura",
                    value: activeScene.effects.paintStyle ?? "sumi-watercolor",
                    onChange: (e) => onUpdateEffects({ paintStyle: e.target.value }),
                    className: "w-full bg-[#121110] border border-[#302B26] rounded-md px-2.5 py-1.5 text-xs text-[#ECE5D8] focus-visible:outline-2 focus-visible:outline-[#C84332]",
                    children: PAINT_STYLE_OPTIONS.map((opt) => /* @__PURE__ */ jsx("option", { value: opt.id, children: opt.label }, opt.id))
                  }
                )
              ] }),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Coloriza\xE7\xE3o em Aquarela",
                  value: activeScene.effects.colorBloom ?? 0,
                  onChange: (colorBloom) => onUpdateEffects({ colorBloom })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Respingos de Tinta Viva",
                  value: activeScene.effects.inkSplatter ?? 0,
                  onChange: (inkSplatter) => onUpdateEffects({ inkSplatter })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Fita de Seda Dourada",
                  value: activeScene.effects.goldenRibbon ?? 0,
                  onChange: (goldenRibbon) => onUpdateEffects({ goldenRibbon })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Meteoros de Fogo Vil",
                  value: activeScene.effects.felMeteors ?? 0,
                  onChange: (felMeteors) => onUpdateEffects({ felMeteors })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "P\xE9talas de Cerejeira & Aves",
                  value: activeScene.effects.cherryPetals ?? 0,
                  onChange: (cherryPetals) => onUpdateEffects({ cherryPetals })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Fissuras da Cis\xE3o",
                  value: activeScene.effects.inkCrackShockwave ?? 0,
                  onChange: (inkCrackShockwave) => onUpdateEffects({ inkCrackShockwave })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Chuva de Seiva \xC2mbar",
                  value: activeScene.effects.amberRain ?? 0,
                  onChange: (amberRain) => onUpdateEffects({ amberRain })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Espinhos do Medo & Brasa",
                  value: activeScene.effects.fearThorns ?? 0,
                  onChange: (fearThorns) => onUpdateEffects({ fearThorns })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Chamas do Sha da Raiva",
                  value: activeScene.effects.angerFlames ?? 0,
                  onChange: (angerFlames) => onUpdateEffects({ angerFlames })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "N\xE9voas Sagradas de Pandaria",
                  value: activeScene.effects.sacredMist ?? 0,
                  onChange: (sacredMist) => onUpdateEffects({ sacredMist })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Gr\xE3o de Papel Arroz",
                  value: activeScene.effects.parchmentGrain,
                  onChange: (parchmentGrain) => onUpdateEffects({ parchmentGrain })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Vinheta de Nanquim",
                  value: activeScene.effects.inkVignette,
                  onChange: (inkVignette) => onUpdateEffects({ inkVignette })
                }
              ),
              /* @__PURE__ */ jsx(
                ToggleRow,
                {
                  label: "Desenho em Etapas (Sumi-\xEA)",
                  description: "Pinta a cena em fases: esbo\xE7o, aguada, personagens e acabamento",
                  checked: Boolean(activeScene.effects.stagedDraw),
                  onChange: (stagedDraw) => onUpdateEffects({
                    stagedDraw,
                    stagedDrawDuration: activeScene.effects.stagedDrawDuration ?? 3.4
                  })
                }
              ),
              activeScene.effects.stagedDraw && /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Dura\xE7\xE3o do Desenho",
                  value: activeScene.effects.stagedDrawDuration ?? 3.4,
                  min: 1.5,
                  max: 6,
                  step: 0.25,
                  format: (v) => `${v.toFixed(1)}s`,
                  onChange: (stagedDrawDuration) => onUpdateEffects({ stagedDrawDuration })
                }
              ),
              /* @__PURE__ */ jsx(
                ToggleRow,
                {
                  label: "Moldura de Pincelada Animada",
                  description: "Tra\xE7o de tinta desenhado ao redor do quadro",
                  checked: activeScene.effects.brushBorder,
                  onChange: (brushBorder) => onUpdateEffects({ brushBorder })
                }
              )
            ] })
          ] }),
          tab === "visual" && visualTab === "camera" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("section", { className: "space-y-2.5", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-[#D3B266]", children: "Coreografia de C\xE2mera 2.5D" }),
              /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: CAMERA_PRESETS.map((cam) => {
                const selected = activeScene.camera.preset === cam.id;
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onUpdateScene({
                      camera: {
                        ...activeScene.camera,
                        preset: cam.id
                      }
                    }),
                    className: `w-full text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${selected ? "border-[#C84332] bg-[#251E1B]" : "border-[#27231F] bg-[#1C1A17] hover:border-[#3D3730]"}`,
                    children: [
                      /* @__PURE__ */ jsx("div", { className: "text-xs font-medium text-[#F3ECE0]", children: cam.name }),
                      /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#948A7C] mt-0.5", children: cam.hint })
                    ]
                  },
                  cam.id
                );
              }) })
            ] }),
            /* @__PURE__ */ jsxs("section", { className: "pt-4 border-t border-[#2A2622] space-y-3.5", children: [
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Intensidade da C\xE2mera",
                  value: activeScene.camera.intensity,
                  onChange: (intensity) => onUpdateScene({ camera: { ...activeScene.camera, intensity } })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Velocidade",
                  value: activeScene.camera.speed,
                  min: 0.3,
                  max: 2.2,
                  step: 0.05,
                  format: (v) => `${v.toFixed(2)}x`,
                  onChange: (speed) => onUpdateScene({ camera: { ...activeScene.camera, speed } })
                }
              ),
              /* @__PURE__ */ jsx(
                SliderRow,
                {
                  label: "Dura\xE7\xE3o da Cena",
                  value: activeScene.duration,
                  min: 2,
                  max: 15,
                  step: 0.5,
                  format: (v) => `${v.toFixed(1)}s`,
                  onChange: (duration) => onUpdateScene({ duration })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("section", { className: "pt-4 border-t border-[#2A2622] space-y-2.5", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold text-[#D3B266]", children: "Paleta de Pergaminho e Tinta" }),
              /* @__PURE__ */ jsx("div", { className: "space-y-1.5", children: Object.values(COLOR_PALETTES).map((pal) => {
                const selected = activeScene.palette === pal.id;
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onUpdateScene({ palette: pal.id }),
                    className: `w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md border text-left transition-colors cursor-pointer ${selected ? "border-[#C84332] bg-[#251E1B]" : "border-[#27231F] bg-[#1C1A17] hover:border-[#3D3730]"}`,
                    children: [
                      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsx("div", { className: "text-xs font-medium text-[#F3ECE0] truncate", children: pal.name }),
                        /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#948A7C] truncate", children: pal.description })
                      ] }),
                      /* @__PURE__ */ jsx("div", { className: "flex items-center gap-0.5 shrink-0", "aria-hidden": "true", children: pal.swatches.map((hex) => /* @__PURE__ */ jsx(
                        "span",
                        {
                          className: "w-3.5 h-3.5 rounded-sm border border-black/40",
                          style: { backgroundColor: hex }
                        },
                        hex
                      )) })
                    ]
                  },
                  pal.id
                );
              }) })
            ] })
          ] }),
          tab === "text" && /* @__PURE__ */ jsxs("section", { className: "space-y-4", children: [
            jsxs("div", { className:"studio-voice-guide", children:[jsx("h3",{children:"Vozes da cena"}), jsx("p",{children:"Escolha uma voz para cada fala. Gere a prévia e adicione o áudio à cena."}), jsx("button",{className:"studio-button",type:"button",onClick:()=>onOpenVoice(),children:clipCount ? `Gerenciar áudios (${clipCount})` : "Abrir estúdio de voz"})] }),
            /* @__PURE__ */ jsxs("div", { className: "pt-3 border-t border-[#2A2622] space-y-2.5", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold text-[#D3B266]", children: [
                  "Falas (",
                  dialogueLines.length,
                  ")"
                ] }),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleAddDialogueLine,
                    className: "inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#EFE8DB] bg-[#24201C] hover:bg-[#312B25] border border-[#3A332C] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Plus, { className: "w-3 h-3 text-[#D3B266]", "aria-hidden": "true" }),
                      "Nova fala"
                    ]
                  }
                )
              ] }),
              dialogueLines.length === 0 ? /* @__PURE__ */ jsx("p", { className: "text-[11px] text-[#8E8475] leading-relaxed", children: "Não há falas nesta cena. Crie uma para dar voz a um personagem." }) : /* @__PURE__ */ jsx("div", { className: "space-y-2", children: dialogueLines.map((line, idx) => /* @__PURE__ */ jsxs(
                "div",
                {
                  className: "p-2.5 rounded-md bg-[#141210] border border-[#2A2622] space-y-1.5",
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                      /* @__PURE__ */ jsx(
                        "input",
                        {
                          type: "text",
                          "aria-label": `Personagem da fala ${idx + 1}`,
                          value: line.speaker ?? "",
                          onChange: (e) => handleUpdateDialogueLine(idx, { speaker: e.target.value }),
                          placeholder: "Nome do personagem",
                          className: "flex-1 min-w-0 bg-[#1B1815] border border-[#302B26] rounded px-2 py-1 text-[11px] font-medium text-[#E0BE74] placeholder:text-[#696156] focus-visible:outline-2 focus-visible:outline-[#C84332]"
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => handleRemoveDialogueLine(idx),
                          "aria-label": `Remover fala ${idx + 1}`,
                          className: "p-1 text-[#8E8475] hover:text-[#E25A48] rounded transition-colors cursor-pointer shrink-0",
                          children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx(
                      "textarea",
                      {
                        rows: 2,
                        "aria-label": `Texto da fala ${idx + 1}`,
                        value: line.text,
                        onChange: (e) => handleUpdateDialogueLine(idx, { text: e.target.value }),
                        placeholder: "Texto do di\xE1logo ou narra\xE7\xE3o...",
                        className: "w-full bg-[#1B1815] border border-[#302B26] rounded px-2 py-1.5 text-[11px] text-[#F2ECE0] placeholder:text-[#696156] resize-none focus-visible:outline-2 focus-visible:outline-[#C84332]"
                      }
                    ),
                    jsx("button", { className: "studio-button", type: "button", onClick: () => onOpenVoice("line-" + idx), disabled: !line.text.trim(), children: "Gerar voz para esta fala" })
                  ]
                },
                idx
              )) })
            ] }),
            (dialogueLines.length ? jsxs("details",{className:"studio-disclosure",children:[jsx("summary",{children:"Narração da cena"}),jsxs("div",{className:"studio-disclosure-body space-y-3",children:narrationFields})]}) : jsx(Fragment,{children:narrationFields})),
            jsxs("details", { className:"studio-disclosure", children:[
              jsx("summary",{children:"Texto na tela: título e estilo"}),
              jsxs("div",{className:"studio-disclosure-body space-y-3",children:[
            /* @__PURE__ */ jsx(
              ToggleRow,
              {
                label: "Exibir Texto na Cena",
                description: "T\xEDtulos caligr\xE1ficos ou legendas narrativas",
                checked: activeScene.text.enabled,
                onChange: (enabled) => onUpdateText({ enabled })
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "Estilo de Composi\xE7\xE3o" }),
              /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1 p-1 bg-[#121110] rounded-md border border-[#26221E]", children: [
                { id: "title-card", label: "Abertura" },
                { id: "cinematic-lower", label: "Rodap\xE9" },
                { id: "subtitle-only", label: "Legenda" }
              ].map((opt) => /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onUpdateText({ style: opt.id }),
                  className: `px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${activeScene.text.style === opt.id ? "bg-[#26221E] text-[#F5EFE2]" : "text-[#9E9485] hover:text-[#ECE5D8]"}`,
                  children: opt.label
                },
                opt.id
              )) })
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "Etiqueta do Cap\xEDtulo" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "text",
                  value: activeScene.text.chapterLabel,
                  onChange: (e) => onUpdateText({ chapterLabel: e.target.value }),
                  placeholder: "Ex: PARTE I",
                  className: "w-full bg-[#121110] border border-[#302B26] rounded-md px-3 py-2 text-xs text-[#F2ECE0] placeholder:text-[#696156] focus-visible:outline-2 focus-visible:outline-[#C84332]"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "block space-y-1.5", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs text-[#CFC6B8]", children: "T\xEDtulo Principal" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "text",
                  value: activeScene.text.title,
                  onChange: (e) => onUpdateText({ title: e.target.value }),
                  placeholder: "Ex: D\xDAVIDA",
                  className: "w-full bg-[#121110] border border-[#302B26] rounded-md px-3 py-2 text-xs text-[#F2ECE0] placeholder:text-[#696156] focus-visible:outline-2 focus-visible:outline-[#C84332]"
                }
              )
            ] }),
            activeScene.text.style === "title-card" && /* @__PURE__ */ jsx(
              ToggleRow,
              {
                label: "Selo Caligr\xE1fico Dourado",
                description: "Emblema oriental animado atr\xE1s do t\xEDtulo",
                checked: activeScene.text.showSeal,
                onChange: (showSeal) => onUpdateText({ showSeal })
              }
            )
              ]})
            ]})
          ] })
        ] })
      ]
    }
  );
});
export {
  RightDock
};
