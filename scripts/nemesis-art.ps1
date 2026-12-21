<#
.SYNOPSIS
  Récupère l'illustration de chaque Némésis sur les wikis Aeon's End.

.DESCRIPTION
  Télécharge le recto du plateau Némésis (image principale de sa page sur
  aeonsend.wiki.gg, sinon sur aeonsend.fandom.com), garde le haut
  du plateau (l'illustration, sans le texte), le réduit et l'enregistre en JPEG
  dans src/assets/nemeses/<slug du nom français>.avif (PNG intermédiaire converti par scripts/to-avif.ts). L'appli le trouve par ce
  slug (src/data/artwork.ts) : une Némésis sans fichier s'affiche sans image.
  À relancer seulement pour ajouter une Némésis (les fichiers existants sont
  gardés, sauf avec -Force).

.EXAMPLE
  .\scripts\nemesis-art.ps1
  .\scripts\nemesis-art.ps1 -Force
#>
param([switch]$Force)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'download-guard.ps1')
Add-Type -AssemblyName System.Drawing

# Nom dans l'appli => titre de la page sur le wiki anglais.
$Nemeses = [ordered]@{
	'Rage Incarnée'                     = 'Rageborne'
	'Masque Tordu'                      = 'Crooked Mask'
	'Prince des Gloutons'               = 'Prince of Gluttons'
	"Titan de l'Ombre"                  = 'Umbra Titan'
	'Reine Carapace'                    = 'Carapace Queen'
	'Seigneur de la Désolation'         = 'Blight Lord'
	'Haze Queen'                        = 'Haze Queen'
	'The Darkness'                      = 'The Darkness'
	'Doom Vortex'                       = 'Doom Vortex'
	'The Wailing'                       = 'The Wailing'
	'Couronne Creuse'                   = 'Hollow Crown'
	'Maggoth'                           = 'Maggoth'
	'Marchand de pierres'               = 'Stonemonger'
	'Mutation infestée'                 = 'Infested Mutation'
	'Erythiza dévorée'                  = 'Erythiza, Consumed'
	'Héraut de la fin'                  = 'Herald of the End'
	'Nid des changelins'                = 'The Changeling Nest'
	'Cœur de la corruption'             = "Corruption's Core"
	'Déclin sans fin'                   = 'The Endless Decay'
	'Hypnotiseur embrumé'               = 'Clouded Mesmer'
	'Spectre absorbant'                 = 'Absorbing Wraith'
	'Reliquaire'                        = 'The Reliquary'
	"Terreur d'airain"                  = 'The Terror in Brass'
	'Oracle de la fange'                = 'Oracle of Filth'
	'Prophète deux fois mort'           = 'Twice-Dead Prophet'
	'Reflet égaré'                      = 'Wayward Reflection'
	'Masque Tordu (Beyond the Breach)'  = 'Crooked Mask (Beyond the Breach)'
	'Sans-Âge'                          = 'The Timeless'
	'Vin le Saccageur'                  = 'Rampaging Vin'
}

# wiki.gg d'abord : plus complet que fandom pour les boîtes récentes.
$Apis = 'https://aeonsend.wiki.gg/api.php', 'https://aeonsend.fandom.com/api.php'
$UserAgent = 'aeonsend-generator-build/1.0'
$OutDir = Join-Path $PSScriptRoot '..\src\assets\nemeses'
# Part haute du plateau occupée par l'illustration, et largeur finale.
$ArtRatio = 0.4
$Width = 960

# Même règle que `slugify` dans src/utils/slug.ts.
function Get-Slug([string]$Name) {
	$plain = ($Name.Normalize('FormD') -replace '\p{Mn}', '').ToLowerInvariant()
	$plain = $plain -replace 'œ', 'oe'
	return ($plain -replace '[^a-z0-9]+', '-').Trim('-')
}

# Image principale de la page de la Némésis : le recto de son plateau.
function Get-MatUrl([string]$Title) {
	$query = "action=query&format=json&prop=pageimages&piprop=original&redirects=1&titles=$([uri]::EscapeDataString($Title))"
	foreach ($api in $Apis) {
		$res = Invoke-RestMethod -Uri "${api}?$query" -UserAgent $UserAgent
		foreach ($page in $res.query.pages.PSObject.Properties.Value) {
			if ($page.original) { return $page.original.source }
		}
	}
	return $null
}


New-Item -ItemType Directory -Force $OutDir | Out-Null
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) 'nemesis-art.tmp'
$missing = @()

foreach ($entry in $Nemeses.GetEnumerator()) {
	$slug = Get-Slug $entry.Key
	if ((Test-Path (Join-Path $OutDir "$slug.avif")) -and -not $Force) { continue }
	# PNG sans perte : seule la conversion en AVIF compresse.
	$target = Join-Path $OutDir "$slug.png"

	$url = Get-MatUrl $entry.Value
	if (-not $url) { $missing += "$($entry.Key) ($($entry.Value))"; continue }

	# Sans « format=original », le CDN de fandom renvoie du WebP, illisible par System.Drawing.
	if ($url -match 'wikia\.nocookie\.net') {
		$url += if ($url.Contains('?')) { '&format=original' } else { '?format=original' }
	}
	# curl.exe (fourni avec Windows) : le CDN de fandom refuse le client HTTP de PowerShell.
	Assert-WikiUrl $url
	curl.exe -sSfL --proto '=https' --max-redirs 3 --max-filesize 20M -A $UserAgent -o $tmp $url
	if ($LASTEXITCODE -ne 0) { $missing += "$($entry.Key) (téléchargement refusé)"; continue }
	Assert-ImageFile $tmp

	$src = [System.Drawing.Image]::FromFile($tmp)
	try {
		$cropH = [int]($src.Height * $ArtRatio)
		$height = [int]($Width * $cropH / $src.Width)
		$dst = New-Object System.Drawing.Bitmap $Width, $height
		$g = [System.Drawing.Graphics]::FromImage($dst)
		$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
		$g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, $Width, $height),
			(New-Object System.Drawing.Rectangle 0, 0, $src.Width, $cropH), [System.Drawing.GraphicsUnit]::Pixel)
		$dst.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
		$g.Dispose(); $dst.Dispose()
		Write-Host "OK  $($entry.Key)"
	} finally {
		$src.Dispose()
	}
}

Remove-Item $tmp -ErrorAction SilentlyContinue

# PNG produits convertis en AVIF (scripts/to-avif.ts).
bun (Join-Path $PSScriptRoot 'to-avif.ts') nemeses
if ($LASTEXITCODE -ne 0) { throw 'Conversion en AVIF échouée' }

if ($missing.Count) {
	Write-Host "`nIntrouvables sur le wiki :" -ForegroundColor Yellow
	$missing | ForEach-Object { Write-Host "  $_" }
}
