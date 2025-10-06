# 📊 REPORTE FINAL: ESTADO DEL PROYECTO VS PLAN ORIGINAL
# Script consolidado que compara el desarrollo actual con todos los planes y scripts

Write-Host "📊 REPORTE FINAL DEL PROYECTO STARTGG CLONE" -ForegroundColor Cyan
Write-Host "=" * 70 -ForegroundColor Gray

$projectRoot = "C:\Users\fogni\OneDrive\Escritorio\newstargg"
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

Write-Host "🕒 Generado: $timestamp" -ForegroundColor Gray
Write-Host ""

# Función para calcular porcentajes
function Get-Percentage {
    param($completed, $total)
    if ($total -eq 0) { return 0 }
    return [math]::Round(($completed / $total) * 100, 2)
}

# Función para mostrar barra de progreso
function Show-ProgressBar {
    param($percentage, $width = 30)
    $filled = [math]::Floor($percentage / 100 * $width)
    $empty = $width - $filled
    $bar = "█" * $filled + "░" * $empty
    
    $color = if ($percentage -ge 90) { "Green" } 
             elseif ($percentage -ge 70) { "Yellow" } 
             else { "Red" }
    
    Write-Host "[$bar] $percentage%" -ForegroundColor $color
}

Write-Host "🎯 RESUMEN EJECUTIVO" -ForegroundColor Yellow
Write-Host "-" * 50

# Análisis de completitud del proyecto
$backendFiles = (Get-ChildItem "$projectRoot\startggnestjs\src" -Recurse -File -Include "*.ts" | Measure-Object).Count
$frontendFiles = (Get-ChildItem "$projectRoot\startggangular\src" -Recurse -File -Include "*.ts" | Measure-Object).Count
$totalFiles = $backendFiles + $frontendFiles

Write-Host "📁 Archivos TypeScript: $totalFiles ($backendFiles backend + $frontendFiles frontend)" -ForegroundColor White

# Análisis de módulos implementados
$expectedModules = @("auth", "users", "tournaments", "events", "brackets", "phases")
$implementedModules = $expectedModules | Where-Object { Test-Path "$projectRoot\startggnestjs\src\$_" }
$moduleCompleteness = Get-Percentage $implementedModules.Count $expectedModules.Count

Write-Host "🧩 Módulos Backend: " -NoNewline -ForegroundColor White
Show-ProgressBar $moduleCompleteness

# Análisis de componentes frontend
$expectedComponents = @("auth", "tournaments", "dashboard", "bracket-viewer", "user-profile")
$implementedComponents = $expectedComponents | Where-Object { Test-Path "$projectRoot\startggangular\src\app\components\$_" }
$componentCompleteness = Get-Percentage $implementedComponents.Count $expectedComponents.Count

Write-Host "🎨 Componentes Frontend: " -NoNewline -ForegroundColor White
Show-ProgressBar $componentCompleteness

Write-Host "`n📋 ANÁLISIS POR FASES DEL PLAN" -ForegroundColor Yellow
Write-Host "-" * 50

# FASE 1: Configuración Inicial
Write-Host "🔧 FASE 1: Configuración Inicial" -ForegroundColor Cyan
$fase1Items = @{
    "Estructura del proyecto" = (Test-Path "$projectRoot\startggnestjs") -and (Test-Path "$projectRoot\startggangular")
    "Backend NestJS configurado" = Test-Path "$projectRoot\startggnestjs\src\main.ts"
    "Frontend Angular configurado" = Test-Path "$projectRoot\startggangular\src\main.ts"
    "Base de datos Prisma" = Test-Path "$projectRoot\startggnestjs\prisma\schema.prisma"
    "Docker configurado" = Test-Path "$projectRoot\docker-compose.yml"
}

$fase1Completed = ($fase1Items.Values | Where-Object { $_ }).Count
$fase1Percentage = Get-Percentage $fase1Completed $fase1Items.Count
Write-Host "   Completitud: " -NoNewline -ForegroundColor White
Show-ProgressBar $fase1Percentage

# FASE 2: Gestión de Usuarios
Write-Host "`n👥 FASE 2: Gestión de Usuarios" -ForegroundColor Cyan
$fase2Items = @{
    "Modelo User en Prisma" = (Get-Content "$projectRoot\startggnestjs\prisma\schema.prisma" -Raw) -match "model User"
    "AuthModule implementado" = Test-Path "$projectRoot\startggnestjs\src\auth"
    "UsersModule implementado" = Test-Path "$projectRoot\startggnestjs\src\users"
    "Componentes de autenticación" = Test-Path "$projectRoot\startggangular\src\app\components\auth"
    "Servicios de usuario" = Test-Path "$projectRoot\startggangular\src\app\services\auth.service.ts"
}

$fase2Completed = ($fase2Items.Values | Where-Object { $_ }).Count
$fase2Percentage = Get-Percentage $fase2Completed $fase2Items.Count
Write-Host "   Completitud: " -NoNewline -ForegroundColor White
Show-ProgressBar $fase2Percentage

# FASE 3: Sistema de Torneos
Write-Host "`n🏆 FASE 3: Sistema de Torneos" -ForegroundColor Cyan
$fase3Items = @{
    "Modelo Tournament en Prisma" = (Get-Content "$projectRoot\startggnestjs\prisma\schema.prisma" -Raw) -match "model Tournament"
    "TournamentsModule implementado" = Test-Path "$projectRoot\startggnestjs\src\tournaments"
    "EventsModule implementado" = Test-Path "$projectRoot\startggnestjs\src\events"
    "BracketsModule implementado" = Test-Path "$projectRoot\startggnestjs\src\brackets"
    "Componentes de torneos" = Test-Path "$projectRoot\startggangular\src\app\components\tournaments"
}

$fase3Completed = ($fase3Items.Values | Where-Object { $_ }).Count
$fase3Percentage = Get-Percentage $fase3Completed $fase3Items.Count
Write-Host "   Completitud: " -NoNewline -ForegroundColor White
Show-ProgressBar $fase3Percentage

Write-Host "`n🔍 ANÁLISIS TÉCNICO DETALLADO" -ForegroundColor Yellow
Write-Host "-" * 50

# Análisis de servicios implementados
Write-Host "⚙️ Servicios Backend:" -ForegroundColor Cyan
$services = @("auth.service.ts", "users.service.ts", "tournaments.service.ts", "events.service.ts", "brackets.service.ts")
foreach ($service in $services) {
    $exists = Get-ChildItem "$projectRoot\startggnestjs\src" -Recurse -Name $service -ErrorAction SilentlyContinue
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "   $status $service" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
}

# Análisis de controladores
Write-Host "`n🎮 Controladores Backend:" -ForegroundColor Cyan
$controllers = @("auth.controller.ts", "users.controller.ts", "tournaments.controller.ts", "events.controller.ts", "brackets.controller.ts")
foreach ($controller in $controllers) {
    $exists = Get-ChildItem "$projectRoot\startggnestjs\src" -Recurse -Name $controller -ErrorAction SilentlyContinue
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "   $status $controller" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
}

# Análisis de componentes Angular
Write-Host "`n🎨 Componentes Frontend:" -ForegroundColor Cyan
$angularComponents = @("login", "register", "dashboard", "tournament-list", "bracket-viewer")
foreach ($component in $angularComponents) {
    $exists = Get-ChildItem "$projectRoot\startggangular\src\app\components" -Recurse -Name "*$component*" -ErrorAction SilentlyContinue
    $status = if ($exists) { "✅" } else { "❌" }
    Write-Host "   $status $component" -ForegroundColor $(if ($exists) { "Green" } else { "Red" })
}

Write-Host "`n📊 MÉTRICAS DE CALIDAD" -ForegroundColor Yellow
Write-Host "-" * 50

# Calcular líneas de código
$backendLines = 0
$frontendLines = 0

try {
    $backendTsFiles = Get-ChildItem "$projectRoot\startggnestjs\src" -Recurse -Include "*.ts" -ErrorAction SilentlyContinue
    $backendLines = ($backendTsFiles | Get-Content | Measure-Object -Line).Lines
} catch { }

try {
    $frontendTsFiles = Get-ChildItem "$projectRoot\startggangular\src" -Recurse -Include "*.ts" -ErrorAction SilentlyContinue
    $frontendLines = ($frontendTsFiles | Get-Content | Measure-Object -Line).Lines
} catch { }

Write-Host "📏 Líneas de código:" -ForegroundColor White
Write-Host "   Backend TypeScript: $backendLines líneas" -ForegroundColor Gray
Write-Host "   Frontend TypeScript: $frontendLines líneas" -ForegroundColor Gray
Write-Host "   Total: $($backendLines + $frontendLines) líneas" -ForegroundColor White

# Análisis de dependencias
Write-Host "`n📦 Dependencias:" -ForegroundColor White
try {
    $backendPackage = Get-Content "$projectRoot\startggnestjs\package.json" -Raw | ConvertFrom-Json
    $backendDeps = ($backendPackage.dependencies.PSObject.Properties | Measure-Object).Count
    $backendDevDeps = ($backendPackage.devDependencies.PSObject.Properties | Measure-Object).Count
    Write-Host "   Backend: $backendDeps dependencias + $backendDevDeps dev" -ForegroundColor Gray
} catch {
    Write-Host "   Backend: Error al leer package.json" -ForegroundColor Red
}

try {
    $frontendPackage = Get-Content "$projectRoot\startggangular\src\..\package.json" -Raw | ConvertFrom-Json
    $frontendDeps = ($frontendPackage.dependencies.PSObject.Properties | Measure-Object).Count
    $frontendDevDeps = ($frontendPackage.devDependencies.PSObject.Properties | Measure-Object).Count
    Write-Host "   Frontend: $frontendDeps dependencias + $frontendDevDeps dev" -ForegroundColor Gray
} catch {
    Write-Host "   Frontend: Error al leer package.json" -ForegroundColor Red
}

Write-Host "`n🎯 PUNTUACIÓN GENERAL DEL PROYECTO" -ForegroundColor Yellow
Write-Host "-" * 50

$overallScore = [math]::Round(($fase1Percentage + $fase2Percentage + $fase3Percentage) / 3, 2)
Write-Host "🏆 Puntuación General: " -NoNewline -ForegroundColor White
Show-ProgressBar $overallScore

$status = if ($overallScore -ge 90) { "EXCELENTE" }
          elseif ($overallScore -ge 80) { "MUY BUENO" }
          elseif ($overallScore -ge 70) { "BUENO" }
          elseif ($overallScore -ge 60) { "REGULAR" }
          else { "NECESITA MEJORAS" }

Write-Host "`n🎖️ Estado del Proyecto: $status" -ForegroundColor $(
    if ($overallScore -ge 90) { "Green" }
    elseif ($overallScore -ge 70) { "Yellow" }
    else { "Red" }
)

Write-Host "`n📋 PRÓXIMOS PASOS RECOMENDADOS" -ForegroundColor Yellow
Write-Host "-" * 50

$recommendations = @()

if ($fase1Percentage -lt 100) {
    $recommendations += "🔧 Completar configuración inicial (Docker, variables de entorno)"
}

if ($fase2Percentage -lt 100) {
    $recommendations += "👥 Finalizar sistema de gestión de usuarios"
}

if ($fase3Percentage -lt 100) {
    $recommendations += "🏆 Completar funcionalidades de torneos y brackets"
}

if ($moduleCompleteness -lt 100) {
    $recommendations += "🧩 Implementar módulos faltantes del backend"
}

if ($componentCompleteness -lt 100) {
    $recommendations += "🎨 Desarrollar componentes faltantes del frontend"
}

$recommendations += "🧪 Implementar tests unitarios y de integración"
$recommendations += "📚 Crear documentación técnica"
$recommendations += "🚀 Configurar CI/CD pipeline"

Write-Host "Prioridad Alta:" -ForegroundColor Red
foreach ($rec in $recommendations[0..2]) {
    if ($rec) { Write-Host "  $rec" -ForegroundColor White }
}

Write-Host "`nPrioridad Media:" -ForegroundColor Yellow
foreach ($rec in $recommendations[3..5]) {
    if ($rec) { Write-Host "  $rec" -ForegroundColor White }
}

Write-Host "`nPrioridad Baja:" -ForegroundColor Green
foreach ($rec in $recommendations[6..8]) {
    if ($rec) { Write-Host "  $rec" -ForegroundColor White }
}

Write-Host "`n✅ CONCLUSIÓN" -ForegroundColor Yellow
Write-Host "-" * 50

if ($overallScore -ge 80) {
    Write-Host "🎉 El proyecto StartGG Clone está en EXCELENTE estado!" -ForegroundColor Green
    Write-Host "✅ La base técnica es sólida y funcional" -ForegroundColor Green
    Write-Host "✅ La mayoría de funcionalidades core están implementadas" -ForegroundColor Green
    Write-Host "🚀 Listo para continuar con funcionalidades avanzadas" -ForegroundColor Green
} elseif ($overallScore -ge 60) {
    Write-Host "⚠️ El proyecto está en BUEN estado con algunas áreas de mejora" -ForegroundColor Yellow
    Write-Host "✅ La estructura básica está completa" -ForegroundColor Green
    Write-Host "⚠️ Algunas funcionalidades requieren completarse" -ForegroundColor Yellow
    Write-Host "🔧 Se recomienda enfocarse en las prioridades altas" -ForegroundColor Yellow
} else {
    Write-Host "❌ El proyecto requiere ATENCIÓN INMEDIATA" -ForegroundColor Red
    Write-Host "⚠️ Funcionalidades críticas están incompletas" -ForegroundColor Red
    Write-Host "🔧 Se requiere trabajo significativo antes de continuar" -ForegroundColor Red
}

Write-Host "`n📊 REPORTE COMPLETADO" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Gray
Write-Host "💡 Para más detalles, revisa los scripts individuales en ./investigacion/scripts/" -ForegroundColor Gray