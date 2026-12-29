@echo off
chcp 65001 >nul
title CHAT CHAOS - servidor da sala
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 server.py
  goto fim
)
where python >nul 2>nul
if %errorlevel%==0 (
  python server.py
  goto fim
)
echo.
echo   Falta o Python neste computador. Instale em python.org e abra este arquivo de novo.
echo   Sem ele, o jogo ainda funciona por turnos: abra o index.html.
:fim
echo.
pause
