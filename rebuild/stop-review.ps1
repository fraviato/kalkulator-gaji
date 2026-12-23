# Stop the local preview server of this project (serve.py on port 5197). Other processes are left alone.
$owners = @(Get-NetTCPConnection -LocalPort 5197 -LocalAddress 127.0.0.1 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)
if ($owners.Count -eq 0) { throw "Tidak ada server yang mendengarkan di http://127.0.0.1:5197/." }
foreach ($owner in $owners) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $owner"
    if ($proc -and $proc.CommandLine -match "serve\.py") {
        Stop-Process -Id $owner -Force
        Write-Output "Server $owner dihentikan."
    } else {
        Write-Output "Proses $owner bukan serve.py dan tidak dihentikan."
    }
}
