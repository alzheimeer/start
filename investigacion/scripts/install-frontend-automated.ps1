# Script de instalación automatizada para Angular 20 + NgRx 20
# Sin intervención manual requerida

param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular",
    [string]$LogFile = "C:\Users\fogni\OneDrive\Escritorio\newstargg\investigacion\logs\frontend-install.log"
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

Write-Log "=== INICIANDO INSTALACIÓN AUTOMATIZADA DE FRONTEND ===" "INFO"

try {
    # Verificar Node.js
    Write-Log "Verificando Node.js..." "INFO"
    $nodeVersion = node --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Node.js no está instalado. Por favor instale Node.js 22.x" "ERROR"
        exit 1
    }
    Write-Log "Node.js detectado: $nodeVersion" "INFO"

    # Verificar Angular CLI
    Write-Log "Verificando Angular CLI..." "INFO"
    $ngVersion = ng version --skip-confirmation 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Instalando Angular CLI 20.3.0..." "INFO"
        npm install -g @angular/cli@20.3.0 2>&1 | Tee-Object -Append -FilePath $LogFile
        if ($LASTEXITCODE -ne 0) {
            Write-Log "Error instalando Angular CLI" "ERROR"
            exit 1
        }
    }

    # Eliminar proyecto existente si existe
    if (Test-Path $ProjectPath) {
        Write-Log "Eliminando proyecto existente en $ProjectPath..." "INFO"
        Remove-Item -Path $ProjectPath -Recurse -Force
    }

    # Crear directorio padre si no existe
    $parentDir = Split-Path $ProjectPath -Parent
    if (!(Test-Path $parentDir)) {
        New-Item -ItemType Directory -Path $parentDir -Force
    }

    # Crear nuevo proyecto Angular sin SSR y completamente no interactivo
    Write-Log "Creando proyecto Angular 20..." "INFO"
    $projectName = Split-Path $ProjectPath -Leaf
    Set-Location $parentDir
    
    # Configurar variables de entorno para evitar prompts interactivos
    $env:NG_CLI_ANALYTICS = "false"
    $env:NG_DISABLE_VERSION_CHECK = "true"
    
    ng new $projectName --routing=true --style=scss --ssr=false --skip-git=true --skip-confirmation=true --package-manager=npm --defaults=true --interactive=false 2>&1 | Tee-Object -Append -FilePath $LogFile
    
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Error creando proyecto Angular" "ERROR"
        exit 1
    }

    # Cambiar al directorio del proyecto
    Set-Location $ProjectPath
    Write-Log "Proyecto creado exitosamente en: $ProjectPath" "INFO"

    # Instalar Angular Material con configuración automática
    Write-Log "Instalando Angular Material 20.3.0..." "INFO"
    ng add @angular/material@20.3.0 --skip-confirmation --theme=indigo-pink --typography=true --animations=true 2>&1 | Tee-Object -Append -FilePath $LogFile
    
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Error instalando Angular Material" "ERROR"
        exit 1
    }

    # Instalar NgRx 20.0.0
    Write-Log "Instalando NgRx 20.0.0..." "INFO"
    npm install @ngrx/store@20.0.0 @ngrx/effects@20.0.0 @ngrx/store-devtools@20.0.0 --save 2>&1 | Tee-Object -Append -FilePath $LogFile
    
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Error instalando paquetes NgRx principales" "ERROR"
        exit 1
    }

    # Instalar paquetes NgRx adicionales
    Write-Log "Instalando paquetes NgRx adicionales..." "INFO"
    npm install @ngrx/router-store@20.0.0 @ngrx/entity@20.0.0 --save 2>&1 | Tee-Object -Append -FilePath $LogFile
    
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Error instalando paquetes NgRx adicionales" "ERROR"
        exit 1
    }

    # Build de prueba
    Write-Log "Ejecutando build de prueba..." "INFO"
    ng build --configuration=development 2>&1 | Tee-Object -Append -FilePath $LogFile
    
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Error en build de prueba" "ERROR"
        exit 1
    }

    Write-Log "=== INSTALACIÓN COMPLETADA EXITOSAMENTE ===" "INFO"
    Write-Log "Proyecto creado en: $ProjectPath" "INFO"
    Write-Log "Para iniciar el servidor de desarrollo: cd $ProjectPath && ng serve" "INFO"

} catch {
    Write-Log "Error inesperado: $($_.Exception.Message)" "ERROR"
    Write-Log "Stack trace: $($_.ScriptStackTrace)" "ERROR"
    exit 1
}