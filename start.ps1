# PowerShell script to automatically setup and launch the Inventory Management Application (Frontend & Backend)
# Run this script by right-clicking it and selecting "Run with PowerShell" or running:
# PowerShell -ExecutionPolicy Bypass -File start.ps1

Clear-Host
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "      ELECTRONICS INVENTORY MANAGEMENT SYSTEM - AUTO LAUNCHER     " -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan

# Determine root path of the project
$RootDir = Get-Location

# --- CHECKING SYSTEM DEPENDENCIES ---
Write-Host "`n[1/4] Checking System Dependencies..." -ForegroundColor Yellow

# Check Node.js
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node -v
    Write-Host "[OK] Node.js is installed ($nodeVersion)" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Node.js is not installed! Please install Node.js from https://nodejs.org" -ForegroundColor Red
    Write-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    Exit
}

# Check Python
if (Get-Command python -ErrorAction SilentlyContinue) {
    $pythonVersion = python --version
    Write-Host "[OK] Python is installed ($pythonVersion)" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Python is not installed! Please install Python 3 from https://www.python.org" -ForegroundColor Red
    Write-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    Exit
}

# --- SETTING UP BACKEND ---
Write-Host "`n[2/4] Verifying Backend Environment..." -ForegroundColor Yellow
$BackendDir = Join-Path $RootDir "backend"
$VenvDir = Join-Path $BackendDir "venv"
$PythonExe = Join-Path $VenvDir "Scripts\python.exe"

if (-not (Test-Path $VenvDir)) {
    Write-Host "Creating Python virtual environment in '$VenvDir'..." -ForegroundColor Cyan
    Set-Location $BackendDir
    python -m venv venv
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to create virtual environment." -ForegroundColor Red
        Set-Location $RootDir
        Write-Host "Press any key to exit..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        Exit
    }
    Set-Location $RootDir
}

Write-Host "Checking and installing backend package dependencies..." -ForegroundColor Cyan
# Directly invoke the virtual environment's pip to bypass execution policy concerns
& $PythonExe -m pip install --upgrade pip
& $PythonExe -m pip install -r (Join-Path $BackendDir "requirements.txt")
& $PythonExe -m pip install uvicorn
Write-Host "[OK] Backend environment is ready!" -ForegroundColor Green

# --- SETTING UP FRONTEND ---
Write-Host "`n[3/4] Verifying Frontend Environment..." -ForegroundColor Yellow
$FrontendDir = Join-Path $RootDir "frontend"
$NodeModulesDir = Join-Path $FrontendDir "node_modules"

if (-not (Test-Path $NodeModulesDir)) {
    Write-Host "Frontend dependencies not found. Installing 'node_modules' (this may take a minute)..." -ForegroundColor Cyan
    Set-Location $FrontendDir
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install frontend dependencies." -ForegroundColor Red
        Set-Location $RootDir
        Write-Host "Press any key to exit..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        Exit
    }
    Set-Location $RootDir
}
Write-Host "[OK] Frontend dependencies are ready!" -ForegroundColor Green

# --- STARTING SERVICES ---
Write-Host "`n[4/4] Launching Services..." -ForegroundColor Yellow

# Start FastAPI Backend in a new window
Write-Host "Starting Backend API Server (Port 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "title Inventory Backend API; cd '$BackendDir'; & '.\venv\Scripts\python.exe' -m uvicorn main:app --reload --port 8000"

# Start Vite React Frontend in a new window
Write-Host "Starting Frontend Dev Server (Port 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "title Inventory Frontend UI; cd '$FrontendDir'; npm run dev"

# Wait a short duration for the services to boot up
Write-Host "Waiting 3 seconds for servers to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Open in browser
Write-Host "Opening application in your default browser..." -ForegroundColor Green
Start-Process "http://localhost:5173"

Write-Host "`n==================================================================" -ForegroundColor Green
Write-Host "   APPLICATION IS NOW RUNNING SUCCESSFULLY!                      " -ForegroundColor Green
Write-Host "   - Frontend UI: http://localhost:5173                           " -ForegroundColor Green
Write-Host "   - Backend API: http://localhost:8000/docs (Interactive Swagger)" -ForegroundColor Green
Write-Host "   Please keep the two newly opened PowerShell windows open.     " -ForegroundColor Green
Write-Host "==================================================================" -ForegroundColor Green
Write-Host "Press any key to exit this launcher script..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
