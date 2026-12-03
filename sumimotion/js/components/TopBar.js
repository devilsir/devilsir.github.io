import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";

function Action({ icon: Icon, children, ...props }) {
  return jsxs("button", {
    type: "button", ...props,
    children: [Icon && jsx(Icon, { size: 17, "aria-hidden": true }), children]
  });
}

export function TopBar({
  onResetProject, onSaveProject, onLoadProjectFile, onOpenExport
}) {
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  useEffect(() => {
    function closeOutside(event) {
      const menu = menuRef.current;
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function runProjectAction(action) {
    menuRef.current.open = false;
    menuRef.current.querySelector("summary").focus();
    action();
  }

  return jsxs("header", { className: "studio-topbar", children: [
    jsxs("div", { className: "studio-brand", children: [
      jsx("span", { className: "studio-seal", "aria-hidden": true, children: "墨" }),
      jsx("h1", { children: "SumiMotion" })
    ] }),
    jsxs("nav", { className: "studio-project-actions", "aria-label": "Ações do projeto", children: [
      jsxs("details", {
        className: "studio-project-menu", ref: menuRef,
        onKeyDown: (event) => {
          if (event.key !== "Escape" || !menuRef.current.open) return;
          event.preventDefault();
          menuRef.current.open = false;
          menuRef.current.querySelector("summary").focus();
        },
        children: [
          jsx("summary", { className: "studio-button", children: "Projeto" }),
          jsxs("div", { className: "studio-menu-items", children: [
            jsx(Action, { icon: Upload, onClick: () => runProjectAction(() => fileInputRef.current.click()), children: "Abrir projeto ou modelo (.json)" }),
            jsx(Action, { icon: Download, onClick: () => runProjectAction(onSaveProject), children: "Salvar projeto (.json)" }),
            jsx(Action, { icon: RotateCcw, onClick: () => runProjectAction(onResetProject), children: "Restaurar demonstração" })
          ] })
        ]
      }),
      jsx("input", {
        ref: fileInputRef, type: "file", accept: "application/json,.json", hidden: true,
        "aria-label": "Importar arquivo JSON do projeto",
        onChange: (event) => {
          const file = event.target.files?.[0];
          if (file) onLoadProjectFile(file);
          event.target.value = "";
        }
      }),
      jsx(Action, { icon: Download, className: "studio-button studio-button-primary", onClick: onOpenExport,
        children: "Exportar vídeo"
      })
    ] })
  ] });
}
