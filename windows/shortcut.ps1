# Windows PowerShell 5.1, no administrator privileges required.
$ErrorActionPreference = 'Stop'
$desktop = [Environment]::GetFolderPath('DesktopDirectory')
if ($env:QUIZ_STUDIO_NO_OPEN -eq '1') {
    # Automated launcher tests must never touch the user's Desktop.
    $desktop = $env:QUIZ_STUDIO_TEST_DESKTOP
    if (!$desktop) { return }
}
if (!$desktop -or !(Test-Path -LiteralPath $desktop -PathType Container)) { throw 'Desktop unavailable' }
$path = Join-Path $desktop 'Quiz Studio.lnk'
$target = Join-Path $PSScriptRoot 'Start-QuizStudio.bat'
$icon = Join-Path $PSScriptRoot 'QuizStudio.ico'
if (!(Test-Path -LiteralPath $target -PathType Leaf) -or !(Test-Path -LiteralPath $icon -PathType Leaf)) {
    throw 'Incomplete portable folder'
}
$label = 'Quiz Studio - Windows Local'
$shell = New-Object -ComObject WScript.Shell
if (Test-Path -LiteralPath $path) {
    if ((Get-Item -LiteralPath $path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { return }
    $old = $shell.CreateShortcut($path)
    if ($old.TargetPath -eq $target) { return }
    # Only migrate our own links. Never edit a custom link or carry over its arguments.
    if ($old.Description -ne $label -or $old.Arguments -or
        [IO.Path]::GetFileName($old.TargetPath) -ne 'Start-QuizStudio.bat') { return }
}
$link = $shell.CreateShortcut($path)
$link.TargetPath = $target
$link.WorkingDirectory = $PSScriptRoot
$link.IconLocation = "$icon,0"
$link.Description = $label
$link.WindowStyle = 7
$link.Save()
