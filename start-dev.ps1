# start-dev.ps1 - SushiFlux Dev Launcher
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SplitFair Dev-Server (Vite)" -ForegroundColor Cyan
Write-Host "  Version: v2026.10.1-dev" -ForegroundColor DarkCyan
Write-Host "  (c) 2026 SushiFlux" -ForegroundColor DarkGray
Write-Host "========================================" -ForegroundColor Cyan

if (-not (Test-Path "node_modules")) {
    Write-Host "Installiere Node-Abhängigkeiten..." -ForegroundColor Yellow
    npm install
}

npm run dev
