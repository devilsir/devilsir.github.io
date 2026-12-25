# =============================================================================
# tools/voices/wav2mp3.ps1 - WAV -> MP3 (mono, 48 kbps) com o codificador do
# proprio Windows (Windows.Media.Transcoding). Converte todos os .wav de -dir.
# =============================================================================
param([string]$dir)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp=($m | ? {$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$asAct=($m | ? {$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1'})[0]
function Wait-Op($op,$t){ $k=$asOp.MakeGenericMethod($t).Invoke($null,@($op)); $k.Wait(); $k.Result }
$folder=Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($dir)) ([Windows.Storage.StorageFolder])
$n=0
foreach($w in Get-ChildItem $dir -Filter *.wav){
  $mp=[IO.Path]::ChangeExtension($w.Name,'mp3')
  $src=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($w.FullName)) ([Windows.Storage.StorageFile])
  $dst=Wait-Op ($folder.CreateFileAsync($mp,[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $prof=[Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
  $prof.Audio.ChannelCount=1; $prof.Audio.SampleRate=24000; $prof.Audio.Bitrate=48000
  $tr=New-Object Windows.Media.Transcoding.MediaTranscoder
  $r=Wait-Op ($tr.PrepareFileTranscodeAsync($src,$dst,$prof)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if(-not $r.CanTranscode){ "FALHOU $($w.Name) $($r.FailureReason)"; continue }
  $asAct.MakeGenericMethod([double]).Invoke($null,@($r.TranscodeAsync())).Wait()
  $n++
}
"$n convertidos"