// Браузер без микрофона. Проверяем выбор движка, установку и гонку между проверкой языка и выходом.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../js/recognition.js'), 'utf8');
const sandbox = { EG: {} };
vm.runInNewContext(source, { window: sandbox });
let active, starts = 0, installs = 0, stopped = 0;
class Local {
  constructor() { active = this; this.processLocally = false; this.quality = 'command'; }
  static async available(config) {
    assert.equal(config.processLocally, true);
    assert.equal(config.langs.join(), 'en-US');
    return Local.status;
  }
  static async install() { installs++; return true; }
  start() {
    starts++;
    assert.equal(this.processLocally, true);
    assert.equal(this.lang, 'en-US');
    assert.equal(this.quality, 'dictation');
    assert.equal(this.maxAlternatives, 3);
    assert.equal(this.interimResults, true);
  }
  stop() { stopped++; this.onend(); }
  abort() { this.onend?.(); }
}
(async () => {
  await assert.rejects(sandbox.EG.recognition.start(), /Локальное/);
  sandbox.SpeechRecognition = class { start() { starts++; } };
  vm.runInNewContext(source, { window: sandbox });
  await assert.rejects(sandbox.EG.recognition.start(), /Локальное/);
  sandbox.SpeechRecognition = Local;
  vm.runInNewContext(source, { window: sandbox });
  const voice = sandbox.EG.recognition;
  Local.status = 'downloadable';
  await assert.rejects(voice.start(), e => !!e.install);
  assert.equal(installs, 0);
  assert.equal(starts, 0);
  await voice.install();
  assert.equal(installs, 1);
  Local.status = 'available';
  const canceled = voice.start();
  voice.cancel();
  await canceled;
  assert.equal(starts, 0);
  let live;
  const result = voice.start(text => { live = text; });
  await new Promise(resolve => setImmediate(resolve));
  const emit = (isFinal, ...texts) => active.onresult({ resultIndex: 0,
    results: [Object.assign(texts.map(transcript => ({ transcript })), { isFinal })] });
  emit(false, 'Can I');
  assert.equal(live, 'Can I');
  emit(true, 'Coffee ', 'Coffee', 'Toffee', ' Copy', 'Tea');
  assert.deepEqual([...(await result)], ['Coffee', 'Toffee', 'Copy']);
  const partial = voice.start(() => {});
  await new Promise(resolve => setImmediate(resolve));
  emit(false, 'A medium latte');
  emit(false, ' ');
  active.onend();
  assert.equal((await partial).join(), 'A medium latte');
  const denied = voice.start();
  await new Promise(resolve => setImmediate(resolve));
  active.onerror({ error: 'not-allowed' });
  await assert.rejects(denied, /микрофону/);
  const silence = voice.start();
  await new Promise(resolve => setImmediate(resolve));
  voice.stop();
  assert.equal(stopped, 1);
  assert.equal((await silence).length, 0);
  console.log('Локальное распознавание в браузере — OK');
})().catch(err => { console.error(err); process.exitCode = 1; });
