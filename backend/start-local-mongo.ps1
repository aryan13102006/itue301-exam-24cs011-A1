$ErrorActionPreference = 'Stop'

$serverRoot = 'C:\Program Files\MongoDB\Server'
$server = Get-ChildItem -LiteralPath $serverRoot -Directory |
  Sort-Object Name -Descending |
  ForEach-Object { Join-Path $_.FullName 'bin\mongod.exe' } |
  Where-Object { Test-Path -LiteralPath $_ } |
  Select-Object -First 1
if (-not $server) { throw 'MongoDB Community Server is not installed.' }

$mongoRoot = Join-Path $env:LOCALAPPDATA 'SwiftParcelMongo'
$dbPath = Join-Path $mongoRoot 'data'
$logPath = Join-Path $mongoRoot 'mongod.log'
New-Item -ItemType Directory -Force -Path $dbPath | Out-Null

$listener = Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue
if ($listener) { Write-Output 'MongoDB port 27017 is already listening.'; return }

$arguments = @('--dbpath', $dbPath, '--bind_ip', '127.0.0.1', '--port', '27017', '--logpath', $logPath, '--logappend')
$process = Start-Process -FilePath $server -ArgumentList $arguments -WindowStyle Hidden -PassThru
Start-Sleep -Seconds 3
if ($process.HasExited) {
  Get-Content -LiteralPath $logPath -Tail 15 -ErrorAction SilentlyContinue
  throw "MongoDB exited with code $($process.ExitCode)."
}
Write-Output "MongoDB started on 127.0.0.1:27017 (PID $($process.Id))."
