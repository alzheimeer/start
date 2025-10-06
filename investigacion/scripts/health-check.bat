@echo off
REM ============================================================================
REM Script de Verificación de Salud del Sistema - Windows
REM ============================================================================

echo.
echo ========================================
echo   Start.gg Clone - Health Check
echo ========================================
echo.

set FRONTEND_HEALTHY=false
set BACKEND_HEALTHY=false
set DB_HEALTHY=false
set REDIS_HEALTHY=false

REM Verificar frontend
echo 🎨 Verificando frontend...
curl -f http://localhost:4200/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend: Saludable
    set FRONTEND_HEALTHY=true
) else (
    echo ❌ Frontend: No disponible
    set FRONTEND_HEALTHY=false
)

REM Verificar backend
echo ⚙️ Verificando backend...
curl -f http://localhost:8081/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend: Saludable
    set BACKEND_HEALTHY=true
) else (
    echo ❌ Backend: No disponible
    set BACKEND_HEALTHY=false
)

REM Verificar base de datos
echo 🗄️ Verificando PostgreSQL...
docker exec startgg_postgres_dev pg_isready -U startgg_user -d startgg_dev >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ PostgreSQL: Saludable
    set DB_HEALTHY=true
) else (
    echo ❌ PostgreSQL: No disponible
    set DB_HEALTHY=false
)

REM Verificar Redis
echo 🔴 Verificando Redis...
docker exec startgg_redis_dev redis-cli -a redis_secure_password_2024 ping >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Redis: Saludable
    set REDIS_HEALTHY=true
) else (
    echo ❌ Redis: No disponible
    set REDIS_HEALTHY=false
)

echo.

REM Verificar servicios de monitoreo
echo 📊 Verificando servicios de monitoreo...

REM Verificar Prometheus
curl -f http://localhost:9090/-/healthy >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Prometheus: Saludable
) else (
    echo ❌ Prometheus: No disponible
)

REM Verificar Grafana
curl -f http://localhost:3001/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Grafana: Saludable
) else (
    echo ❌ Grafana: No disponible
)

echo.

REM Resultado final
if "%FRONTEND_HEALTHY%"=="true" if "%BACKEND_HEALTHY%"=="true" if "%DB_HEALTHY%"=="true" if "%REDIS_HEALTHY%"=="true" (
    echo ========================================
    echo   🎉 SISTEMA COMPLETAMENTE SALUDABLE
    echo ========================================
    echo.
    echo 🔗 URLs disponibles:
    echo    - Frontend: http://localhost:4200
    echo    - Backend API: http://localhost:8081
    echo    - Health Check: http://localhost:8081/health
    echo    - Grafana: http://localhost:3001
    echo    - Prometheus: http://localhost:9090
    echo.
    echo 📊 Estado de servicios:
    echo    - Frontend: ✅ Funcionando
    echo    - Backend: ✅ Funcionando
    echo    - PostgreSQL: ✅ Funcionando
    echo    - Redis: ✅ Funcionando
    echo.
    exit /b 0
) else (
    echo ========================================
    echo   ⚠️ ALGUNOS SERVICIOS TIENEN PROBLEMAS
    echo ========================================
    echo.
    echo 📊 Estado de servicios:
    if "%FRONTEND_HEALTHY%"=="true" (
        echo    - Frontend: ✅ Funcionando
    ) else (
        echo    - Frontend: ❌ Con problemas
    )
    if "%BACKEND_HEALTHY%"=="true" (
        echo    - Backend: ✅ Funcionando
    ) else (
        echo    - Backend: ❌ Con problemas
    )
    if "%DB_HEALTHY%"=="true" (
        echo    - PostgreSQL: ✅ Funcionando
    ) else (
        echo    - PostgreSQL: ❌ Con problemas
    )
    if "%REDIS_HEALTHY%"=="true" (
        echo    - Redis: ✅ Funcionando
    ) else (
        echo    - Redis: ❌ Con problemas
    )
    echo.
    echo 🔧 Soluciones sugeridas:
    echo    1. Verificar que todos los servicios estén iniciados: scripts\start-all.bat
    echo    2. Revisar logs de Docker: docker-compose logs
    echo    3. Reiniciar servicios problemáticos
    echo    4. Ejecutar recuperación automática: ai-execution\recovery\auto-recovery.bat
    echo.
    exit /b 1
)

pause