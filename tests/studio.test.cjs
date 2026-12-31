const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const read = name => fs.readFileSync(name, 'utf8');
const locales = vm.runInNewContext(read('words.js') + '\n;locales');

for (const [code, labels] of Object.entries(locales)) {
  test(code + ' has all menu and consent labels', () => {
    const fields = labels.split('|');
    assert.equal(fields.length, 12);
    assert.ok(fields.every(label => label.trim()));
  });
}

test('runtime scripts parse', () => {
  for (const name of ['app.js','peer.js','media.js','icons.js','version.js','updates.js','sw.js','bridge/sw.js']) {
    new vm.Script(read(name), {filename:name});
  }
});

test('every page file is cached, bundled for Android and present', () => {
  const assets = [...read('sw.js').match(/const assets = \[([^\]]+)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
  const build = read('android/build.sh');
  for (const path of assets) {
    assert.ok(fs.existsSync(path), path);
    if (path !== './') assert.ok(build.includes(path), path + ' missing from android/build.sh');
  }
  for (const [,src] of read('index.html').matchAll(/<(?:script|link)[^>]* (?:src|href)="([^"]+)"/g)) {
    assert.ok(assets.includes(src), src);
  }
});

test('all files name the same version', () => {
  const info = JSON.parse(read('version.json'));
  assert.equal(vm.runInNewContext(read('version.js') + ';APP.version'), info.version);
  assert.equal(read('sw.js').match(/const version = "([^"]+)"/)[1], info.version);
  assert.equal(read('android/version.properties').match(/name=(.+)/)[1], info.version.replace(/\.0$/, ''));
  for (const language of ['hi','en']) assert.ok(info.notes[language].length, language);
  assert.ok(!JSON.stringify(info.notes).includes('Write what changed here'));
});

// A small stand-in for the browser cache store, shared by all sites on one origin.
function worker(existing) {
  const scope = 'https://x.test/Samvaad-Studio/', handlers = {}, stores = new Map();
  const url = r => new URL(r.url || r, scope).href;
  const store = entries => {
    const map = new Map(entries.map(u => [u, {url:u}]));
    return {
      keys: async () => [...map.values()], delete: async r => map.delete(url(r)),
      addAll: async list => { for (const r of list) map.set(url(r), {url:url(r)}); },
      match: async r => map.get(url(r)),
    };
  };
  for (const [name, entries] of Object.entries(existing)) stores.set(name, store(entries));
  const caches = {
    keys: async () => [...stores.keys()], delete: async n => stores.delete(n),
    open: async n => { if (!stores.has(n)) stores.set(n, store([])); return stores.get(n); },
  };
  const calls = {skip:0};
  const self = {registration:{scope}, clients:{claim:async () => {}}, skipWaiting:async () => { calls.skip++; },
    addEventListener:(type, fn) => { handlers[type] = fn; }};
  class Request { constructor(path, options) { this.url = url(path); this.cache = options.cache; } }
  vm.runInNewContext(read('sw.js'), {self, caches, Request, URL});
  const fire = async (type, event = {}) => { let p; handlers[type]({...event, waitUntil: x => { p = x; }}); await p; };
  return {fire, calls, stores};
}

test('an update waits for the user, but moves 0.4 over by itself', async () => {
  const old = worker({'samvaad-v6':['https://x.test/Samvaad-Studio/app.js']});
  await old.fire('install');
  assert.equal(old.calls.skip, 1);
  const recent = worker({'samvaad-app-0.4.9':['https://x.test/Samvaad-Studio/app.js']});
  await recent.fire('install');
  assert.equal(recent.calls.skip, 0);
  await recent.fire('message', {data:'update'});
  assert.equal(recent.calls.skip, 1);
});

test('cleaning old caches leaves other sites on the origin alone', async () => {
  const w = worker({
    'samvaad-v6':['https://x.test/Samvaad-Studio/app.js','https://x.test/Rajan-Chaudhary/app.js'],
    'samvaad-app-0.4.9':['https://x.test/Samvaad-Studio/app.js'], 'another-site':['https://x.test/other/a.js'],
  });
  await w.fire('install'); await w.fire('activate');
  assert.deepEqual([...w.stores.keys()].sort(), ['another-site','samvaad-app-' + JSON.parse(read('version.json')).version,'samvaad-v6'].sort());
  assert.deepEqual((await w.stores.get('samvaad-v6').keys()).map(r => r.url), ['https://x.test/Rajan-Chaudhary/app.js']);
});

test('manifest and Android download match this release', () => {
  const manifest = JSON.parse(read('app.webmanifest'));
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(icon.src));
  const apk = read('download/index.html').match(/href="([^"]+\.apk)"/)[1];
  const bytes = fs.readFileSync('download/' + apk);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),
    read('download/SHA256SUMS').trim().split(/\s+/)[0]);
  const {android} = JSON.parse(read('version.json'));
  assert.equal(android.url, 'download/' + apk);
  assert.equal(android.size, bytes.length);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), android.sha256);
});
