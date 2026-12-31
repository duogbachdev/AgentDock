param(
  [Parameter(Mandatory)][string]$Path,
  [Parameter(Mandatory)][string]$Version,
  [switch]$AllowUnsigned
)
$ErrorActionPreference = 'Stop'
$info = (Get-Item -LiteralPath $Path).VersionInfo
if ($info.ProductName -ne 'AgentDock' -or $info.ProductVersion -notin @($Version, "$Version.0")) {
  throw "Unexpected product or version in $Path"
}
$sig = Get-AuthenticodeSignature -LiteralPath $Path
if ($AllowUnsigned -and $sig.Status -eq 'NotSigned') {
  return 'unsigned'
}
if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.GetNameInfo('SimpleName', $false) -ne 'SignPath Foundation') {
  throw "Expected a valid SignPath Foundation signature for $Path"
}
return 'signed'
