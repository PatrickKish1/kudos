# PowerShell script to remove node_modules and .env files from git tracking
# Run this script if these files are already tracked by git

Write-Host "Removing node_modules and .env files from git tracking..." -ForegroundColor Yellow

# Remove node_modules from git tracking (but keep local files)
if (Test-Path "api/node_modules") {
    git rm -r --cached api/node_modules 2>$null
    Write-Host "Removed api/node_modules from git tracking" -ForegroundColor Green
}

if (Test-Path "frontend/node_modules") {
    git rm -r --cached frontend/node_modules 2>$null
    Write-Host "Removed frontend/node_modules from git tracking" -ForegroundColor Green
}

# Remove .env files from git tracking
Get-ChildItem -Path . -Filter ".env*" -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
    git rm --cached $_.FullName 2>$null
    Write-Host "Removed $($_.FullName) from git tracking" -ForegroundColor Green
}

# Remove database files
if (Test-Path "api/prisma/dev.db") {
    git rm --cached api/prisma/dev.db 2>$null
    Write-Host "Removed api/prisma/dev.db from git tracking" -ForegroundColor Green
}

if (Test-Path "api/prisma/dev.db-journal") {
    git rm --cached api/prisma/dev.db-journal 2>$null
    Write-Host "Removed api/prisma/dev.db-journal from git tracking" -ForegroundColor Green
}

Write-Host "`nDone! The files are now ignored by git." -ForegroundColor Green
Write-Host "Run 'git status' to see the changes, then commit with:" -ForegroundColor Yellow
Write-Host "  git add .gitignore api/.gitignore frontend/.gitignore" -ForegroundColor Cyan
Write-Host "  git commit -m 'Update .gitignore to exclude node_modules and .env files'" -ForegroundColor Cyan

