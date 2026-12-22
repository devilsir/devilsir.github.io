# ESCALA — Do Quark às Galáxias

Abra esta pasta por HTTP. A entrada estática é index.html; os arquivos em assets vêm do build Vite. O projeto editável está em codigo-fonte (sem node_modules). Para recompilar, rode npm ci e npm run build dentro de codigo-fonte, copie o novo index.html e assets de dist para cá e mantenha uma única inclusão de ../central-pwa-nav.js?v=1 na entrada. O app usa fontes remotas com alternativas locais do sistema.

Narração das legendas (voz Antonio, a mesma da marcha dos cátions): os MP3 ficam em narracao/ e em codigo-fonte/public/narracao. Se mudar uma legenda em chapters.js, rode python narracao/gerar.py dentro de codigo-fonte, recompile e copie também dist/narracao para cá.
