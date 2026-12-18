
$ErrorActionPreference = "Stop"

$repo = "D:\dibyajit\Faultdetection-prediction"
$target = "D:\dibyajit\AI-Fault-Detection-System\backend\app\ml"
$temp = Join-Path $env:TEMP "ml_sync_temp"
$zip = Join-Path $env:TEMP "teammate_ml_latest.zip"

try {
    Write-Host "Fetching latest teammate changes..." -ForegroundColor Cyan

    Set-Location $repo
    git fetch origin
    if ($LASTEXITCODE -ne 0) {
        throw "Git fetch failed."
    }

    Write-Host "Exporting latest ML folder..." -ForegroundColor Cyan

    git archive --format=zip --output="$zip" origin/main backend/app/ml
    if ($LASTEXITCODE -ne 0) {
        throw "Could not export ML folder."
    }

    if (Test-Path $temp) {
        Remove-Item $temp -Recurse -Force
    }

    New-Item -ItemType Directory -Path $temp | Out-Null
    Expand-Archive -Path $zip -DestinationPath $temp -Force

    $source = Join-Path $temp "backend\app\ml"

    if (!(Test-Path $source)) {
        throw "ML source folder not found."
    }

    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $backup = Join-Path (Split-Path $target -Parent) "ml_backup_$timestamp"

    if (Test-Path $target) {
        Copy-Item $target $backup -Recurse -Force
        Write-Host "Backup created: $backup" -ForegroundColor Yellow
    }

    New-Item -ItemType Directory -Path $target -Force | Out-Null
    Copy-Item "$source\*" -Destination $target -Recurse -Force

    Write-Host "ML synchronization completed!" -ForegroundColor Green
}
finally {
    if (Test-Path $temp) {
        Remove-Item $temp -Recurse -Force
    }
    if (Test-Path $zip) {
        Remove-Item $zip -Force
    }
}
