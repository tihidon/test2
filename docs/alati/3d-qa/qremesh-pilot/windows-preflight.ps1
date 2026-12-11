$ErrorActionPreference = 'Stop'
$features = Get-WindowsOptionalFeature -Online | Where-Object { $_.FeatureName -match 'Hyper-V|Containers|DisposableClientVM' } | Select-Object FeatureName,State
$cpu = Get-CimInstance Win32_Processor | Select-Object Name,VirtualizationFirmwareEnabled,SecondLevelAddressTranslationExtensions,VMMonitorModeExtensions
$os = Get-CimInstance Win32_OperatingSystem | Select-Object Caption,Version,BuildNumber
$docker = Get-Command docker -ErrorAction SilentlyContinue
$dockerInfo = $null
if ($docker) { $dockerInfo = (docker info --format '{{.OSType}} {{.ServerVersion}}' 2>&1 | Out-String).Trim() }
$r = [ordered]@{scope='read-only capability inventory, not native test';os=$os;cpu=$cpu;features=$features;docker_info=$dockerInfo;native_executed=$false;sandbox_executable=(Test-Path "$env:WINDIR\System32\WindowsSandbox.exe")}
$r | ConvertTo-Json -Depth 6
