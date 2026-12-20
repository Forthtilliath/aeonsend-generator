<#
.SYNOPSIS
  Garde-fous des téléchargements des scripts d'images (à charger par « . »).

.DESCRIPTION
  Les images viennent des wikis communautaires et sont ensuite décodées par
  System.Drawing : avant de les ouvrir, on vérifie que l'adresse est en HTTPS
  sur un hôte attendu, que le fichier n'est pas démesuré et qu'il commence
  bien par la signature d'un JPEG ou d'un PNG.
#>

# Hôtes autorisés : les wikis et le CDN d'images de fandom.
$AllowedImageHosts = @('aeonsend.wiki.gg', 'aeonsend.fandom.com', 'static.wikia.nocookie.net')
# Un plateau scanné pèse quelques Mo : au-delà, le fichier est suspect.
$MaxImageBytes = 20MB

function Assert-WikiUrl([string]$Url) {
	$uri = [uri]$Url
	if ($uri.Scheme -ne 'https' -or $AllowedImageHosts -notcontains $uri.Host) {
		throw "Adresse refusée (HTTPS et hôte autorisé exigés) : $Url"
	}
}

function Assert-ImageFile([string]$Path) {
	$file = Get-Item -LiteralPath $Path
	if ($file.Length -eq 0 -or $file.Length -gt $MaxImageBytes) {
		Remove-Item -LiteralPath $Path -Force
		throw "Taille d'image refusée ($($file.Length) octets) : $Path"
	}
	$stream = [IO.File]::OpenRead($Path)
	try {
		$head = [byte[]]::new(4)
		[void]$stream.Read($head, 0, 4)
	} finally { $stream.Dispose() }
	$isJpeg = $head[0] -eq 0xFF -and $head[1] -eq 0xD8 -and $head[2] -eq 0xFF
	$isPng = $head[0] -eq 0x89 -and $head[1] -eq 0x50 -and $head[2] -eq 0x4E -and $head[3] -eq 0x47
	if (-not ($isJpeg -or $isPng)) {
		Remove-Item -LiteralPath $Path -Force
		throw "Ni JPEG ni PNG, fichier refusé : $Path"
	}
}
