# 📊 EVALUACIÓN: PLAN VS DESARROLLO ACTUAL
# Script para comparar el estado actual del proyecto con el plan original

param(
    [switch]$Detailed,
    [switch]$GenerateReport
)

Write-Host "🔍 EVALUANDO PROYECTO STARTGG CLONE - PLAN VS REALIDAD" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray

# Configuración de rutas
$projectRoot = "C:\Users\fogni\OneDrive\Escritorio\newstargg"
$backendPath = "$projectRoot\startggnestjs"
$frontendPath = "$projectRoot\startggangular"
$planPath = "$projectRoot\investigacion\plan_desarrollo_start_gg.md"
$aiPlanPath = "$projectRoot\investigacion\plan_ia.md"

# Función para verificar si un archivo/directorio existe
function Test-ProjectElement {
    param($Path, $Description)
    $exists = Test-Path $Path
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "$status $Description" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
    return $exists
}

# Función para contar líneas de código
function Get-CodeStats {
    param($Path, $Extension)
    if (Test-Path $Path) {
        $files = Get-ChildItem -Path $Path -Recurse -Include "*.$Extension" | Where-Object { $_.FullName -notmatch "node_modules|dist|build" }
        $totalLines = ($files | Get-Content | Measure-Object -Line).Lines
        return @{
            Files = $files.Count
            Lines = $totalLines
        }
    }
    return @{ Files = 0; Lines = 0 }
}

Write-Host "`n📋 VERIFICACIÓN DE ESTRUCTURA DEL PROYECTO" -ForegroundColor Yellow
Write-Host "-" * 50

# Verificar estructura base
$baseStructure = @{
    "Backend NestJS" = $backendPath
    "Frontend Angular" = $frontendPath
    "Documentación" = "$projectRoot\investigacion"
    "Scripts" = "$projectRoot\investigacion\scripts"
    "Reporte Estado" = "$projectRoot\REPORTE_ESTADO_PROYECTO.md"
}

$structureScore = 0
foreach ($item in $baseStructure.GetEnumerator()) {
    if (Test-ProjectElement $item.Value $item.Key) {
        $structureScore++
    }
}

Write-Host "`n🏗️ ANÁLISIS DEL BACKEND (NestJS)" -ForegroundColor Yellow
Write-Host "-" * 50

# Verificar módulos del backend según el plan
$backendModules = @{
    "Auth Module" = "$backendPath\src\auth"
    "Users Module" = "$backendPath\src\users"
    "Tournaments Module" = "$backendPath\src\tournaments"
    "Events Module" = "$backendPath\src\events"
    "Brackets Module" = "$backendPath\src\brackets"
    "Matches Module" = "$backendPath\src\matches"
    "WebSocket Module" = "$backendPath\src\websocket"
    "Prisma Module" = "$backendPath\src\prisma"
}

$backendScore = 0
foreach ($module in $backendModules.GetEnumerator()) {
    if (Test-ProjectElement $module.Value $module.Key) {
        $backendScore++
    }
}

# Verificar archivos específicos del backend
Write-Host "`n📁 Archivos Críticos del Backend:" -ForegroundColor Cyan
$backendFiles = @{
    "package.json" = "$backendPath\package.json"
    "Prisma Schema" = "$backendPath\prisma\schema.prisma"
    "Main.ts" = "$backendPath\src\main.ts"
    "App Module" = "$backendPath\src\app.module.ts"
    "Migraciones DB" = "$backendPath\prisma\migrations"
}

$backendFilesScore = 0
foreach ($file in $backendFiles.GetEnumerator()) {
    if (Test-ProjectElement $file.Value $file.Key) {
        $backendFilesScore++
    }
}

Write-Host "`n🎨 ANÁLISIS DEL FRONTEND (Angular)" -ForegroundColor Yellow
Write-Host "-" * 50

# Verificar estructura del frontend según el plan
$frontendStructure = @{
    "Components" = "$frontendPath\src\app\components"
    "Services" = "$frontendPath\src\app\services"
    "Guards" = "$frontendPath\src\app\guards"
    "Modules" = "$frontendPath\src\app\modules"
    "Shared" = "$frontendPath\src\app\shared"
}

$frontendScore = 0
foreach ($item in $frontendStructure.GetEnumerator()) {
    if (Test-ProjectElement $item.Value $item.Key) {
        $frontendScore++
    }
}

# Verificar componentes específicos
Write-Host "`n📁 Componentes Específicos:" -ForegroundColor Cyan
$frontendComponents = @{
    "Auth Components" = "$frontendPath\src\app\components\auth"
    "Tournament Components" = "$frontendPath\src\app\components\tournaments"
    "Bracket Components" = "$frontendPath\src\app\components\bracket-viewer"
    "Dashboard" = "$frontendPath\src\app\components\dashboard"
    "Events" = "$frontendPath\src\app\components\events"
}

$frontendComponentsScore = 0
foreach ($component in $frontendComponents.GetEnumerator()) {
    if (Test-ProjectElement $component.Value $component.Key) {
        $frontendComponentsScore++
    }
}

Write-Host "`n📊 ESTADÍSTICAS DE CÓDIGO" -ForegroundColor Yellow
Write-Host "-" * 50

# Obtener estadísticas de código
$backendStats = Get-CodeStats $backendPath "ts"
$frontendStats = Get-CodeStats $frontendPath "ts"
$frontendHtmlStats = Get-CodeStats $frontendPath "html"
$frontendScssStats = Get-CodeStats $frontendPath "scss"

Write-Host "Backend TypeScript:" -ForegroundColor Cyan
Write-Host "  📄 Archivos: $($backendStats.Files)" -ForegroundColor White
Write-Host "  📝 Líneas: $($backendStats.Lines)" -ForegroundColor White

Write-Host "Frontend TypeScript:" -ForegroundColor Cyan
Write-Host "  📄 Archivos: $($frontendStats.Files)" -ForegroundColor White
Write-Host "  📝 Líneas: $($frontendStats.Lines)" -ForegroundColor White

Write-Host "Frontend HTML:" -ForegroundColor Cyan
Write-Host "  📄 Archivos: $($frontendHtmlStats.Files)" -ForegroundColor White
Write-Host "  📝 Líneas: $($frontendHtmlStats.Lines)" -ForegroundColor White

Write-Host "Frontend SCSS:" -ForegroundColor Cyan
Write-Host "  📄 Archivos: $($frontendScssStats.Files)" -ForegroundColor White
Write-Host "  📝 Líneas: $($frontendScssStats.Lines)" -ForegroundColor White

Write-Host "`n🎯 COMPARACIÓN CON EL PLAN ORIGINAL" -ForegroundColor Yellow
Write-Host "-" * 50

# Calcular porcentajes de completitud
$totalStructureItems = $baseStructure.Count
$structurePercentage = [math]::Round(($structureScore / $totalStructureItems) * 100, 2)

$totalBackendItems = $backendModules.Count + $backendFiles.Count
$backendPercentage = [math]::Round((($backendScore + $backendFilesScore) / $totalBackendItems) * 100, 2)

$totalFrontendItems = $frontendStructure.Count + $frontendComponents.Count
$frontendPercentage = [math]::Round((($frontendScore + $frontendComponentsScore) / $totalFrontendItems) * 100, 2)

Write-Host "📊 PUNTUACIONES DE COMPLETITUD:" -ForegroundColor Cyan
Write-Host "  🏗️  Estructura Base: $structurePercentage% ($structureScore/$totalStructureItems)" -ForegroundColor White
Write-Host "  🔧 Backend NestJS: $backendPercentage% ($(($backendScore + $backendFilesScore))/$totalBackendItems)" -ForegroundColor White
Write-Host "  🎨 Frontend Angular: $frontendPercentage% ($(($frontendScore + $frontendComponentsScore))/$totalFrontendItems)" -ForegroundColor White

# Calcular puntuación general
$overallScore = [math]::Round(($structurePercentage + $backendPercentage + $frontendPercentage) / 3, 2)
Write-Host "  🎯 PUNTUACIÓN GENERAL: $overallScore%" -ForegroundColor $(if ($overallScore -ge 80) { "Green" } elseif ($overallScore -ge 60) { "Yellow" } else { "Red" })

Write-Host "`n📋 ANÁLISIS DE FASES DEL PLAN" -ForegroundColor Yellow
Write-Host "-" * 50

# Análisis de fases según el plan original
$phases = @{
    "FASE 1: Configuración Inicial" = @{
        "Entorno configurado" = (Test-Path "$backendPath\package.json") -and (Test-Path "$frontendPath\package.json")
        "Base de datos" = Test-Path "$backendPath\prisma\schema.prisma"
        "Autenticación básica" = Test-Path "$backendPath\src\auth"
    }
    "FASE 2: Gestión de Usuarios" = @{
        "Modelo de usuarios" = Test-Path "$backendPath\src\users"
        "API de usuarios" = Test-Path "$backendPath\src\users"
        "Interfaz de perfiles" = Test-Path "$frontendPath\src\app\components\auth"
    }
    "FASE 3: Sistema de Torneos" = @{
        "Modelo de torneos" = Test-Path "$backendPath\src\tournaments"
        "API de torneos" = Test-Path "$backendPath\src\tournaments"
        "Interfaz de torneos" = Test-Path "$frontendPath\src\app\components\tournaments"
    }
}

foreach ($phase in $phases.GetEnumerator()) {
    Write-Host "`n$($phase.Key):" -ForegroundColor Cyan
    $phaseScore = 0
    $phaseTotal = $phase.Value.Count
    
    foreach ($task in $phase.Value.GetEnumerator()) {
        $status = if ($task.Value) { "✅"; $phaseScore++ } else { "❌" }
        Write-Host "  $status $($task.Key)" -ForegroundColor $(if ($task.Value) { "Green" } else { "Red" })
    }
    
    $phasePercentage = [math]::Round(($phaseScore / $phaseTotal) * 100, 2)
    Write-Host "  📊 Completitud: $phasePercentage% ($phaseScore/$phaseTotal)" -ForegroundColor White
}

Write-Host "`n🚀 RECOMENDACIONES BASADAS EN EL PLAN" -ForegroundColor Yellow
Write-Host "-" * 50

# Generar recomendaciones basadas en el análisis
$recommendations = @()

if ($structurePercentage -lt 100) {
    $recommendations += "• Completar estructura base del proyecto"
}

if ($backendPercentage -lt 80) {
    $recommendations += "• Implementar módulos faltantes del backend"
    $recommendations += "• Completar controladores y servicios"
}

if ($frontendPercentage -lt 80) {
    $recommendations += "• Desarrollar componentes faltantes del frontend"
    $recommendations += "• Implementar servicios de comunicación"
}

if ($overallScore -lt 70) {
    $recommendations += "• Priorizar funcionalidades core según el plan"
    $recommendations += "• Implementar tests automatizados"
}

if ($recommendations.Count -eq 0) {
    Write-Host "✅ El proyecto está alineado con el plan original" -ForegroundColor Green
} else {
    Write-Host "📝 Recomendaciones para alinearse con el plan:" -ForegroundColor Cyan
    foreach ($rec in $recommendations) {
        Write-Host "  $rec" -ForegroundColor White
    }
}

Write-Host "`n📈 PRÓXIMOS PASOS SEGÚN EL PLAN" -ForegroundColor Yellow
Write-Host "-" * 50

$nextSteps = @(
    "1. Completar controladores vacíos (Tournaments, Events)",
    "2. Implementar validaciones de negocio",
    "3. Desarrollar componentes de UI faltantes",
    "4. Integrar WebSockets para tiempo real",
    "5. Implementar sistema de brackets completo",
    "6. Añadir tests E2E automatizados"
)

foreach ($step in $nextSteps) {
    Write-Host "  $step" -ForegroundColor White
}

# Generar reporte si se solicita
if ($GenerateReport) {
    $reportPath = "$projectRoot\EVALUACION_PLAN_VS_ACTUAL.md"
    $reportContent = @"
# 📊 Evaluación: Plan vs Desarrollo Actual

**Fecha:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Puntuaciones de Completitud
- **Estructura Base:** $structurePercentage%
- **Backend NestJS:** $backendPercentage%
- **Frontend Angular:** $frontendPercentage%
- **PUNTUACIÓN GENERAL:** $overallScore%

## Estadísticas de Código
- **Backend TS:** $($backendStats.Files) archivos, $($backendStats.Lines) líneas
- **Frontend TS:** $($frontendStats.Files) archivos, $($frontendStats.Lines) líneas
- **Frontend HTML:** $($frontendHtmlStats.Files) archivos, $($frontendHtmlStats.Lines) líneas
- **Frontend SCSS:** $($frontendScssStats.Files) archivos, $($frontendScssStats.Lines) líneas

## Recomendaciones
$(($recommendations | ForEach-Object { "- $_" }) -join "`n")

## Próximos Pasos
$(($nextSteps | ForEach-Object { "- $_" }) -join "`n")
"@

    $reportContent | Out-File -FilePath $reportPath -Encoding UTF8
    Write-Host "`n📄 Reporte generado en: $reportPath" -ForegroundColor Green
}

Write-Host "`n🎉 EVALUACIÓN COMPLETADA" -ForegroundColor Green
Write-Host "=" * 60 -ForegroundColor Gray