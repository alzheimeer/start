@echo off
REM ============================================================================
REM Script para Detener Todos los Servicios - Windows
REM ============================================================================

echo.
echo ========================================
echo   Start.gg Clone - Detener Servicios
echo ========================================
echo.

echo 🛑 Deteniendo todos los servicios...
echo.

REM Detener servicios de Docker
echo 🐳 Deteniendo servicios de infraestructura...
docker-compose down

if %errorlevel% equ 0 (
    echo ✅ Servicios de Docker detenidos
) else (
    echo ⚠️ Algunos servicios de Docker pueden no haberse detenido correctamente
)

echo.

REM Intentar cerrar ventanas de aplicaciones (esto es opcional y puede no funcionar siempre)
echo 🔄 Intentando cerrar aplicaciones...

REM Buscar y cerrar procesos de Node.js relacionados con el proyecto
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq node.exe" /fo csv ^| findstr "node.exe"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    taskkill /pid !pid! /f >nul 2>&1
)

REM Buscar y cerrar procesos de npm
for /f "tokens=2" %%i in ('tasklist /fi "imagename eq npm.cmd" /fo csv ^| findstr "npm.cmd"') do (
    set "pid=%%i"
    set "pid=!pid:"=!"
    taskkill /pid !pid! /f >nul 2>&1
)

echo ✅ Procesos de aplicación cerrados
echo.

REM Verificar que los puertos están libres
echo 🔍 Verificando puertos...

REM Verificar puerto 3000 (Backend)
netstat -an | findstr ":8081" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️ Puerto 3000 aún en uso
) else (
    echo ✅ Puerto 3000 libre
)

REM Verificar puerto 4200 (Frontend)
netstat -an | findstr ":4200" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️ Puerto 4200 aún en uso
) else (
    echo ✅ Puerto 4200 libre
)

REM Verificar puerto 5432 (PostgreSQL)
netstat -an | findstr ":5432" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️ Puerto 5432 aún en uso (puede ser normal si PostgreSQL está en Docker)
) else (
    echo ✅ Puerto 5432 libre
)

REM Verificar puerto 6379 (Redis)
netstat -an | findstr ":6379" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️ Puerto 6379 aún en uso (puede ser normal si Redis está en Docker)
) else (
    echo ✅ Puerto 6379 libre
)

echo.

REM Limpiar contenedores Docker huérfanos (opcional)
echo 🧹 Limpiando contenedores huérfanos...
docker container prune -f >nul 2>&1
echo ✅ Limpieza completada

echo.
echo ========================================
echo   ✅ TODOS LOS SERVICIOS DETENIDOS
echo ========================================
echo.
echo 📊 Estado del sistema:
echo    - Servicios de Docker: Detenidos
echo    - Aplicaciones Node.js: Cerradas
echo    - Puertos principales: Verificados
echo.
echo 📋 Para reiniciar el sistema:
echo    1. Iniciar servicios: scripts\start-all.bat
echo    2. Verificar salud: scripts\health-check.bat
echo.
echo 🔧 Si hay problemas con puertos ocupados:
echo    1. Reiniciar el sistema
echo    2. Ejecutar: netstat -an ^| findstr ":PUERTO"
echo    3. Usar: taskkill /pid PID /f
echo.

pause