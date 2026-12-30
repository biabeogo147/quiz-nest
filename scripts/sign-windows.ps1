#requires -Version 7.2
param([ValidateSet('Init','Build','Backup')][string]$Action='Build',[string]$Destination)
$ErrorActionPreference='Stop'
if (!$IsWindows) { throw 'Windows DPAPI required' }
$dir=Join-Path $HOME '.quizstudio-signing'
$store=Join-Path $dir 'quizstudio.p12'
$protected=Join-Path $dir 'password.dpapi'
$keytool=Join-Path $env:JAVA_HOME 'bin\keytool.exe'
if (!(Test-Path -LiteralPath $keytool)) { throw 'Set JAVA_HOME to JDK 21' }
if ($Action -eq 'Init') {
    New-Item -Type Directory -Path $dir | Out-Null
    $sid=[System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    & icacls.exe $dir /inheritance:r /grant:r "*$($sid):(OI)(CI)F" | Out-Null
    if ($LASTEXITCODE) { throw 'Cannot secure signing directory' }
    $secret=ConvertTo-SecureString ([Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))) -AsPlainText -Force
    ConvertFrom-SecureString $secret | Set-Content -LiteralPath $protected
}
if ($Action -eq 'Build') {
    & pnpm.cmd sync:android
    if ($LASTEXITCODE) { throw 'Android sync failed' }
}
$secret=Get-Content -LiteralPath $protected | ConvertTo-SecureString
try {
    $env:QUIZ_STORE_FILE=$store
    $env:QUIZ_KEY_ALIAS='quizstudio'
    $env:QUIZ_STORE_PASSWORD=[Net.NetworkCredential]::new('', $secret).Password
    $env:QUIZ_KEY_PASSWORD=$env:QUIZ_STORE_PASSWORD
    switch ($Action) {
        'Init' {
            & $keytool -genkeypair -keystore $store -storepass:env QUIZ_STORE_PASSWORD -keypass:env QUIZ_KEY_PASSWORD -storetype PKCS12 -alias quizstudio -keyalg RSA -keysize 3072 -validity 10950 -dname 'CN=Quiz Studio Personal'
        }
        'Build' { & node scripts/android.mjs release }
        'Backup' {
            if (!$Destination -or (Test-Path -LiteralPath $Destination) -or [IO.Path]::GetFullPath($Destination).StartsWith((Resolve-Path "$PSScriptRoot\..").Path,[StringComparison]::OrdinalIgnoreCase)) { throw 'Choose a new secure file outside the project' }
            & $keytool -importkeystore -srckeystore $store -srcstorepass:env QUIZ_STORE_PASSWORD -destkeystore $Destination -deststoretype PKCS12
        }
    }
    if ($LASTEXITCODE) { throw 'Signing operation failed' }
} finally {
    foreach ($name in 'QUIZ_STORE_PASSWORD','QUIZ_KEY_PASSWORD','QUIZ_STORE_FILE','QUIZ_KEY_ALIAS') {
        [Environment]::SetEnvironmentVariable($name,$null,'Process')
    }
    $secret.Dispose()
}
