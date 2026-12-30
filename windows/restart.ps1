# Windows PowerShell 5.1. Local launcher only. No HTTP shutdown endpoint.
param([int]$Port, [string]$Identity)
$ErrorActionPreference = 'Stop'
if ($Port -notin 4173,4186 -or $Identity -notmatch '^[0-9a-f]{64}$') { exit 2 }

function Get-QuizListener {
    $listeners = @(Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort $Port -State Listen)
    if ($listeners.Count -ne 1) { throw 'Unexpected listener' }
    return $listeners[0].OwningProcess
}

$ownerId = Get-QuizListener
$target = Get-Process -Id $ownerId
# Retain a process handle so a reused PID cannot target a different process.
$null = $target.Handle
$info = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerId"
$sid = Invoke-CimMethod -InputObject $info -MethodName GetOwnerSid
if ($sid.Sid -ne [Security.Principal.WindowsIdentity]::GetCurrent().User.Value) { exit 2 }
$exe = $target.Path
$dir = Split-Path (Split-Path $exe)
$scriptFile = Join-Path $dir 'server.mjs'
if ($exe -ne (Join-Path $dir 'runtime\node.exe') -or
    $info.CommandLine.Trim() -notmatch ('^"' + [regex]::Escape($exe) + '"\s+"' + [regex]::Escape($scriptFile) + '"$')) { exit 2 }
if (!(Test-Path -LiteralPath (Join-Path $dir 'Start-QuizStudio.bat'))) { exit 2 }

function Get-ServerHash([string]$Path) {
    $text = [IO.File]::ReadAllText($Path)
    if ($Port -eq 4186) { $text = $text.Replace('const port = 4186','const port = 4173') }
    $hash = [Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($text))
    return [BitConverter]::ToString($hash).Replace('-','')
}

$legacy = '8634D3062F3F6C4554CB1F1C4C31D3B39A9D93CD8E310BA3C7DB8BCDD3538EB0'
$known = Get-ServerHash (Join-Path $PSScriptRoot 'server.mjs')
if ((Get-ServerHash $scriptFile) -notin $legacy,$known) { exit 2 }

function Confirm-QuizListener {
    if ($target.HasExited -or (Get-QuizListener) -ne $ownerId) { throw 'Listener changed' }
    $request = [Net.WebRequest]::Create("http://127.0.0.1:$Port/.quiz-studio")
    $request.Proxy = $null
    $request.Method = 'HEAD'
    $request.Timeout = 2000
    $request.AllowAutoRedirect = $false
    $response = $request.GetResponse()
    try {
        if ($response.StatusCode -ne 200 -or $response.Headers['X-Quiz-Studio'] -ne $Identity) { throw 'Server changed' }
    } finally { $response.Close() }
}

Confirm-QuizListener
Add-Type -AssemblyName PresentationFramework
$window = New-Object System.Windows.Window
$window.Title = 'Quiz Studio'
$window.SizeToContent = 'WidthAndHeight'
$window.WindowStartupLocation = 'CenterScreen'
$window.ResizeMode = 'NoResize'
$window.Icon = [Uri](Join-Path $PSScriptRoot 'QuizStudio.ico')
$panel = New-Object System.Windows.Controls.StackPanel
$panel.Margin = '20'
$window.Content = $panel
$label = New-Object System.Windows.Controls.TextBlock
$label.Text = "Quiz Studio đang chạy. Hãy tạm dừng bài, chờ lưu xong và đóng các tab Quiz Studio trước khi cập nhật."
$label.TextWrapping = 'Wrap'
$label.Width = 360
$label.FontSize = 15
$null = $panel.Children.Add($label)
$buttons = New-Object System.Windows.Controls.StackPanel
$buttons.Orientation = 'Horizontal'
$buttons.HorizontalAlignment = 'Right'
$buttons.Margin = '0,18,0,0'
$null = $panel.Children.Add($buttons)
$cancel = New-Object System.Windows.Controls.Button
$cancel.Content = 'Hủy'
$cancel.IsCancel = $true
$cancel.IsDefault = $true
$cancel.Add_Click({$window.DialogResult = $false})
$confirm = New-Object System.Windows.Controls.Button
$confirm.Content = 'Cập nhật và khởi động lại'
$confirm.Add_Click({$window.DialogResult = $true})
foreach ($button in $cancel,$confirm) {
    $button.Margin = '8,0,0,0'
    $button.Padding = '14,8'
    $null = $buttons.Children.Add($button)
}
if ($window.ShowDialog() -ne $true) { exit 3 }
Confirm-QuizListener
$target.Kill()
if (!$target.WaitForExit(5000)) { exit 2 }
exit 0
