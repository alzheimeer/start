@echo off
REM ============================================================================
REM Script para Ejecutar Todos los Tests - Windows
REM ============================================================================

echo.
echo ========================================
echo   Start.gg Clone - Ejecutar Tests
REM ========================================
echo.

REM Verificar que los proyectos existen
if not exist "startgg-frontend\package.json" (
    echo ERROR: No se encontró el proyecto frontend
    echo Ejecuta primero: ai-execution\bootstrap\run-init-from-scratch.bat
    pause
    exit /b 1
)

if not exist "startgg-backend\package.json" (
    echo ERROR: No se encontró el proyecto backend
    echo Ejecuta primero: ai-execution\bootstrap\run-init-from-scratch.bat
    pause
    exit /b 1
)

echo ✅ Proyectos encontrados
echo.

REM Tests del frontend
echo 🎨 Ejecutando tests del frontend...
echo ========================================
cd startgg-frontend
call npm run test:ci
set FRONTEND_EXIT_CODE=%errorlevel%
cd ..

echo.

REM Tests del backend
echo ⚙️ Ejecutando tests del backend...
echo ========================================
cd startgg-backend
call npm run test:ci
set BACKEND_EXIT_CODE=%errorlevel%
cd ..

echo.

REM Verificar resultados
echo ========================================
echo   📊 RESULTADOS DE TESTS
echo ========================================
echo.

if %FRONTEND_EXIT_CODE% equ 0 (
    echo ✅ Frontend: Todos los tests pasaron
) else (
    echo ❌ Frontend: Algunos tests fallaron
)

if %BACKEND_EXIT_CODE% equ 0 (
    echo ✅ Backend: Todos los tests pasaron
) else (
    echo ❌ Backend: Algunos tests fallaron
)

echo.

if %FRONTEND_EXIT_CODE% equ 0 if %BACKEND_EXIT_CODE% equ 0 (
    echo ========================================
    echo   🎉 TODOS LOS TESTS PASARON EXITOSAMENTE
    echo ========================================
    echo.
    echo 📊 Resumen:
    echo    - Tests de Frontend: ✅ Exitosos
    echo    - Tests de Backend: ✅ Exitosos
    echo.
    echo 📋 Próximos pasos:
    echo    1. Verificar salud del sistema: scripts\health-check.bat
    echo    2. Iniciar servicios: scripts\start-all.bat
    echo    3. Acceder a la aplicación: http://localhost:4200
    echo.
    exit /b 0
) else (
    echo ========================================
    echo   ❌ ALGUNOS TESTS FALLARON
    echo ========================================
    echo.
    echo 📊 Resumen:
    if %FRONTEND_EXIT_CODE% equ 0 (
        echo    - Tests de Frontend: ✅ Exitosos
    ) else (
        echo    - Tests de Frontend: ❌ Fallaron
    )
    if %BACKEND_EXIT_CODE% equ 0 (
        echo    - Tests de Backend: ✅ Exitosos
    ) else (
        echo    - Tests de Backend: ❌ Fallaron
    )
    echo.
    echo 🔧 Soluciones sugeridas:
    echo    1. Revisar logs de tests arriba
    echo    2. Verificar configuración de base de datos de test
    echo    3. Asegurar que todas las dependencias están instaladas
    echo    4. Ejecutar tests individuales para debugging:
    if %FRONTEND_EXIT_CODE% neq 0 (
        echo       - Frontend: cd startgg-frontend ^&^& npm run test
    )
    if %BACKEND_EXIT_CODE% neq 0 (
        echo       - Backend: cd startgg-backend ^&^& npm run test
    )
    echo.
    exit /b 1
)

pause