# Serves this folder at http://localhost:8080 for this computer only. Needed to install the demo as an app.
param([int]$Port = 8080, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
  '.webmanifest'='application/manifest+json'; '.webp'='image/webp'; '.png'='image/png'; '.woff2'='font/woff2' }
$server = New-Object Net.HttpListener
$server.Prefixes.Add("http://localhost:$Port/")
try { $server.Start() } catch { Write-Host "Could not use port $Port. Is the demo already running? $_"; exit 1 }
Write-Host "Demo running at http://localhost:$Port/  Close this window to stop it."
if (-not $NoBrowser) { Start-Process "http://localhost:$Port/" }
while ($server.IsListening) {
  $ctx = $server.GetContext()
  $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $rel))
    $type = $types[[IO.Path]::GetExtension($path).ToLower()]
    if ($type -and $path.StartsWith($root) -and [IO.File]::Exists($path)) {
      $bytes = [IO.File]::ReadAllBytes($path)
      $res.ContentType = $type
      $res.Headers.Add('Cache-Control', 'no-cache')
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $res.StatusCode = 404 }
  } catch { Write-Host $_ } finally { try { $res.Close() } catch {} }
}
