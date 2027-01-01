/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('jsdom');
const React = require('react');
const { createRoot } = require('react-dom/client');
global.window = new JSDOM('<main></main>').window;
global.document = window.document;
global.IS_REACT_ACT_ENVIRONMENT = true;

let saved = 5, fail = false;
const bridge = {
  getSnoozeMinutes: async () => saved,
  setSnoozeMinutes: async value => {
    if (fail) throw new Error('Save failed');
    saved = value;
    return saved;
  },
};
const box = ({ children }) => React.createElement('div', null, children);
const mocks = {
  react: React, 'react/jsx-runtime': require('react/jsx-runtime'),
  'react-native': {
    View: box, Text: box, ActivityIndicator: () => null, Platform: { OS: 'android' },
    StyleSheet: { create: value => value },
    Pressable: ({ children, onPress, disabled, accessibilityState }) =>
      React.createElement('button', { disabled, onClick: onPress, 'aria-checked': accessibilityState.checked }, children),
  },
  'expo-router': { useFocusEffect() {} },
  '@expo/vector-icons/Ionicons': { default: () => null },
  '../../../components/profile/ProfileUI': { ProfilePage: box, Section: box, Action: box, MenuRow: box, SettingSwitch: box, ui: {} },
  '../../../services/alarmSounds': { ALARM_SOUNDS: [] },
  '../../../services/nativeAlarm': { nativeAlarm: () => bridge },
  '../../../services/notificationService': { DEFAULT_NOTIFICATION_SETTINGS: {}, getNotificationSettings: async () => ({}) },
};
function load(file) {
  const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, Error, __DEV__: false, require: name => mocks[name] });
  return exports;
}
mocks['../../../components/FormChip'] = load('components/FormChip.tsx');
const Screen = load('app/screens/profile/NotificationSettingsScreen.tsx').default;
async function run() {
  const root = createRoot(document.querySelector('main'));
  const open = key => React.act(async () => root.render(React.createElement(Screen, { key })));
  const buttons = () => [...document.querySelectorAll('button')];
  const chosen = () => buttons().filter(b => b.getAttribute('aria-checked') === 'true').map(b => b.textContent);
  await open(0);
  assert.deepEqual(buttons().map(b => b.textContent), ['5 min', '10 min', '15 min', '20 min']);
  assert.deepEqual(chosen(), ['5 min']);
  for (const value of [10, 15, 20, 5]) {
    await React.act(async () => buttons().find(b => b.textContent === value + ' min').click());
    assert.equal(saved, value);
    await open(value);
    assert.deepEqual(chosen(), [value + ' min']);
  }
  fail = true;
  await React.act(async () => buttons()[1].click());
  assert.deepEqual(chosen(), ['5 min']);
  assert.match(document.body.textContent, /Save failed/);
  saved = 999;
  await open(6);
  assert.deepEqual(chosen(), ['5 min']);
  await React.act(async () => root.unmount());
  console.log('PASS rendered Android snooze choices, single selection, reopen, invalid duration and failed save');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
