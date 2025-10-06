# Script simple para crear proyecto Angular con Windsurf
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
)

Write-Host "=== Iniciando creación de proyecto Angular ===" -ForegroundColor Green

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

# Cambiar al directorio padre
Set-Location $parentDir
$projectName = Split-Path $ProjectPath -Leaf

Write-Host "Creando proyecto Angular..." -ForegroundColor Cyan

# Crear proyecto Angular con configuración básica
ng new $projectName --routing=true --style=scss --ssr=false --skip-git=true --package-manager=npm --defaults=true

if ($LASTEXITCODE -eq 0) {
    Write-Host "Proyecto creado exitosamente" -ForegroundColor Green
    
    # Cambiar al directorio del proyecto
    Set-Location $ProjectPath
    
    # Crear configuración de Windsurf
    Write-Host "Configurando Windsurf..." -ForegroundColor Cyan
    
    # Crear directorio .windsurf
    New-Item -ItemType Directory -Path ".windsurf" -Force
    
    # Crear archivo de configuración
    $config = '{"ai":{"tool":"windsurf","enabled":true},"angular":{"version":"18","routing":true,"styling":"scss"}}'
    $config | Out-File -FilePath ".windsurf\config.json" -Encoding UTF8
    
    # Crear archivo de reglas
    $rules = "# Angular + Windsurf Project`n## Use Angular best practices`n## TypeScript strict mode`n## Component-based architecture"
    $rules | Out-File -FilePath ".windsurf\rules.md" -Encoding UTF8
    
    Write-Host "Configuración de Windsurf completada" -ForegroundColor Green
    
    # Instalar dependencias
    Write-Host "Instalando dependencias..." -ForegroundColor Cyan
    npm install
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Dependencias instaladas" -ForegroundColor Green
        
        # Instalar Angular Material
        Write-Host "Instalando Angular Material..." -ForegroundColor Cyan
        ng add @angular/material --skip-confirmation --theme=indigo-pink --typography=true --animations=true
        
        Write-Host "Proyecto Angular listo!" -ForegroundColor Green
        Write-Host "Ubicación: $ProjectPath" -ForegroundColor White
        Write-Host "Para iniciar: ng serve" -ForegroundColor White
        
    } else {
        Write-Host "Error instalando dependencias" -ForegroundColor Red
    }
} else {
    Write-Host "Error creando proyecto" -ForegroundColor Red
}

Write-Host "=== Proceso completado ===" -ForegroundColor Green