#!/usr/bin/env bash
# Stops a release signed with a different key: phones would refuse it as an update.
set -euo pipefail
apk=${1:?Give the APK}
expected=6cd3fcc9fa0e409db745703410e6e0de8ea825dc4df5e8423a25651274888e15
tools=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -v -- '-rc' | sort -V | tail -1)
actual=$("$tools/apksigner" verify --min-sdk-version 29 --print-certs "$apk" | sed -n 's/.*SHA-256 digest: //p' | head -1)
[ "$actual" = "$expected" ] || { echo "Wrong signing key: $actual. Use the key that signed 0.4." >&2; exit 1; }
echo "Signed with the release key"
