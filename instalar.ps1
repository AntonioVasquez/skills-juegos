# Copia las skills de este repositorio a ~/.claude/skills (skills personales de Claude Code).
$origen = Join-Path $PSScriptRoot "skills"
$destino = Join-Path $HOME ".claude\skills"
New-Item -ItemType Directory -Force $destino | Out-Null
Get-ChildItem $origen -Directory | ForEach-Object {
    $dst = Join-Path $destino $_.Name
    New-Item -ItemType Directory -Force $dst | Out-Null
    Copy-Item -Path (Join-Path $_.FullName "*") -Destination $dst -Recurse -Force
    Write-Host "Instalada: /$($_.Name)"
}
Write-Host "Listo. Abre una sesion nueva de Claude Code y escribe /atajos"
