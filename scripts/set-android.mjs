// Records a signed APK in version.json, SHA256SUMS and the download page.
// Usage: node scripts/set-android.mjs download/Samvaad-Studio-0.5.apk
import fs from "node:fs";
import crypto from "node:crypto";
const file = process.argv[2];
const name = file.match(/^download\/(Samvaad-Studio-([\d.]+)\.apk)$/);
if (!name) throw Error("Expected download/Samvaad-Studio-VERSION.apk");
const props = fs.readFileSync("android/version.properties", "utf8");
if (props.match(/name=(.+)/)[1] !== name[2]) throw Error("The file name and android/version.properties differ");
const bytes = fs.readFileSync(file);
const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
const info = JSON.parse(fs.readFileSync("version.json", "utf8"));
info.android = { version: name[2], code: Number(props.match(/code=(\d+)/)[1]), url: file, sha256, size: bytes.length };
fs.writeFileSync("version.json", JSON.stringify(info, null, 2) + "\n");
fs.writeFileSync("download/SHA256SUMS", `${sha256}  ${name[1]}\n`);
for (const page of ["download/index.html", "README.md"]) {
  const text = fs.readFileSync(page, "utf8");
  fs.writeFileSync(page, text.replace(/Samvaad-Studio-[\d.]+\.apk/g, name[1]).replace(/\d+(\.\d+)? beta APK/g, name[2] + " beta APK"));
}
console.log("Android download is now", name[1]);
