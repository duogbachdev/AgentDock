param(
  [Parameter(Mandatory)][string]$Directory,
  [Parameter(Mandatory)][string]$Tag,
  [Parameter(Mandatory)][string]$Report
)
$ErrorActionPreference = 'Stop'
if ($Tag -cnotmatch '^v(0|[1-9]\d{0,7})(\.(0|[1-9]\d{0,7})){2}$') { throw 'Invalid version tag' }
$version = $Tag.Substring(1)
$prefix = Join-Path $Directory "AgentDock-$version-win-x64"
$installer = & "$PSScriptRoot/verify-windows-signature.ps1" "$prefix-setup.exe" $version -AllowUnsigned
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath "$prefix-portable.zip").Path)
$temp = Join-Path ([IO.Path]::GetTempPath()) ("agentdock-" + [guid]::NewGuid() + ".exe")
try {
  $entries = @($zip.Entries | Where-Object { $_.FullName -eq 'AgentDock.exe' })
  if ($entries.Count -ne 1 -or $entries[0].Length -gt 536870912) { throw 'Expected one AgentDock.exe' }
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entries[0], $temp)
  $app = & "$PSScriptRoot/verify-windows-signature.ps1" $temp $version -AllowUnsigned
  if ($installer -ne $app) { throw 'Inconsistent Windows signatures' }
} finally {
  $zip.Dispose()
  if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
}
node "$PSScriptRoot/verify-windows-release.mjs" $Directory $Tag $app $Report
if ($LASTEXITCODE -ne 0) { throw 'Release integrity checks failed' }
Write-Output "Verified $Tag, Windows signature status $app"
