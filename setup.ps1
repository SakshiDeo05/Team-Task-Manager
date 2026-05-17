# Team Task Manager - setup on D: drive (no Docker required)
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$env:NPM_CONFIG_CACHE = "D:\npm-cache"

Write-Host "=== Team Task Manager Setup ===" -ForegroundColor Cyan
Write-Host "Project root: $Root"

New-Item -ItemType Directory -Force -Path "$Root\data\postgres" | Out-Null
New-Item -ItemType Directory -Force -Path "D:\npm-cache" | Out-Null

if (-not (Test-Path "$Root\backend\.env")) {
  Copy-Item "$Root\backend\.env.example" "$Root\backend\.env"
  Write-Host "Created backend/.env"
}

if (-not (Test-Path "$Root\frontend\.env")) {
  Copy-Item "$Root\frontend\.env.example" "$Root\frontend\.env"
  Write-Host "Created frontend/.env"
}

Write-Host "Installing dependencies..."
npm install --prefix "$Root"
npm install --prefix "$Root\backend"
npm install --prefix "$Root\frontend"

Write-Host ""
Write-Host "Setup complete! Run the app with:" -ForegroundColor Green
Write-Host "  cd $Root"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Then open http://localhost:5173" -ForegroundColor Green
Write-Host "Demo login: admin@teamtask.com / Admin@123"
