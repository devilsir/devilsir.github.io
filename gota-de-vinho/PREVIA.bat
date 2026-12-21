@echo off
setlocal
cd /d "%~dp0"
title Dentro de uma Gota de Vinho
echo Abra http://127.0.0.1:8768/gota-de-vinho/ no navegador.
echo Para encerrar o servidor, pressione Ctrl+C.
python previa.py
if errorlevel 1 (
  echo Se a previa ja estiver rodando no projeto sim, use http://127.0.0.1:8768/gota-de-vinho/
  pause
)
endlocal
