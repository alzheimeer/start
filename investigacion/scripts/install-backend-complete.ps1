# Instalación completa del Backend NestJS con autenticación
param(
    [string]$ProjectPath = "C:\Users\fogni\OneDrive\Escritorio\newstargg\startggnestjs"
)

Write-Host "=== INSTALACION BACKEND NESTJS COMPLETA ===" -ForegroundColor Green

# Verificar Node.js
Write-Host "Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
Write-Host "Node.js: $nodeVersion" -ForegroundColor Green

# Cambiar al directorio del proyecto
if (Test-Path $ProjectPath) {
    Set-Location $ProjectPath
    Write-Host "Directorio del proyecto: $ProjectPath" -ForegroundColor Green
} else {
    Write-Host "ERROR: Directorio del proyecto no encontrado: $ProjectPath" -ForegroundColor Red
    exit 1
}

# Instalar dependencias principales
Write-Host "Instalando dependencias principales..." -ForegroundColor Yellow
npm install

# Instalar dependencias de autenticación
Write-Host "Instalando dependencias de autenticación..." -ForegroundColor Yellow
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer --legacy-peer-deps

# Instalar tipos de TypeScript
Write-Host "Instalando tipos de TypeScript..." -ForegroundColor Yellow
npm install -D @types/bcrypt @types/passport-jwt --legacy-peer-deps

# Generar cliente de Prisma
Write-Host "Generando cliente de Prisma..." -ForegroundColor Yellow
npx prisma generate

# Verificar instalación
Write-Host "Verificando instalación..." -ForegroundColor Yellow
Write-Host "Dependencias de autenticación instaladas:" -ForegroundColor Cyan
npm list @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer

Write-Host "Tipos de TypeScript instalados:" -ForegroundColor Cyan
npm list @types/bcrypt @types/passport-jwt

# Verificar estructura de archivos de autenticación
Write-Host "Verificando estructura de archivos de autenticación..." -ForegroundColor Yellow
$authFiles = @(
    "src\auth\auth.module.ts",
    "src\auth\auth.service.ts", 
    "src\auth\auth.controller.ts",
    "src\auth\dto\register.dto.ts",
    "src\auth\dto\login.dto.ts",
    "src\auth\strategies\jwt.strategy.ts"
)

foreach ($file in $authFiles) {
    if (Test-Path $file) {
        Write-Host "✓ $file" -ForegroundColor Green
    } else {
        Write-Host "✗ $file (faltante)" -ForegroundColor Red
    }
}

Write-Host "=== INSTALACION BACKEND COMPLETADA ===" -ForegroundColor Green
Write-Host "Proyecto en: $ProjectPath" -ForegroundColor Green
Write-Host "Para iniciar el servidor: npm run start:dev" -ForegroundColor Cyan
Write-Host "Para probar endpoints: curl http://localhost:8081/health" -ForegroundColor Cyan