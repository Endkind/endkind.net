$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

if (-not (Test-Path ".venv")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv .venv
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

. .\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Installing pre-commit and setting up hooks..." -ForegroundColor Yellow
pip install pre-commit
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
pre-commit install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    pnpm i
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "Dependencies installed and pre-commit hooks configured." -ForegroundColor Green
