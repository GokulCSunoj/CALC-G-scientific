# Create a wrapper script to build and run CALC-G
# Run this file in PowerShell or by double-clicking

Write-Host "==================================" -ForegroundColor Green
Write-Host "  CALC-G Java Web App Launcher    " -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""

# Check Java is installed
$javaVersion = java -version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Java is not installed!" -ForegroundColor Red
    Write-Host "Download Java 17 from: https://adoptium.net/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Java found: $javaVersion" -ForegroundColor Cyan
Write-Host "Starting CALC-G server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Open your browser at: http://localhost:8080" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

# Run with Maven Wrapper
.\mvnw.cmd spring-boot:run
