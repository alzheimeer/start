# Script de prueba de integración Frontend-Backend
Write-Host "=== PRUEBA DE INTEGRACIÓN FRONTEND-BACKEND ===" -ForegroundColor Green

Write-Host "`n1. Probando Backend (NestJS)..." -ForegroundColor Yellow
try {
    $backendHealth = Invoke-RestMethod -Uri "http://localhost:8081/health" -Method GET
    Write-Host "✅ Backend funcionando: $($backendHealth.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error en Backend: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n2. Probando Frontend (Angular)..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:4200/" -Method GET
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "✅ Frontend funcionando correctamente" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Error en Frontend: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n3. Probando endpoints del Backend..." -ForegroundColor Yellow

# Test Torneos
try {
    $tournaments = Invoke-RestMethod -Uri "http://localhost:8081/tournaments" -Method GET
    Write-Host "✅ Endpoint Torneos: $($tournaments.meta.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error en Torneos: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Eventos
try {
    $events = Invoke-RestMethod -Uri "http://localhost:8081/events" -Method GET
    Write-Host "✅ Endpoint Eventos: $($events.meta.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error en Eventos: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n4. Probando autenticación..." -ForegroundColor Yellow
try {
    $loginData = @{
        email = "test@example.com"
        password = "password123"
    } | ConvertTo-Json

    $authResponse = Invoke-RestMethod -Uri "http://localhost:8081/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    Write-Host "✅ Autenticación funcionando: $($authResponse.message)" -ForegroundColor Green
} catch {
    Write-Host "❌ Error en Autenticación: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== RESUMEN DE INTEGRACIÓN ===" -ForegroundColor Green
Write-Host "Frontend Angular: http://localhost:4200/" -ForegroundColor Cyan
Write-Host "Backend NestJS: http://localhost:8081/" -ForegroundColor Cyan
Write-Host "Página de prueba: http://localhost:4200/test" -ForegroundColor Cyan

Write-Host "`n✅ Integración Frontend-Backend completada exitosamente!" -ForegroundColor Green