# Test de instalación simplificado
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
)

Write-Host "=== INICIANDO INSTALACIÓN DE PRUEBA ===" -ForegroundColor Green

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
Write-Host "Node.js: $nodeVersion" -ForegroundColor Green

# Verificar Angular CLI
Write-Host "Verificando Angular CLI..." -ForegroundColor Yellow
try {
    $ngVersion = ng version --skip-confirmation
    Write-Host "Angular CLI disponible" -ForegroundColor Green
} catch {
    Write-Host "Instalando Angular CLI..." -ForegroundColor Yellow
    npm install -g @angular/cli@20.3.0
}

# Eliminar proyecto existente
if (Test-Path $ProjectPath) {
    Write-Host "Eliminando proyecto existente..." -ForegroundColor Yellow
    Remove-Item -Path $ProjectPath -Recurse -Force
}

# Crear proyecto
Write-Host "Creando proyecto Angular..." -ForegroundColor Yellow
$parentDir = Split-Path $ProjectPath -Parent
$projectName = Split-Path $ProjectPath -Leaf

Set-Location $parentDir
ng new $projectName --routing=true --style=scss --ssr=true --skip-git=true --skip-confirmation=true

if ($LASTEXITCODE -eq 0) {
    Write-Host "=== PROYECTO CREADO EXITOSAMENTE ===" -ForegroundColor Green
    Write-Host "Ubicación: $ProjectPath" -ForegroundColor Green
} else {
    Write-Host "=== ERROR EN LA CREACIÓN ===" -ForegroundColor Red
    exit 1
}