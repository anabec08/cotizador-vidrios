@echo off
setlocal
set "ROOT=%~dp0"
set "URL=http://127.0.0.1:8123/html/"

rem If the local server is already serving the right folder, just open the app.
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 3; exit 0 } catch { exit 1 }" >nul 2>&1
if %errorlevel%==0 goto OPEN

rem Another server may be holding port 8123 from a different folder: free it.
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":8123" ^| findstr "LISTENING"') do taskkill /PID %%P /F >nul 2>&1

rem Start the server rooted at this folder, in the background.
start "Servidor cotizador" /D "%ROOT%" /B python -m http.server 8123 --bind 127.0.0.1
timeout /t 2 /nobreak >nul

:OPEN
start "" "%URL%"
endlocal
