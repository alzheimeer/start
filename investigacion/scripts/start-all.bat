@echo off
echo ===================================================
echo    START.GG PROJECT - AUTOMATED STARTUP SCRIPT
echo ===================================================
echo.

REM Verificar si PowerShell está disponible
powershell -Command "Write-Host 'PowerShell disponible'" >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: PowerShell no está disponible
    pause
    exit /b 1
)

echo [1/3] Ejecutando instalación automatizada del frontend...
powershell -ExecutionPolicy Bypass -File "%~dp0install-frontend-automated.ps1"
if %errorlevel% neq 0 (
    echo ERROR: Falló la instalación del frontend
    pause
    exit /b 1
)

echo.
echo [2/3] Ejecutando validación de la instalación...
powershell -ExecutionPolicy Bypass -File "%~dp0validate-installation.ps1"
if %errorlevel% neq 0 (
    echo WARNING: Algunos tests de validación fallaron, pero continuando...
)

echo.
echo [3/3] Iniciando servicios...
echo.

echo Iniciando frontend en puerto 4200...
cd /d "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
start "Frontend - Start.gg" cmd /k "ng serve --host 0.0.0.0 --port 4200"

REM Verificar si el backend existe antes de intentar iniciarlo
if exist "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggnestjs\package.json" (
    echo Iniciando backend en puerto 3000...
    cd /d "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggnestjs"
    start "Backend - Start.gg" cmd /k "npm run start:dev"
) else (
    echo Backend no encontrado - será creado en la siguiente fase
)

echo.
echo ===================================================
echo              SERVICIOS INICIADOS
echo ===================================================
echo Frontend: http://localhost:4200
echo Backend:  http://localhost:8081 (si está disponible)
echo.
echo Logs disponibles en: investigacion\logs\
echo.
echo Presiona cualquier tecla para continuar...
pause >nul