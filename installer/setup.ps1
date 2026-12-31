param(
    [string]$Root = (Split-Path -Parent $PSScriptRoot),
    [string]$Packs = '',
    [switch]$Check,
    [switch]$Yes,
    [switch]$Verify
)
$ErrorActionPreference = 'Stop'
$Root = [IO.Path]::GetFullPath($Root)
$portable = Join-Path $Root 'ComfyUI_windows_portable'
$python = Join-Path $portable 'python_embeded\python.exe'
$cache = Join-Path $Root '.altera-cache'
$curl = Join-Path $env:SystemRoot 'System32\curl.exe'
function Get-ArchiveDigest($Path) {
    $stream=[IO.File]::OpenRead($Path)
    $sha=[Security.Cryptography.SHA256]::Create()
    try {return [BitConverter]::ToString($sha.ComputeHash($stream)).Replace('-','')}
    finally {$stream.Dispose();$sha.Dispose()}
}
function Get-VerifiedFile($Url,$Name,$Hash,$Size) {
    $out = Join-Path $cache $Name
    if (!(Test-Path -LiteralPath $out)) {
        $partial = "$out.part"
        if (!$Size -or !(Test-Path -LiteralPath $partial) -or (Get-Item -LiteralPath $partial).Length -ne $Size) {
            & $curl -fSL --proto '=https' --retry 3 --connect-timeout 30 --speed-limit 1024 --speed-time 180 -C - -o $partial $Url
            if ($LASTEXITCODE) {throw "Download failed for $Name. Run setup again to resume."}
        }
        if ((Get-ArchiveDigest $partial) -ne $Hash) {
            Move-Item -LiteralPath $partial -Destination "$partial.invalid-$([guid]::NewGuid())"
            throw "SHA256 mismatch for $Name. File quarantined."
        }
        Move-Item -LiteralPath $partial -Destination $out
    } elseif ((Get-ArchiveDigest $out) -ne $Hash) {
        throw "Unexpected cached file. Check $out before retrying."
    }
    return $out
}
if (!(Test-Path -LiteralPath $python) -or !(Test-Path -LiteralPath "$portable\ComfyUI\main.py")) {
    if ($Check) {Write-Host "Missing Windows Portable in $Root"; exit 2}
    if (Test-Path -LiteralPath $portable) {throw "Incomplete existing directory. Select a different -Root. No files replaced."}
    if (!(Test-Path -LiteralPath $curl)) {throw 'Windows curl.exe is required.'}
    Write-Host "ALTERA Studio | Windows x64, NVIDIA | $Root"
    Write-Host 'ComfyUI Portable v0.50.0 (~2 GB download, reserve 12 GB). Models are selected separately.'
    Write-Host 'Read LICENSE and SETUP.md before use. Local evaluation only for eligible code.'
    if (!$Yes -and (Read-Host 'Install ComfyUI here? [D/N]') -notin 'd','y') {exit 1}
    New-Item -ItemType Directory -Force -Path $cache | Out-Null
    if ((Get-Item -LiteralPath $cache).PSDrive.Free -lt 12GB) {throw 'Need 12 GiB free for portable setup.'}
    $archive = Get-VerifiedFile 'https://github.com/Comfy-Org/ComfyUI/releases/download/v0.50.0/ComfyUI_windows_portable_nvidia.7z' 'portable.7z' 'ee186ed7678eba4ce4afde6c1d4c0ff8eff708043fa7bf926c2bdb28e7b59f1d' 1970315900
    $seven = Get-VerifiedFile 'https://github.com/ip7z/7zip/releases/download/26.04/7zr.exe' '7zr.exe' '256feca8e274e5da655e2a284fabafd9f554365eb164862089dacd4e8276d282' 0
    $stage = Join-Path $cache ('extract-' + [guid]::NewGuid())
    Write-Host 'Extracting ComfyUI. This can take several minutes.'
    & $seven x $archive "-o$stage" -y -bso0 -bsp1
    if ($LASTEXITCODE -or !(Test-Path -LiteralPath "$stage\ComfyUI_windows_portable\ComfyUI\main.py")) {throw 'Cannot extract ComfyUI.'}
    Move-Item -LiteralPath "$stage\ComfyUI_windows_portable" -Destination $portable
}
if (!$Packs) {
    if ($Check -or $Yes) {$Packs='ugc'}
    else {
        Write-Host '1. Studio only | 2. UGC MiniMax H3 (~53.5 GB) | 3. UGC + Qwen photos (~71 GB)'
        Write-Host '4. All model packs (~208 GB) | 5. Custom'
        $Packs = switch (Read-Host 'Select [2]') {
            '1' {'core'}
            '2' {'ugc'}
            '' {'ugc'}
            '3' {'ugc,qwen'}
            '4' {'all'}
            '5' {Read-Host 'Enter comma-separated packs: ugc,photo,h3video,motion,qwen,portrait,wan,ltx,tracking'}
            default {throw 'Invalid selection'}
        }
    }
}
$options = @('--root',$Root,'--packs',$Packs)
if ($Check) {$options+='--check'}
if ($Yes) {$options+='--yes'}
if ($Verify) {$options+='--verify'}
& $python -s -u "$PSScriptRoot\install.py" @options
exit $LASTEXITCODE
