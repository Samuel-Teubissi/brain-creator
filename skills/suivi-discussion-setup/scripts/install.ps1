<#
Installe, met à jour ou retire le bandeau de suivi (Windows).
  install.ps1 [-AppPath <exe> [-AppName <texte>] [-AppArgs <args>]]
  install.ps1 -Uninstall
#>
param(
  [string]$AppPath = '',
  [string]$AppName = 'Tracker',
  [string]$AppArgs = '',
  [switch]$Uninstall,
  [string]$ClaudeDir = $(if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME '.claude' })
)
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Ce bandeau ne fonctionne que sous Windows.' }

$target = Join-Path $ClaudeDir 'skills\suivi-discussion'
$manifest = Join-Path $target '.claude-plugin\plugin.json'

# Ne toucher qu'à un dossier qui est bien ce mod.
if (Test-Path -LiteralPath $target) {
  if (-not (Test-Path -LiteralPath $manifest) -or (Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json).name -ne 'suivi-discussion') {
    throw "$target existe et n'est pas ce mod : rien n'a été modifié."
  }
}

if ($Uninstall) {
  if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force; "Retiré : $target" }
  else { 'Rien à retirer.' }
  return
}

if ($AppPath -and -not (Test-Path -LiteralPath $AppPath)) { throw "Application introuvable : $AppPath" }

# Mise à jour sans -AppPath : garder le réglage existant.
$config = Join-Path $target 'hooks\config.ts'
$keep = if (-not $AppPath -and (Test-Path -LiteralPath $config)) { Get-Content -LiteralPath $config -Raw -Encoding utf8 }

New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Path (Join-Path $PSScriptRoot '..\mod\*') -Destination $target -Recurse -Force

function ConvertTo-TsString([string]$value) { "'" + $value.Replace('\', '\\').Replace("'", "\'") + "'" }
if ($AppPath) {
  $text = @(
    '// Application ouverte par le 3e bouton. APP_PATH vide : pas de bouton.'
    "export const APP_NAME: string = $(ConvertTo-TsString $AppName)"
    "export const APP_PATH: string = $(ConvertTo-TsString $AppPath)"
    "export const APP_ARGS: string = $(ConvertTo-TsString $AppArgs)"
  ) -join "`n"
  [IO.File]::WriteAllText($config, $text + "`n")
} elseif ($keep) {
  [IO.File]::WriteAllText($config, $keep)
}

"Installé : $target"
'Ouvre une nouvelle session Claude Code pour voir le bandeau.'
