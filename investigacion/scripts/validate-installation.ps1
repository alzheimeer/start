# Script de validación automatizada para la instalación
# Verifica que todo esté funcionando correctamente usando CURL

param(
    [string]$FrontendPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular",
    [string]$BackendPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggnestjs",
    [string]$LogFile = "C:\Users\fogni\OneDrive\Escritorio\newstargg\investigacion\logs\validation.log"
)

# Función de logging
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $LogFile -Value $logEntry
}

# Crear directorio de logs si no existe
$logDir = Split-Path $LogFile -Parent
if (!(Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force
}

Write-Log "=== INICIANDO VALIDACIÓN AUTOMATIZADA ===" "INFO"

$validationResults = @{
    "frontend_build" = $false
    "frontend_serve" = $false
    "frontend_health" = $false
    "backend_build" = $false
    "backend_serve" = $false
    "backend_health" = $false
}

try {
    # Validar Frontend
    if (Test-Path $FrontendPath) {
        Write-Log "Validando Frontend en $FrontendPath..." "INFO"
        Set-Location $FrontendPath
        
        # Test build
        Write-Log "Ejecutando ng build..." "INFO"
        ng build --configuration=development 2>&1 | Tee-Object -Append -FilePath $LogFile
        if ($LASTEXITCODE -eq 0) {
            $validationResults["frontend_build"] = $true
            Write-Log "✓ Frontend build exitoso" "INFO"
        } else {
            Write-Log "✗ Frontend build falló" "ERROR"
        }
        
        # Test serve (en background)
        Write-Log "Iniciando servidor de desarrollo frontend..." "INFO"
        $frontendProcess = Start-Process -FilePath "ng" -ArgumentList "serve", "--host", "0.0.0.0", "--port", "4200" -PassThru
        
        if ($frontendProcess) {
            $validationResults["frontend_serve"] = $true
            Write-Log "✓ Servidor frontend iniciado (PID: $($frontendProcess.Id))" "INFO"
            
            # Esperar a que el servidor esté listo
            Start-Sleep -Seconds 30
            
            # Test health check con CURL
            Write-Log "Probando health check frontend con CURL..." "INFO"
            try {
                $curlResult = curl -s -o /dev/null -w "%{http_code}" http://localhost:4200 2>$null
                if ($curlResult -eq "200") {
                    $validationResults["frontend_health"] = $true
                    Write-Log "✓ Frontend health check exitoso (HTTP 200)" "INFO"
                } else {
                    Write-Log "✗ Frontend health check falló (HTTP $curlResult)" "ERROR"
                }
            } catch {
                Write-Log "✗ Error ejecutando CURL para frontend: $($_.Exception.Message)" "ERROR"
            }
            
            # Detener servidor frontend
            Stop-Process -Id $frontendProcess.Id -Force
            Write-Log "Servidor frontend detenido" "INFO"
        } else {
            Write-Log "✗ No se pudo iniciar servidor frontend" "ERROR"
        }
    } else {
        Write-Log "✗ Directorio frontend no encontrado: $FrontendPath" "ERROR"
    }
    
    # Validar Backend (si existe)
    if (Test-Path $BackendPath) {
        Write-Log "Validando Backend en $BackendPath..." "INFO"
        Set-Location $BackendPath
        
        # Test build
        Write-Log "Ejecutando npm run build..." "INFO"
        npm run build 2>&1 | Tee-Object -Append -FilePath $LogFile
        if ($LASTEXITCODE -eq 0) {
            $validationResults["backend_build"] = $true
            Write-Log "✓ Backend build exitoso" "INFO"
        } else {
            Write-Log "✗ Backend build falló" "ERROR"
        }
        
        # Test serve (en background)
        Write-Log "Iniciando servidor de desarrollo backend..." "INFO"
        $backendProcess = Start-Process -FilePath "npm" -ArgumentList "run", "start:dev" -PassThru
        
        if ($backendProcess) {
            $validationResults["backend_serve"] = $true
            Write-Log "✓ Servidor backend iniciado (PID: $($backendProcess.Id))" "INFO"
            
            # Esperar a que el servidor esté listo
            Start-Sleep -Seconds 20
            
            # Test health check con CURL
            Write-Log "Probando health check backend con CURL..." "INFO"
            try {
                $curlResult = curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/health 2>$null
                if ($curlResult -eq "200") {
                    $validationResults["backend_health"] = $true
                    Write-Log "✓ Backend health check exitoso (HTTP 200)" "INFO"
                } else {
                    Write-Log "✗ Backend health check falló (HTTP $curlResult)" "ERROR"
                }
            } catch {
                Write-Log "✗ Error ejecutando CURL para backend: $($_.Exception.Message)" "ERROR"
            }
            
            # Detener servidor backend
            Stop-Process -Id $backendProcess.Id -Force
            Write-Log "Servidor backend detenido" "INFO"
        } else {
            Write-Log "✗ No se pudo iniciar servidor backend" "ERROR"
        }
    } else {
        Write-Log "⚠ Directorio backend no encontrado: $BackendPath (será creado posteriormente)" "WARN"
    }
    
    # Resumen de validación
    Write-Log "=== RESUMEN DE VALIDACIÓN ===" "INFO"
    $totalTests = $validationResults.Count
    $passedTests = ($validationResults.Values | Where-Object { $_ -eq $true }).Count
    
    foreach ($test in $validationResults.GetEnumerator()) {
        $status = if ($test.Value) { "✓ PASS" } else { "✗ FAIL" }
        Write-Log "$($test.Key): $status" "INFO"
    }
    
    Write-Log "Tests pasados: $passedTests/$totalTests" "INFO"
    
    if ($passedTests -eq $totalTests) {
        Write-Log "=== VALIDACIÓN COMPLETADA EXITOSAMENTE ===" "INFO"
        exit 0
    } else {
        Write-Log "=== VALIDACIÓN FALLÓ - REVISAR ERRORES ===" "ERROR"
        exit 1
    }
    
} catch {
    Write-Log "Error inesperado durante validación: $($_.Exception.Message)" "ERROR"
    Write-Log "Stack trace: $($_.ScriptStackTrace)" "ERROR"
    exit 1
}