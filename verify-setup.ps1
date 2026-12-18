# Flood Damage Assessment - Setup Verification Script
# Run this to verify your development environment is configured correctly

Write-Host "================================" -ForegroundColor Green
Write-Host "Setup Verification Script" -ForegroundColor Green
Write-Host "Flood Damage Assessment App" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""

$allGood = $true

# Check .NET SDK
Write-Host "Checking .NET SDK..." -ForegroundColor Cyan
try {
    $dotnetVersion = dotnet --version
    Write-Host "✓ .NET SDK installed: $dotnetVersion" -ForegroundColor Green
    
    # Parse version
    $version = [version]$dotnetVersion
    if ($version.Major -lt 8) {
        Write-Host "⚠ Warning: .NET 8.0+ recommended (you have $dotnetVersion)" -ForegroundColor Yellow
        $allGood = $false
    }
}
catch {
    Write-Host "✗ .NET SDK not found" -ForegroundColor Red
    Write-Host "  Install from: https://dotnet.microsoft.com/download" -ForegroundColor Yellow
    $allGood = $false
}
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js installed: $nodeVersion" -ForegroundColor Green
    
    # Parse version (remove 'v' prefix)
    $version = [version]$nodeVersion.Substring(1)
    if ($version.Major -lt 20) {
        Write-Host "⚠ Warning: Node.js 20.0+ recommended (you have $nodeVersion)" -ForegroundColor Yellow
        $allGood = $false
    }
}
catch {
    Write-Host "✗ Node.js not found" -ForegroundColor Red
    Write-Host "  Install from: https://nodejs.org/" -ForegroundColor Yellow
    $allGood = $false
}
Write-Host ""

# Check npm
Write-Host "Checking npm..." -ForegroundColor Cyan
try {
    $npmVersion = npm --version
    Write-Host "✓ npm installed: $npmVersion" -ForegroundColor Green
}
catch {
    Write-Host "✗ npm not found" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check project directories
Write-Host "Checking project structure..." -ForegroundColor Cyan
$backendPath = ".\FloodDamageApi"
$frontendPath = ".\FloodDamageClient"

if (Test-Path $backendPath) {
    Write-Host "✓ Backend project directory found" -ForegroundColor Green
} else {
    Write-Host "✗ Backend project directory not found at $backendPath" -ForegroundColor Red
    $allGood = $false
}

if (Test-Path $frontendPath) {
    Write-Host "✓ Frontend project directory found" -ForegroundColor Green
} else {
    Write-Host "✗ Frontend project directory not found at $frontendPath" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check backend build
Write-Host "Checking .NET backend build..." -ForegroundColor Cyan
try {
    Push-Location $backendPath
    $buildOutput = dotnet build 2>&1
    Pop-Location
    
    if ($buildOutput | Select-String "Build succeeded") {
        Write-Host "✓ Backend builds successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Backend build failed" -ForegroundColor Red
        $allGood = $false
    }
}
catch {
    Write-Host "✗ Could not build backend" -ForegroundColor Red
    $allGood = $false
}
Write-Host ""

# Check frontend dependencies
Write-Host "Checking frontend dependencies..." -ForegroundColor Cyan
if (Test-Path "$frontendPath\node_modules") {
    Write-Host "✓ Node modules installed" -ForegroundColor Green
} else {
    Write-Host "⚠ Node modules not installed (will install with 'npm install')" -ForegroundColor Yellow
}
Write-Host ""

# Summary
Write-Host "================================" -ForegroundColor Green
if ($allGood) {
    Write-Host "✓ Setup verification complete!" -ForegroundColor Green
    Write-Host "  You're ready to run the application" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Terminal 1: cd FloodDamageApi && dotnet run" -ForegroundColor White
    Write-Host "2. Terminal 2: cd FloodDamageClient && npm install && npm start" -ForegroundColor White
    Write-Host "3. Open browser: http://localhost:4200" -ForegroundColor White
} else {
    Write-Host "✗ Setup verification failed" -ForegroundColor Red
    Write-Host "  Please fix the issues above and run this script again" -ForegroundColor Red
}
Write-Host "================================" -ForegroundColor Green
