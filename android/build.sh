#!/usr/bin/env bash
# Builds the Android app with the SDK command line tools. Usage: android/build.sh OUTPUT.apk
# Signs when KEYSTORE, KEYSTORE_PASSWORD, KEY_ALIAS and KEY_PASSWORD are set. Otherwise the APK is unsigned.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:?Give the output file}
sdk=${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK}
tools=$(ls -d "$sdk"/build-tools/* | grep -v -- '-rc' | sort -V | tail -1)
platform="$sdk/platforms/android-35/android.jar"
[ -f "$platform" ] || { echo "Install platforms;android-35 first" >&2; exit 1; }
. android/version.properties
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

mkdir -p "$work/assets" "$work/classes" "$work/dex"
cp index.html guide.html style.css version.js peer.js icons.js words.js media.js app.js updates.js \
  icon.png icon-192.png icon-maskable.png app.webmanifest NOTICE.txt "$work/assets"
"$tools/aapt2" compile --dir android/res -o "$work/res.zip"
"$tools/aapt2" link -o "$work/base.apk" -I "$platform" --manifest android/AndroidManifest.xml \
  -A "$work/assets" --version-code "$code" --version-name "$name" "$work/res.zip"
javac -Xlint:-options -source 11 -target 11 -classpath "$platform" -d "$work/classes" $(find android/src -name '*.java')
"$tools/d8" --release --min-api 29 --lib "$platform" --output "$work/dex" $(find "$work/classes" -name '*.class')
(cd "$work/dex" && zip -q "$work/base.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
if [ -n "${KEYSTORE:-}" ]; then
  "$tools/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KEY_ALIAS" \
    --ks-pass env:KEYSTORE_PASSWORD --key-pass env:KEY_PASSWORD --out "$work/signed.apk" "$work/aligned.apk"
  mv "$work/signed.apk" "$out"
else
  mv "$work/aligned.apk" "$out"
fi
echo "Built $out, version $name ($code)"
