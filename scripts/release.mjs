// Prepares a new version: node scripts/release.mjs 0.6.0
// Then write what changed in version.json, under notes, in Hindi and English.
import fs from "node:fs";
const next = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(next || "")) throw Error("Usage: node scripts/release.mjs 0.6.0");
const info = JSON.parse(fs.readFileSync("version.json", "utf8"));
const parts = (v) => v.split(".").map(Number);
const [a, b] = [parts(next), parts(info.version)];
const at = a.findIndex((n, i) => n !== b[i]);
if (at < 0 || a[at] < b[at]) throw Error(next + " is not newer than " + info.version);
for (const file of ["version.js", "sw.js"]) {
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes(`"${info.version}"`)) throw Error("Version not found in " + file);
  fs.writeFileSync(file, text.replace(`"${info.version}"`, `"${next}"`));
}
info.version = next;
info.date = new Date().toISOString().slice(0, 10);
info.notes = { hi: ["यहाँ लिखें कि क्या बदला"], en: ["Write what changed here"] };
fs.writeFileSync("version.json", JSON.stringify(info, null, 2) + "\n");
const props = fs.readFileSync("android/version.properties", "utf8");
const code = Number(props.match(/code=(\d+)/)[1]) + 1;
fs.writeFileSync("android/version.properties", `name=${next.replace(/\.0$/, "")}\ncode=${code}\n`);
console.log(`Ready for ${next}, Android code ${code}. Now edit the notes in version.json.`);
