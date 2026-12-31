# Fill in each profile's SHA-256 in index.json, and check that every profile file is listed and
# every listed file is there. Run it after changing any profile, before committing.
#   powershell -File tools\update-index.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$indexPath = Join-Path $root 'index.json'
$index = Get-Content $indexPath -Raw -Encoding UTF8 | ConvertFrom-Json
$listed = @{}
foreach ($e in $index.profiles) {
    if ($e.kind -notin 'app', 'game') { throw "kind must be app or game: $($e.id)" }
    if ($e.id -notmatch '^[a-z0-9-]{1,48}$') { throw "bad id: $($e.id)" }
    if ($listed.ContainsKey($e.id)) { throw "listed twice: $($e.id)" }
    $listed[$e.id] = $true
    $e.file = "profiles/$($e.id).toml"
    $path = Join-Path $root $e.file
    if (-not (Test-Path $path)) { throw "missing: $($e.file)" }
    $e.sha256 = (Get-FileHash $path -Algorithm SHA256).Hash.ToLowerInvariant()
    # The sounds that come with it: sounds/<id>/.
    $dir = Join-Path $root "sounds/$($e.id)"
    $sounds = @(if (Test-Path $dir) { Get-ChildItem $dir -File | Sort-Object Name })
    foreach ($s in $sounds) {
        if ($s.Name -cnotmatch '^[a-z0-9-]{1,48}\.(wav|mp3)$') { throw "bad sound name: $($s.Name)" }
        if ($s.Length -gt 1MB) { throw "over 1 MB: $($s.Name)" }
    }
    if ($sounds.Count -gt 24) { throw "over 24 sounds: $($e.id)" }
    $e | Add-Member -Force sounds $sounds
}
foreach ($f in Get-ChildItem (Join-Path $root 'profiles') -Filter *.toml) {
    if (-not $listed.ContainsKey($f.BaseName)) { throw "not in index.json: profiles/$($f.Name)" }
}

if (Test-Path (Join-Path $root 'sounds')) {
    foreach ($d in Get-ChildItem (Join-Path $root 'sounds') -Directory) {
        if (-not $listed.ContainsKey($d.Name)) { throw "no profile for sounds/$($d.Name)" }
    }
}

# Written by hand: Windows PowerShell's ConvertTo-Json lays JSON out oddly.
function Format-Value($v) {
    if ($null -eq $v) { return 'null' }
    if ($v -is [bool]) { if ($v) { return 'true' } else { return 'false' } }
    if ($v -is [int] -or $v -is [long]) { return "$v" }
    if ($v -is [array]) { return '[' + (($v | ForEach-Object { Format-Value $_ }) -join ', ') + ']' }
    if ($v -is [IO.FileInfo]) {
        $hash = (Get-FileHash $v.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        return "{ `"name`": `"$($v.Name)`", `"size`": $($v.Length), `"sha256`": `"$hash`" }"
    }
    $s = [string]$v
    $s = $s.Replace('\', '\\').Replace('"', '\"')
    return '"' + $s + '"'
}
$fields = 'id', 'name', 'title', 'about', 'file', 'sha256', 'apps', 'icon', 'tested', 'group', 'kind', 'source', 'license', 'logo', 'sounds'
$entries = foreach ($e in $index.profiles) {
    $lines = foreach ($k in $fields) {
        $v = $e.$k
        if ($k -eq 'apps') { $v = @($v) }
        if ($k -eq 'logo' -and -not $v) { continue }
        if ($k -eq 'sounds') {
            if (-not @($v).Count) { continue }
            "      `"sounds`": [`n" + ((@($v) | ForEach-Object { '        ' + (Format-Value $_) }) -join ",`n") + "`n      ]"
            continue
        }
        "      `"$k`": $(Format-Value $v)"
    }
    "    {`n" + ($lines -join ",`n") + "`n    }"
}
$json = "{`n  `"version`": 1,`n  `"profiles`": [`n" + ($entries -join ",`n") + "`n  ]`n}`n"
[IO.File]::WriteAllText($indexPath, $json, (New-Object Text.UTF8Encoding $false))
"$($index.profiles.Count) profiles indexed"
