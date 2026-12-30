@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$f=@(Get-ChildItem -LiteralPath 'assets\gallery' -File | Where-Object {$_.Extension -match '^\.(jpe?g|png|gif|webp|avif|bmp|svg|mp4|webm|ogv|mov|m4v)$'} | Sort-Object Name | ForEach-Object {$_.Name}); $j='[]'; if($f.Count){$j=ConvertTo-Json -InputObject $f -Compress}; [IO.File]::WriteAllText((Join-Path (Get-Location) 'assets\gallery\manifest.js'), 'window.GALLERY_FILES = '+$j+';', (New-Object Text.UTF8Encoding($false))); Write-Host ($f.Count.ToString()+' files are now in the gallery.')"
pause
