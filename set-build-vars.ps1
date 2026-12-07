# Sets the Cloudflare Workers Builds BUILD variables (NEXT_PUBLIC_*) from .env.local.
# Run from the site's folder:   .\set-build-vars.ps1
# Preview without changing anything:   .\set-build-vars.ps1 -DryRun
#
# Needs a USER API token (My Profile -> API Tokens -> Create Token -> Custom token) with:
#   Account | Workers Builds Configuration | Edit
#   Account | Workers Scripts             | Read
# (An account-owned token does NOT work with the Builds API.)
# Put it in $env:CLOUDFLARE_API_TOKEN first, or the script asks for it.
# No values are printed and nothing is saved to disk.

param([switch]$DryRun)
$ErrorActionPreference = "Stop"

# Worker name from wrangler.toml
$worker = (Select-String -Path "wrangler.toml" -Pattern '^name\s*=\s*"([^"]+)"').Matches[0].Groups[1].Value

# NEXT_PUBLIC_* lines from .env.local
$vars = [ordered]@{}
foreach ($line in Get-Content ".env.local") {
  if ($line -match '^\s*(NEXT_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*)$') {
    $vars[$Matches[1]] = @{ value = $Matches[2].Trim().Trim('"').Trim("'"); is_secret = $false }
  }
}
if ($vars.Count -eq 0) { throw "No NEXT_PUBLIC_* values found in .env.local" }
Write-Host "Worker: $worker"
Write-Host "Build variables: $($vars.Keys -join ', ')"
if ($DryRun) { Write-Host "Dry run - nothing changed."; return }

$token = $env:CLOUDFLARE_API_TOKEN
if (-not $token) {
  $sec = Read-Host "Cloudflare API token" -AsSecureString
  $token = [Runtime.InteropServices.Marshal]::PtrToStringAuth([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
}
$h = @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" }
$api = "https://api.cloudflare.com/client/v4"

# Account
$accounts = (Invoke-RestMethod -Headers $h -Uri "$api/accounts").result
if ($accounts.Count -ne 1) {
  $accounts | ForEach-Object { Write-Host "  $($_.id)  $($_.name)" }
  $accountId = Read-Host "Paste the account ID to use"
} else { $accountId = $accounts[0].id }

# Worker tag (the Builds API uses the tag, not the name)
$script = (Invoke-RestMethod -Headers $h -Uri "$api/accounts/$accountId/workers/scripts").result | Where-Object { $_.id -eq $worker }
if (-not $script) { throw "Worker '$worker' not found. Do step 2 (create the Worker from the repo) first." }

# Set the build variables for production builds (other existing build variables are kept)
$body = @{ production_settings = @{ environment_variables = $vars } } | ConvertTo-Json -Depth 5
$r = Invoke-RestMethod -Method Patch -Headers $h -Uri "$api/accounts/$accountId/builds/workers/$($script.tag)" -Body $body
if ($r.success) { Write-Host "Done: build variables set on '$worker'." -ForegroundColor Green }
else { $r.errors | ForEach-Object { Write-Host "Error $($_.code): $($_.message)" -ForegroundColor Red }; exit 1 }
