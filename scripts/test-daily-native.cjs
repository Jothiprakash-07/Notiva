/* global __dirname */
// Run after Expo Android prebuild and assembleDebug/compileDebugKotlin.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const gradle = process.env.GRADLE_USER_HOME || path.join(process.env.USERPROFILE || os.homedir(), '.gradle');
function jar(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isFile() && entry.name.endsWith('.jar')) return full;
    if (entry.isDirectory()) { const found = jar(full); if (found) return found; }
  }
}
const properties = path.join(root, 'android/local.properties');
const local = fs.existsSync(properties) ? fs.readFileSync(properties, 'utf8') : '';
const configured = local.match(/^\s*sdk\.dir\s*=\s*(.+)$/m)?.[1].trim().replace(/\\([\\: ])/g, '$1');
const sdk = [configured, process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT,
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
  path.join(os.homedir(), 'Library', 'Android', 'sdk'), path.join(os.homedir(), 'Android', 'Sdk')]
  .find(dir => dir && fs.existsSync(path.join(dir, 'platforms/android-36/android.jar')));
if (!sdk) throw new Error('Install Android SDK Platform 36 and set ANDROID_HOME or sdk.dir in android/local.properties.');
const cache = path.join(gradle, 'caches/modules-2/files-2.1');
const classpath = [process.env.NOTIVA_KOTLIN_CLASSES || path.join(root, 'android/app/build/tmp/kotlin-classes/debug'),
  jar(path.join(cache, 'org.json/json')), jar(path.join(cache, 'org.jetbrains.kotlin/kotlin-stdlib/2.1.20')),
  path.join(sdk, 'platforms/android-36/android.jar')].join(path.delimiter);
const result = spawnSync('java', ['--class-path', classpath, path.join(__dirname, process.argv[2] || 'DailyAlarmRegression.java')], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
