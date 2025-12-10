$api = 'http://localhost:3003/api'

Write-Host "API base: $api"

$email = "ong+$(Get-Date -UFormat %s)@example.local"
$body = @{ email = $email; password = 'Password123!'; name = 'Org de Prueba' } | ConvertTo-Json

try {
  $reg = Invoke-RestMethod -Method Post -Uri "$api/auth/register/ong" -ContentType 'application/json' -Body $body -ErrorAction Stop
} catch {
  Write-Error "Registro ONG falló: $_"
  exit 1
}

Write-Host "Registro ONG OK. User id: $($reg.user.id)"
$token = $reg.access_token

$start = '2025-12-09T18:33:00Z'
$end = '2025-12-09T20:33:00Z'

$projectPayload = @{
  title = 'Limpieza en los olivos'
  description = 'limpiear los parques y veredas de los olivos'
  location = 'frente a real plaza'
  startDate = $start
  endDate = $end
  volunteersNeeded = 28
  category = 'Limpieza ambiental'
} | ConvertTo-Json

try {
  $proj = Invoke-RestMethod -Method Post -Uri "$api/projects" -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json' -Body $projectPayload -ErrorAction Stop
} catch {
  Write-Error "Crear proyecto falló: $_"
  exit 1
}

Write-Host "Proyecto creado OK. id: $($proj.id)"

try {
  $list = Invoke-RestMethod -Method Get -Uri "$api/projects" -ErrorAction Stop
} catch {
  Write-Error "Listar proyectos falló: $_"
  exit 1
}

if ($list.data -and ($list.data | Where-Object { $_.title -eq 'Limpieza en los olivos' })) {
  $found = $list.data | Where-Object { $_.title -eq 'Limpieza en los olivos' }
  Write-Host "Verificación: proyecto encontrado en /api/projects. ID: $($found.id)"
} else {
  Write-Warning "No se encontró el proyecto en /api/projects. Respuesta completa:"; $list | ConvertTo-Json -Depth 5 | Write-Output
}
