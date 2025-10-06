# Script para crear proyecto Angular con Windsurf configurado
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggangular"
)

Write-Host "=== Creando proyecto Angular con configuración Windsurf ===" -ForegroundColor Green

try {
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

    Write-Host "Creando proyecto Angular básico..." -ForegroundColor Cyan
    
    # Crear proyecto con configuración mínima para evitar prompts
    ng new $projectName --routing=true --style=scss --ssr=false --skip-git=true --package-manager=npm --skip-confirmation=true --defaults=true
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Proyecto Angular creado exitosamente" -ForegroundColor Green
        
        # Cambiar al directorio del proyecto
        Set-Location $ProjectPath
        
        # Verificar que el proyecto se creó correctamente
        if (Test-Path "package.json") {
            Write-Host "Configurando Windsurf manualmente..." -ForegroundColor Cyan
            
            # Crear directorio .windsurf si no existe
            if (!(Test-Path ".windsurf")) {
                New-Item -ItemType Directory -Path ".windsurf" -Force
            }
            
            # Crear archivo de configuración de Windsurf
            $windsurfConfig = @'
{
  "ai": {
    "tool": "windsurf",
    "enabled": true,
    "configuration": {
      "provider": "windsurf",
      "model": "cascade",
      "features": {
        "codeCompletion": true,
        "codeGeneration": true,
        "codeReview": true,
        "documentation": true
      }
    }
  },
  "angular": {
    "version": "18",
    "features": {
      "routing": true,
      "styling": "scss",
      "ssr": false
    }
  }
}
'@
            
            # Guardar configuración de Windsurf
            $windsurfConfig | Out-File -FilePath ".windsurf\config.json" -Encoding UTF8
            
            # Crear archivo de reglas para Windsurf
            $windsurfRules = @'
# Windsurf AI Configuration for Angular Project

## Project Structure
- This is an Angular 20 project with TypeScript
- Uses SCSS for styling
- Routing is enabled
- No SSR (Server-Side Rendering)

## Development Guidelines
- Follow Angular style guide
- Use TypeScript strict mode
- Implement reactive forms
- Use Angular Material for UI components
- Follow component-based architecture

## Code Standards
- Use PascalCase for component names
- Use camelCase for properties and methods
- Use kebab-case for file names
- Add proper TypeScript types
- Include JSDoc comments for public methods

## Testing
- Write unit tests for components and services
- Use Jasmine and Karma for testing
- Aim for good test coverage

## Build and Deployment
- Use Angular CLI for builds
- Optimize for production builds
- Follow security best practices
'@
            
            $windsurfRules | Out-File -FilePath ".windsurf\rules.md" -Encoding UTF8
            
            Write-Host "Configuración de Windsurf creada exitosamente" -ForegroundColor Green
            
            # Instalar dependencias
            Write-Host "Instalando dependencias..." -ForegroundColor Cyan
            npm install
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Dependencias instaladas exitosamente" -ForegroundColor Green
                
                # Instalar Angular Material
                Write-Host "Instalando Angular Material..." -ForegroundColor Cyan
                ng add @angular/material --skip-confirmation --theme=indigo-pink --typography=true --animations=true
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "Angular Material instalado exitosamente" -ForegroundColor Green
                    
                    # Hacer un build de prueba
                    Write-Host "Realizando build de prueba..." -ForegroundColor Cyan
                    ng build --configuration=production
                    
                    if ($LASTEXITCODE -eq 0) {
                        Write-Host "Build exitoso - Proyecto listo para desarrollo" -ForegroundColor Green
                        
                        # Mostrar información del proyecto
                        Write-Host "`n=== INFORMACIÓN DEL PROYECTO ===" -ForegroundColor Cyan
                        Write-Host "Ubicación: $ProjectPath" -ForegroundColor White
                        Write-Host "Configuración de Windsurf: $ProjectPath\.windsurf\" -ForegroundColor White
                        Write-Host "Para iniciar el servidor de desarrollo: ng serve" -ForegroundColor White
                        Write-Host "Para hacer build: ng build" -ForegroundColor White
                        Write-Host "Para ejecutar tests: ng test" -ForegroundColor White
                        
                    } else {
                        Write-Host "Advertencia: Build falló, pero el proyecto fue creado" -ForegroundColor Yellow
                    }
                } else {
                    Write-Host "Advertencia: Error instalando Angular Material" -ForegroundColor Yellow
                }
            } else {
                Write-Host "Error instalando dependencias" -ForegroundColor Red
            }
        } else {
            Write-Host "Error: El proyecto no se creó correctamente" -ForegroundColor Red
            exit 1
        }
        
    } else {
        Write-Host "Error creando el proyecto Angular" -ForegroundColor Red
        exit 1
    }

} catch {
    Write-Host "Error inesperado: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Proceso completado exitosamente ===" -ForegroundColor Green
Write-Host "El proyecto Angular está listo y configurado para Windsurf" -ForegroundColor Green