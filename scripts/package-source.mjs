import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  renameSync,
} from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import console from 'node:console'

// Share a clean snapshot even when the working directory has no Git metadata.
assert.equal(process.platform, 'win32')
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const roots = [
  '.env.example',
  '.gitignore',
  '.prettierignore',
  '.prettierrc',
  'AGENTS.md',
  'README.md',
  'CHANGELOG.md',
  'capacitor.config.ts',
  'components.json',
  'eslint.config.js',
  'index.html',
  'package.json',
  'playwright.config.ts',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.json',
  'vite.config.ts',
  'src',
  'docs',
  'scripts',
  'fixtures',
  'public',
  'tests',
  'windows',
  'android/.gitignore',
  'android/gradle/wrapper',
  'android/gradlew',
  'android/gradlew.bat',
  'android/build.gradle',
  'android/settings.gradle',
  'android/variables.gradle',
  'android/capacitor.settings.gradle',
  'android/gradle.properties',
  'android/app/.gitignore',
  'android/app/build.gradle',
  'android/app/capacitor.build.gradle',
  'android/app/proguard-rules.pro',
  'android/app/src',
  'ios/.gitignore',
  'ios/App/Quiz.xcconfig',
  'ios/App/Google.example.xcconfig',
  'ios/App/App.xcodeproj/project.pbxproj',
  'ios/App/CapApp-SPM/Package.swift',
  'ios/App/CapApp-SPM/Sources',
  'ios/App/App',
]
const files = []
function visit(path) {
  if (
    /^(android\/app\/src\/main\/(assets|res\/xml\/config.xml)|ios\/App\/App\/(public|config.xml|capacitor.config.json))($|\/)/.test(
      path,
    )
  )
    return
  const stat = lstatSync(path)
  assert(!stat.isSymbolicLink() && /^[\w./@ -]+$/.test(path), 'Unexpected path')
  if (stat.isDirectory()) {
    for (const name of readdirSync(path).sort()) visit(path + '/' + name)
    return
  }
  assert(
    stat.isFile() &&
      !/(?:client_secret|google\.json|\.local\.|\.env(?!\.example)|\.quizbackup|\.p12|\.pem|\.pfx|\.p8|\.keystore|\.dpapi|\.jks|\.mobileprovision|\.sqlite|\.apk|\.ipa|\.zip|\.log|\.db$)/i.test(
        path,
      ),
    'Private or generated file',
  )
  const contents = readFileSync(path, 'utf8')
  assert(
    !/GOCSPX-[\w-]{10}|ya29\.[\w-]{10}|AIza[\w-]{25}|\d{8,}-[\w-]+\.apps\.googleusercontent\.com|-----BEGIN [A-Z ]*PRIVATE KEY|"(?:refresh_token|client_secret|access_token)"\s*:\s*"[^"]+"|\b(?:storePassword|keyPassword|password)\s*=\s*\S+/i.test(
      contents,
    ),
    'Review potential credential in ' + path,
  )
  files.push(path)
}
roots.forEach(visit)
const out = join('release', version)
mkdirSync(out, { recursive: true })
mkdirSync('.cache', { recursive: true })
const tmp = mkdtempSync('.cache/source-')
const list = join(tmp, 'files.txt')
writeFileSync(list, files.join('\n') + '\n')
const name = 'QuizStudio-Source-' + version + '.zip'
const archive = join(tmp, name)
execFileSync(join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-acf', archive, '-T', list])
const hash = createHash('sha256').update(readFileSync(archive)).digest('hex')
renameSync(archive, join(out, name))
writeFileSync(join(out, name + '.sha256'), hash + '  ' + name + '\n')
console.log(files.length, 'source files', hash)
