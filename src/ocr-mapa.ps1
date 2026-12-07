# Lê os nomes escritos num mapa (PNG) com o OCR que já vem no Windows (Windows.Media.Ocr).
# Uso: powershell -NoProfile -ExecutionPolicy Bypass -File ocr-mapa.ps1 <lista.txt>   (um caminho de PNG por linha)
# Saída: JSON com, para cada imagem, as linhas lidas e a caixa de cada uma (em pixels da imagem).
# Só lê imagens que o próprio DropQuest gerou; não toca no jogo.
param([string]$Lista, [string]$ArqSaida)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Esperar($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$motor = $null
foreach ($l in @('en-US', 'en-GB', 'pt-BR')) { if (-not $motor -and [Windows.Media.Ocr.OcrEngine]::IsLanguageSupported([Windows.Globalization.Language]::new($l))) { $motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($l)) } }
if (-not $motor) { $motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
$itens = foreach ($ImagemLida in (Get-Content -LiteralPath $Lista -Encoding UTF8 | Where-Object { $_ })) {
  $Imagem = [string]$ImagemLida.ToString()
  try {
    $arq = Esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Imagem)) ([Windows.Storage.StorageFile])
    $fluxo = Esperar ($arq.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $dec = Esperar ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($fluxo)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bmp = Esperar ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res = Esperar ($motor.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $linhas = foreach ($ln in $res.Lines) {
      $x0 = ($ln.Words | ForEach-Object { $_.BoundingRect.X } | Measure-Object -Minimum).Minimum
      $y0 = ($ln.Words | ForEach-Object { $_.BoundingRect.Y } | Measure-Object -Minimum).Minimum
      $x1 = ($ln.Words | ForEach-Object { $_.BoundingRect.X + $_.BoundingRect.Width } | Measure-Object -Maximum).Maximum
      $y1 = ($ln.Words | ForEach-Object { $_.BoundingRect.Y + $_.BoundingRect.Height } | Measure-Object -Maximum).Maximum
      [pscustomobject]@{ texto = $ln.Text; x0 = [int]$x0; y0 = [int]$y0; x1 = [int]$x1; y1 = [int]$y1 }
    }
    [pscustomobject]@{ arq = $Imagem; linhas = @($linhas) }
  } catch { [pscustomobject]@{ arq = $Imagem; linhas = @(); erro = $_.Exception.Message } }
}
$json = @{ idioma = $motor.RecognizerLanguage.LanguageTag; itens = @($itens) } | ConvertTo-Json -Depth 5 -Compress
if ($ArqSaida) { [IO.File]::WriteAllText($ArqSaida, $json, (New-Object System.Text.UTF8Encoding($false))) } else { $json }
