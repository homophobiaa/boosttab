#Requires -Version 7.4
<#
.SYNOPSIS
  Installs a newer BoostTab if GitHub has one. The scheduled task runs this; so does "Update BoostTab"
  in the Start menu, with -Manual, which shows the outcome.
.PARAMETER Force
  Installs the current release again, to repair damaged files.
#>
param([switch]$Manual, [switch]$Force)
. (Join-Path $PSScriptRoot 'core.ps1')

$code = 0
try { Add-BoostShortcuts (Get-BoostRoot) -Repair } catch { Write-Verbose 'The Start menu entries stay as they are.' }
try {
    $r = Invoke-BoostUpdate -Force:$Force
    if ($Manual) {
        switch ($r.Result) {
            'busy' { Write-Host 'Another check is already running.' }
            'current' { Write-Host "BoostTab $($r.Version) is up to date." -ForegroundColor Green }
            'updated' {
                Write-Host "BoostTab $($r.Version) is installed." -ForegroundColor Green
                Write-Host 'Your browser switches to it after you next open and close BoostTab with nothing boosted, or when it restarts.'
            }
        }
    }
} catch {
    $code = 1
    if ($Manual) {
        Write-Host $_.Exception.Message -ForegroundColor Red
        Write-Host "Your installed version still works. Details: $(Join-Path (Get-BoostRoot) 'updater.log')"
    }
}
if ($Manual -and -not [Console]::IsInputRedirected) { [void](Read-Host 'Press Enter to close') }
exit $code
