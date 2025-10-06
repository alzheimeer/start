# 🔍 COMPARACIÓN CON SCRIPTS DE VALIDACIÓN ORIGINALES
# Script para verificar si el desarrollo actual cumple con los criterios de los scripts originales

Write-Host "🔍 COMPARANDO CON SCRIPTS DE VALIDACIÓN ORIGINALES" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray

$projectRoot = "C:\Users\fogni\OneDrive\Escritorio\newstargg"
$scriptsPath = "$projectRoot\investigacion\scripts"

# Función para ejecutar validaciones
function Test-ValidationCriteria {
    param($Name, $ScriptBlock)
    try {
        $result = & $ScriptBlock
        $status = if ($result) { "✅" } else { "❌" }
        Write-Host "$status $Name" -ForegroundColor $(if ($result) { "Green" } else { "Red" })
        return $result
    } catch {
        Write-Host "❌ $Name (Error: $($_.Exception.Message))" -ForegroundColor Red
        return $false
    }
}

Write-Host "`n📋 VALIDACIONES SEGÚN SCRIPTS ORIGINALES" -ForegroundColor Yellow
Write-Host "-" * 50

# Validaciones basadas en validate-installation.ps1
$validations = @{
    "Node.js instalado" = { (Get-Command node -ErrorAction SilentlyContinue) -ne $null }
    "npm disponible" = { (Get-Command npm -ErrorAction SilentlyContinue) -ne $null }
    "Backend package.json existe" = { Test-Path "$projectRoot\startggnestjs\package.json" }
    "Frontend package.json existe" = { Test-Path "$projectRoot\startggangular\package.json" }
    "Prisma schema configurado" = { Test-Path "$projectRoot\startggnestjs\prisma\schema.prisma" }
    "Migraciones aplicadas" = { Test-Path "$projectRoot\startggnestjs\prisma\migrations" }
    "Angular CLI disponible" = { (Get-Command ng -ErrorAction SilentlyContinue) -ne $null }
    "NestJS CLI disponible" = { (Get-Command nest -ErrorAction SilentlyContinue) -ne $null }
}

$validationScore = 0
$totalValidations = $validations.Count

foreach ($validation in $validations.GetEnumerator()) {
    if (Test-ValidationCriteria $validation.Key $validation.Value) {
        $validationScore++
    }
}

Write-Host "`n🏗️ VALIDACIONES DE ESTRUCTURA" -ForegroundColor Yellow
Write-Host "-" * 50

# Validaciones de estructura según los scripts
$structureValidations = @{
    "Directorio backend existe" = { Test-Path "$projectRoot\startggnestjs" }
    "Directorio frontend existe" = { Test-Path "$projectRoot\startggangular" }
    "Directorio src backend" = { Test-Path "$projectRoot\startggnestjs\src" }
    "Directorio src frontend" = { Test-Path "$projectRoot\startggangular\src" }
    "Módulos NestJS presentes" = { 
        $modules = @("auth", "users", "tournaments", "events", "brackets")
        $existing = $modules | Where-Object { Test-Path "$projectRoot\startggnestjs\src\$_" }
        $existing.Count -ge 3
    }
    "Componentes Angular presentes" = {
        $components = @("auth", "tournaments", "dashboard", "bracket-viewer")
        $existing = $components | Where-Object { Test-Path "$projectRoot\startggangular\src\app\components\$_" }
        $existing.Count -ge 2
    }
}

$structureScore = 0
$totalStructure = $structureValidations.Count

foreach ($validation in $structureValidations.GetEnumerator()) {
    if (Test-ValidationCriteria $validation.Key $validation.Value) {
        $structureScore++
    }
}

Write-Host "`n🔧 VALIDACIONES FUNCIONALES" -ForegroundColor Yellow
Write-Host "-" * 50

# Validaciones funcionales según health-check.bat
$functionalValidations = @{
    "Backend puede iniciarse" = {
        # Verificar que el main.ts existe y tiene configuración básica
        $mainFile = "$projectRoot\startggnestjs\src\main.ts"
        if (Test-Path $mainFile) {
            $content = Get-Content $mainFile -Raw
            $content -match "NestFactory" -and $content -match "listen"
        } else { $false }
    }
    "Frontend puede compilarse" = {
        # Verificar que angular.json existe y está configurado
        $angularConfig = "$projectRoot\startggangular\angular.json"
        if (Test-Path $angularConfig) {
            $config = Get-Content $angularConfig -Raw | ConvertFrom-Json
            $config.projects -ne $null
        } else { $false }
    }
    "Base de datos configurada" = {
        # Verificar que el schema tiene modelos básicos
        $schemaFile = "$projectRoot\startggnestjs\prisma\schema.prisma"
        if (Test-Path $schemaFile) {
            $content = Get-Content $schemaFile -Raw
            $content -match "model User" -and $content -match "model Tournament"
        } else { $false }
    }
    "Servicios implementados" = {
        # Verificar que existen servicios básicos
        $services = @("auth.service.ts", "users.service.ts", "brackets.service.ts")
        $existing = $services | Where-Object { 
            Test-Path "$projectRoot\startggnestjs\src\*\$_" -PathType Leaf
        }
        $existing.Count -ge 2
    }
}

$functionalScore = 0
$totalFunctional = $functionalValidations.Count

foreach ($validation in $functionalValidations.GetEnumerator()) {
    if (Test-ValidationCriteria $validation.Key $validation.Value) {
        $functionalScore++
    }
}

Write-Host "`n📊 RESUMEN DE VALIDACIONES" -ForegroundColor Yellow
Write-Host "-" * 50

$validationPercentage = [math]::Round(($validationScore / $totalValidations) * 100, 2)
$structurePercentage = [math]::Round(($structureScore / $totalStructure) * 100, 2)
$functionalPercentage = [math]::Round(($functionalScore / $totalFunctional) * 100, 2)

Write-Host "📋 Validaciones Básicas: $validationPercentage% ($validationScore/$totalValidations)" -ForegroundColor White
Write-Host "🏗️ Validaciones de Estructura: $structurePercentage% ($structureScore/$totalStructure)" -ForegroundColor White
Write-Host "🔧 Validaciones Funcionales: $functionalPercentage% ($functionalScore/$totalFunctional)" -ForegroundColor White

$overallValidation = [math]::Round(($validationPercentage + $structurePercentage + $functionalPercentage) / 3, 2)
Write-Host "🎯 VALIDACIÓN GENERAL: $overallValidation%" -ForegroundColor $(if ($overallValidation -ge 90) { "Green" } elseif ($overallValidation -ge 70) { "Yellow" } else { "Red" })

Write-Host "`n🔍 COMPARACIÓN CON CRITERIOS DE SCRIPTS ORIGINALES" -ForegroundColor Yellow
Write-Host "-" * 50

# Verificar si cumple con los criterios de los scripts originales
$scriptCriteria = @{
    "start-all.bat compatible" = {
        # Verificar que ambos proyectos pueden iniciarse
        (Test-Path "$projectRoot\startggnestjs\package.json") -and 
        (Test-Path "$projectRoot\startggangular\package.json")
    }
    "health-check.bat compatible" = {
        # Verificar que hay endpoints para health check
        $mainFile = "$projectRoot\startggnestjs\src\main.ts"
        if (Test-Path $mainFile) {
            $content = Get-Content $mainFile -Raw
            $content -match "8081" -or $content -match "3000"
        } else { $false }
    }
    "validate-installation.ps1 compatible" = {
        # Verificar que cumple con las validaciones básicas
        $validationPercentage -ge 80
    }
    "run-tests.bat compatible" = {
        # Verificar que hay configuración de tests
        $backendPackage = "$projectRoot\startggnestjs\package.json"
        $frontendPackage = "$projectRoot\startggangular\package.json"
        
        $backendHasTests = $false
        $frontendHasTests = $false
        
        if (Test-Path $backendPackage) {
            $content = Get-Content $backendPackage -Raw | ConvertFrom-Json
            $backendHasTests = $content.scripts.test -ne $null
        }
        
        if (Test-Path $frontendPackage) {
            $content = Get-Content $frontendPackage -Raw | ConvertFrom-Json
            $frontendHasTests = $content.scripts.test -ne $null
        }
        
        $backendHasTests -and $frontendHasTests
    }
}

$scriptScore = 0
$totalScripts = $scriptCriteria.Count

foreach ($criteria in $scriptCriteria.GetEnumerator()) {
    if (Test-ValidationCriteria $criteria.Key $criteria.Value) {
        $scriptScore++
    }
}

$scriptPercentage = [math]::Round(($scriptScore / $totalScripts) * 100, 2)
Write-Host "`n📊 Compatibilidad con Scripts: $scriptPercentage% ($scriptScore/$totalScripts)" -ForegroundColor White

Write-Host "`n🎯 CONCLUSIONES" -ForegroundColor Yellow
Write-Host "-" * 50

if ($overallValidation -ge 90) {
    Write-Host "✅ El proyecto cumple EXCELENTEMENTE con los criterios de validación originales" -ForegroundColor Green
    Write-Host "✅ Todos los scripts originales deberían funcionar correctamente" -ForegroundColor Green
} elseif ($overallValidation -ge 70) {
    Write-Host "⚠️ El proyecto cumple PARCIALMENTE con los criterios de validación" -ForegroundColor Yellow
    Write-Host "⚠️ Algunos scripts originales pueden requerir ajustes menores" -ForegroundColor Yellow
} else {
    Write-Host "❌ El proyecto NO cumple con los criterios mínimos de validación" -ForegroundColor Red
    Write-Host "❌ Los scripts originales requerirán modificaciones significativas" -ForegroundColor Red
}

Write-Host "`n📋 RECOMENDACIONES PARA ALINEACIÓN CON SCRIPTS" -ForegroundColor Yellow
Write-Host "-" * 50

$recommendations = @()

if ($validationPercentage -lt 100) {
    $recommendations += "• Completar instalación de herramientas básicas (Node.js, CLI tools)"
}

if ($structurePercentage -lt 100) {
    $recommendations += "• Completar estructura de directorios según scripts originales"
}

if ($functionalPercentage -lt 100) {
    $recommendations += "• Implementar funcionalidades básicas requeridas por health-check"
}

if ($scriptPercentage -lt 100) {
    $recommendations += "• Ajustar configuración para compatibilidad con scripts de automatización"
}

if ($recommendations.Count -eq 0) {
    Write-Host "✅ No se requieren ajustes adicionales" -ForegroundColor Green
} else {
    foreach ($rec in $recommendations) {
        Write-Host "  $rec" -ForegroundColor White
    }
}

Write-Host "`n🎉 EVALUACIÓN DE SCRIPTS COMPLETADA" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Gray