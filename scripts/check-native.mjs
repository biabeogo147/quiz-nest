import assert from 'node:assert/strict'
import console from 'node:console'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
const iosProject = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8')
const plist = readFileSync('ios/App/App/Info.plist', 'utf8')
assert(
  iosProject.includes('GoogleSignIn in Frameworks') &&
    iosProject.includes('DriveAuthorization.swift in Sources'),
)
assert.equal(iosProject.match(/baseConfigurationReference = .*Quiz\.xcconfig/g)?.length, 2)
assert(plist.includes('$(QUIZ_IOS_CLIENT_PREFIX).apps.googleusercontent.com'))
assert(plist.includes('com.googleusercontent.apps.$(QUIZ_IOS_CLIENT_PREFIX)'))
assert(!plist.includes('UIBackgroundModes') && !plist.includes('NSAllowsArbitraryLoads'))
const source = 'dist-native'
const files = readdirSync(source, { recursive: true }).filter((f) =>
  statSync(join(source, f)).isFile(),
)
const html = readFileSync(join(source, 'index.html'), 'utf8')
assert(files.includes('bird.svg') && files.some((f) => f.endsWith('.woff2')))
assert(html.includes("script-src 'self';"))
assert(!/\b(?:src|href)=["'](?:https?:)?\/\//i.test(html))
for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g))
  assert(statSync(join(source, url)).isFile())
for (const root of ['android/app/src/main/assets', 'ios/App/App']) {
  const config = JSON.parse(readFileSync(join(root, 'capacitor.config.json'), 'utf8'))
  assert.equal(config.appId, 'app.quizstudio.personal')
  assert.equal(config.webDir, source)
  assert.deepEqual(config.server, {
    hostname: 'localhost',
    androidScheme: 'https',
    iosScheme: 'capacitor',
  })
  const dest = join(root, 'public')
  assert(
    !readdirSync(dest).some((name) =>
      /^(sw\.js|update-guard\.js|workbox-|manifest\.webmanifest)/.test(name),
    ),
  )
  for (const path of files)
    assert(readFileSync(join(source, path)).equals(readFileSync(join(dest, path))), path)
  console.log(root, files.length, 'bundled files verified')
}
