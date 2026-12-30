import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import process from 'node:process'
import assert from 'node:assert/strict'

const release = process.argv[2] === 'release'
const windows = process.platform === 'win32'
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT
const signer = join(sdk || '', 'build-tools', '36.0.0', windows ? 'apksigner.bat' : 'apksigner')
if (release) {
  assert(
    ['QUIZ_STORE_FILE', 'QUIZ_STORE_PASSWORD', 'QUIZ_KEY_ALIAS', 'QUIZ_KEY_PASSWORD'].every(
      (k) => process.env[k],
    ),
    'Missing Android signing configuration',
  )
  assert(sdk && existsSync(signer), 'Set ANDROID_HOME and install build-tools 36.0.0')
  assert(readFileSync('android/app/build.gradle', 'utf8').includes('versionName "' + version + '"'))
}
function run(tool, args, cwd) {
  const options = { cwd, stdio: 'inherit', windowsHide: true }
  if (windows) {
    assert(!/["%\r\n]/.test(tool))
    execFileSync(
      process.env.ComSpec,
      ['/d', '/s', '/c', '""' + tool + '" ' + args.join(' ') + '"'],
      { ...options, windowsVerbatimArguments: true },
    )
  } else execFileSync(tool, args, options)
}
run(
  windows ? 'gradlew.bat' : './gradlew',
  ['--no-daemon', release ? ':app:assembleRelease' : ':app:assembleDebug'],
  'android',
)
if (release) {
  const apk = 'android/app/build/outputs/apk/release/app-release.apk'
  run(resolve(signer), ['verify', '--print-certs', apk], '.')
  const out = join('release', version)
  mkdirSync(out, { recursive: true })
  const name = 'QuizStudio-Android-' + version + '.apk'
  copyFileSync(apk, join(out, name))
  writeFileSync(
    join(out, name + '.sha256'),
    createHash('sha256').update(readFileSync(apk)).digest('hex') + '  ' + name + '\n',
  )
}
