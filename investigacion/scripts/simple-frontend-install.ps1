# Script simplificado para instalar Angular frontend
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
)

Write-Host "=== INICIANDO INSTALACIÓN DE FRONTEND ANGULAR ===" -ForegroundColor Green

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Node.js no está instalado" -ForegroundColor Red
    exit 1
}
Write-Host "Node.js detectado: $nodeVersion" -ForegroundColor Green

# Verificar Angular CLI
Write-Host "Verificando Angular CLI..." -ForegroundColor Yellow
ng version --skip-confirmation 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Instalando Angular CLI..." -ForegroundColor Yellow
    npm install -g @angular/cli@latest
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error instalando Angular CLI" -ForegroundColor Red
        exit 1
    }
}

# Eliminar proyecto existente si existe
if (Test-Path $ProjectPath) {
    Write-Host "Eliminando proyecto existente..." -ForegroundColor Yellow
    Remove-Item -Path $ProjectPath -Recurse -Force
}

# Crear directorio padre si no existe
$parentDir = Split-Path $ProjectPath -Parent
if (!(Test-Path $parentDir)) {
    New-Item -ItemType Directory -Path $parentDir -Force
}

# Crear nuevo proyecto Angular
Write-Host "Creando proyecto Angular..." -ForegroundColor Yellow
$projectName = Split-Path $ProjectPath -Leaf
Set-Location $parentDir

ng new $projectName --routing=true --style=scss --ssr=false --skip-git=true --package-manager=npm

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error creando proyecto Angular" -ForegroundColor Red
    exit 1
}

# Cambiar al directorio del proyecto
Set-Location $ProjectPath
Write-Host "Proyecto creado exitosamente en: $ProjectPath" -ForegroundColor Green

# Instalar Angular Material
Write-Host "Instalando Angular Material..." -ForegroundColor Yellow
ng add @angular/material --skip-confirmation --theme=indigo-pink --typography=true --animations=true

# Verificar instalación con build
Write-Host "Ejecutando build de prueba..." -ForegroundColor Yellow
ng build

if ($LASTEXITCODE -eq 0) {
    Write-Host "=== INSTALACIÓN COMPLETADA EXITOSAMENTE ===" -ForegroundColor Green
    Write-Host "Proyecto creado en: $ProjectPath" -ForegroundColor Green
    Write-Host "Para iniciar: cd $ProjectPath && ng serve" -ForegroundColor Green
} else {
    Write-Host "Error en build de prueba" -ForegroundColor Red
    exit 1
}