# start-dev.ps1 - SushiFlux Dev Launcher

# Activate the tracked git hooks and make sure version.txt exists (the post-commit hook keeps it current)
git config core.hooksPath scripts/git-hooks
if (-not (Test-Path "version.txt")) {
    $sh = (Get-Command sh -ErrorAction SilentlyContinue).Source
    if (-not $sh) { $sh = Join-Path (Split-Path (Split-Path (Get-Command git).Source)) "bin\sh.exe" }
    & $sh "scripts/git-hooks/post-commit"
}
$version = if (Test-Path "version.txt") { (Get-Content "version.txt" -Raw).Trim() } else { "0.0.0" }

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SplitFair Dev-Server (Vite)" -ForegroundColor Cyan
Write-Host "  Version: v$version-dev" -ForegroundColor DarkCyan
Write-Host "  (c) 2026 SushiFlux Develop" -ForegroundColor DarkGray
Write-Host "========================================" -ForegroundColor Cyan

if (-not (Test-Path "node_modules")) {
    Write-Host "Installiere Node-Abhängigkeiten..." -ForegroundColor Yellow
    npm install
}

npm run dev
