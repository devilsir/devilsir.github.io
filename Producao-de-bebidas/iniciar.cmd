@echo off
rem Da Terra ao Copo - inicia o servidor local e abre o navegador
cd /d "%~dp0app"
start "" http://localhost:8765
node servidor.mjs 8765
