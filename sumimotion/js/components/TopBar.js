import { jsx, jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { Download } from "lucide-react";
function TopBar({
  onResetProject,
  onSaveProject,
  onLoadProjectFile,
  onPlayFullSequence,
  onOpenExport
}) {
  const fileInputRef = useRef(null);
  return /* @__PURE__ */ jsxs("header", { className: "h-[52px] shrink-0 bg-[#181614] border-b border-[#2A2622] px-5 flex items-center justify-between gap-8", children: [
    /* @__PURE__ */ jsx(
      "span",
      {
        className: "text-lg font-semibold tracking-[0.06em] text-[#F2ECE0] whitespace-nowrap shrink-0",
        style: { fontFamily: "var(--font-display)" },
        children: "SumiMotion"
      }
    ),
    /* @__PURE__ */ jsxs("nav", { "aria-label": "A\xE7\xF5es do projeto", className: "hidden md:flex items-center gap-6 text-sm text-[#B8AEA0]", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onPlayFullSequence,
          className: "hover:text-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332] rounded px-1 py-1",
          children: "Ver Sequ\xEAncia"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onSaveProject,
          className: "hover:text-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332] rounded px-1 py-1",
          children: "Salvar Projeto"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: () => fileInputRef.current?.click(),
          className: "hover:text-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332] rounded px-1 py-1",
          children: "Abrir JSON"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          onClick: onResetProject,
          className: "hover:text-[#F2ECE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332] rounded px-1 py-1",
          children: "Restaurar Demo"
        }
      ),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: fileInputRef,
          type: "file",
          accept: "application/json,.json",
          "aria-label": "Importar arquivo JSON do projeto",
          className: "hidden",
          onChange: (e) => {
            const file = e.target.files?.[0];
            if (file) onLoadProjectFile(file);
            e.target.value = "";
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex items-center shrink-0", children: /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: onOpenExport,
        className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FAF6EE] bg-[#C84332] hover:bg-[#D94D3B] active:bg-[#B23829] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2A957]",
        children: [
          /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
          "Exportar V\xEDdeo"
        ]
      }
    ) })
  ] });
}
export {
  TopBar
};
