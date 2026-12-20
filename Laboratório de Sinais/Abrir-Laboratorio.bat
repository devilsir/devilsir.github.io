@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
 echo Instale o Node.js ou use python -m http.server 4186 --bind 127.0.0.1
 pause
 exit /b 1
)
echo Abra http://127.0.0.1:4186/ no Chrome. Para encerrar, pressione Ctrl+C.
node server.cjs
if errorlevel 1 pause
