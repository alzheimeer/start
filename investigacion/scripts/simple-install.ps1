3 Instalacion simple de Angular 20.3 + NgRx 20
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
)

Write-Host "=== INSTALACION ANGULAR 20 + NGRX 20 ===" -ForegroundColor Green

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
Write-Host "Node.js: $nodeVersion" -ForegroundColor Green

# Verificar Angular CLI
Write-Host "Verificando Angular CLI..." -ForegroundColor Yellow
ng version --skip-confirmation
if ($LASTEXITCODE -ne 0) {
    Write-Host "Instalando Angular CLI 20.3.0..." -ForegroundColor Yellow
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
    Write-Host "Proyecto creado exitosamente" -ForegroundColor Green
    
    # Cambiar al directorio del proyecto
    Set-Location $ProjectPath
    
    # Instalar Angular Material
    Write-Host "Instalando Angular Material 20.3.0..." -ForegroundColor Yellow
    ng add @angular/material@20.3.0 --skip-confirmation --theme=indigo-pink --typography=true --animations=true
    
    # Instalar NgRx 20.0.0
    Write-Host "Instalando NgRx 20.0.0..." -ForegroundColor Yellow
    npm install @ngrx/store@20.0.0 @ngrx/effects@20.0.0 @ngrx/store-devtools@20.0.0
    
    # Verificar instalación
    Write-Host "Verificando instalación..." -ForegroundColor Yellow
    npm list --depth=0 | findstr "ngrx"
    
    Write-Host "=== INSTALACION COMPLETADA ===" -ForegroundColor Green
    Write-Host "Proyecto en: $ProjectPath" -ForegroundColor Green
} else {
    Write-Host "=== ERROR EN LA INSTALACION ===" -ForegroundColor Red
}