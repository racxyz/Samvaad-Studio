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
  for (const name of ['app.js','peer.js','media.js','icons.js','sw.js']) {
    new vm.Script(read(name), {filename:name});
  }
});

test('offline cache includes the guide and valid local assets', async () => {
  let assets, install;
  const self = {addEventListener(){}};
  const caches = {open:async () => ({addAll:list => {assets = list;}})};
  vm.runInNewContext(read('sw.js'), {self, caches});
  self.oninstall({waitUntil:promise => {install = promise;}});
  await install;
  assert.ok(assets.includes('guide.html'));
  for (const path of assets) assert.ok(fs.existsSync(path), path);
  for (const [,src] of read('index.html').matchAll(/<script src="([^"]+)"/g)) {
    assert.ok(assets.includes(src), src);
  }
});

test('manifest and Android download match this release', () => {
  const manifest = JSON.parse(read('app.webmanifest'));
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(icon.src));
  const apk = read('download/index.html').match(/href="([^"]+\.apk)"/)[1];
  const bytes = fs.readFileSync('download/' + apk);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),
    read('download/SHA256SUMS').trim().split(/\s+/)[0]);
});
