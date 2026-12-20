<#
.SYNOPSIS
  Génère les tuiles de brèche traduites en français.

.DESCRIPTION
  Télécharge les tuiles de brèche (recto ouvert, verso fermé) sur
  aeonsend.wiki.gg, les détoure, les remet à l'endroit et pose par-dessus la
  traduction française décrite dans src/data/breachTiles.json : bandeaux des
  faces ouvertes, médaillon, coûts « Stabiliser » et « Ouvrir » des faces
  fermées. Résultat : src/assets/breaches/<id>-open.jpg et <id>-closed.jpg
  (512 px). Les images du wiki sont gardées en cache dans le dossier
  temporaire : seuls les fichiers manquants sont téléchargés.

.EXAMPLE
  .\scripts\breach-tiles.ps1
  .\scripts\breach-tiles.ps1 -Only celestial,void
#>
param([string[]]$Only)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'download-guard.ps1')
$Root = Join-Path $PSScriptRoot '..'
$Data = Get-Content (Join-Path $Root 'src\data\breachTiles.json') -Raw -Encoding utf8 | ConvertFrom-Json
$OutDir = Join-Path $Root 'src\assets\breaches'
$Cache = Join-Path ([IO.Path]::GetTempPath()) 'aeonsend-breach-tiles'
$Api = 'https://aeonsend.wiki.gg/api.php'
$UserAgent = 'aeonsend-generator-build/1.0'
$Quality = 80L
New-Item -ItemType Directory -Force $OutDir, $Cache | Out-Null

# --- Compilation du rendu (System.Drawing) ---
Add-Type -AssemblyName System.Drawing
[void][System.Drawing.Bitmap]::new(1, 1)
$refs = [AppDomain]::CurrentDomain.GetAssemblies() |
	Where-Object { -not $_.IsDynamic -and $_.Location -and $_.GetName().Name -match '^(System\.Drawing|System\.Private\.Windows)' } |
	ForEach-Object Location | Sort-Object -Unique
Add-Type -ReferencedAssemblies (@($refs) + 'System.Collections') -Path (Get-ChildItem (Join-Path $PSScriptRoot 'breach-tiles\*.cs')).FullName
[TileText]::LoadFont((Join-Path $Root 'src\assets\fonts\charter\charter-bold.ttf'))

# --- Téléchargement des images du wiki ---
function Get-WikiFile([string]$Name) {
	$path = Join-Path $Cache ($Name -replace '[^\w\.\-]', '_')
	if (Test-Path $path) { Assert-ImageFile $path; return $path }
	$query = "action=query&format=json&prop=imageinfo&iiprop=url&titles=$([uri]::EscapeDataString("File:$Name"))"
	$res = Invoke-RestMethod -Uri "${Api}?$query" -UserAgent $UserAgent
	$info = ($res.query.pages.PSObject.Properties.Value | Select-Object -First 1).imageinfo
	if (-not $info) { throw "Image introuvable sur le wiki : $Name" }
	Assert-WikiUrl $info[0].url
	Invoke-WebRequest -Uri $info[0].url -UserAgent $UserAgent -OutFile $path -MaximumRedirection 3
	Assert-ImageFile $path
	return $path
}

# Coûts imprimés (haut, droite, bas, gauche) et stabilisation, selon le numéro.
$Costs = @{ I = @(3, 4, 1, 2, 1); II = @(4, 5, 2, 3, 2); III = @(7, 9, 3, 5, 3); IV = @(10, 13, 4, 7, 4) }
$Brown = [System.Drawing.Color]::FromArgb(58, 40, 28)
# Distance du centre aux étiquettes de coût (haut, droite, bas, gauche).
$EdgeDistances = @(228, 232, 205, 228)

function Get-Box($b) { New-Object System.Drawing.RectangleF $b.box[0], $b.box[1], $b.box[2], $b.box[3] }

function Write-Boxes($bmp, $face) {
	foreach ($b in $face.boxes) {
		$box = Get-Box $b
		if ($face.panel -or $face.template -eq 'artificial') { [TileFaces]::Panel($bmp, $box, $b.text, 44, $Brown) }
		else { [TileFaces]::Banner($bmp, $box, $b.text, [Math]::Min(26, $box.Height * 0.62)) }
	}
}

function New-ClosedFace($tile, $face) {
	$bmp = [TileImage]::Normalize((Get-WikiFile $face.file), [int]$face.rotate)
	if ($face.template -eq 'artificial') { Write-Boxes $bmp $face; return $bmp }
	$cx, $cy = if ($face.center) { $face.center } else { 254, 258 }
	$c = New-Object System.Drawing.PointF $cx, $cy
	if ($face.template -eq 'lucien') {
		[TileFaces]::EdgeLabel($bmp, $c, 214, 0, "$($face.open) {E} : Ouvrir", 20, 270)
		[TileFaces]::Ring($bmp, $c, 128, 170, 270)
	} else {
		$p = $Costs[$tile.numeral]
		$costs = if ($face.costs) { $face.costs } else { $p[0..3] }
		$focus = if ($face.focus) { $face.focus } else { $p[4] }
		$distances = if ($face.edges) { $face.edges } else { $EdgeDistances }
		for ($i = 0; $i -lt 4; $i++) {
			[TileFaces]::EdgeLabel($bmp, $c, $distances[$i], $i * 90, "$($costs[$i]) {E} : Ouvrir", 20, 230)
		}
		[TileFaces]::Ring($bmp, $c, 128, 170, 90)
		foreach ($deg in 270, 0, 180) { [TileFaces]::RingLabel($bmp, $c, 149, $deg, "$focus {E} : Stabiliser", 19) }
	}
	[TileFaces]::Center($bmp, $c, 124, $face.name, $tile.numeral, $face.effect)
	return $bmp
}

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -EQ 'image/jpeg'
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), $Quality

foreach ($entry in $Data.tiles.PSObject.Properties) {
	$id, $tile = $entry.Name, $entry.Value
	if ($Only -and $id -notin $Only) { continue }
	$open = [TileImage]::Normalize((Get-WikiFile $tile.open.file), 0)
	Write-Boxes $open $tile.open
	$open.Save((Join-Path $OutDir "$id-open.jpg"), $codec, $params); $open.Dispose()
	if ($tile.closed) {
		$closed = New-ClosedFace $tile $tile.closed
		$closed.Save((Join-Path $OutDir "$id-closed.jpg"), $codec, $params); $closed.Dispose()
	}
	Write-Host "$id : ok"
}
