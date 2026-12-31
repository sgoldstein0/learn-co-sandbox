#!/bin/bash
# macOS 13+, arm64, signed-in graphical desktop.
set -euo pipefail
cd "$(dirname "$0")/.."
test "$(uname -sm)" = 'Darwin arm64'
uname -sm
sw_vers -productVersion
node mac/emit.mjs
work="$(mktemp -d "$PWD/build/smoke.XXXXXXXX")"
cp build/renderer.c mac/witness.swift "$work/"
cd "$work"
for name in GLCheck; do
  contents="$name.app/Contents"
  mkdir -p "$contents/MacOS"
  cat > "$contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleExecutable</key><string>Window</string>
<key>CFBundleIdentifier</key><string>local.test.$name</string>
<key>CFBundleName</key><string>$name</string>
<key>NSHighResolutionCapable</key><false/>
<key>NSPrincipalClass</key><string>NSApplication</string>
</dict></plist>
PLIST
  define=-DNORMAL_TEST
  xcrun clang -std=c11 -arch arm64 -mmacosx-version-min=13.0 -D_DARWIN_C_SOURCE -DGL_SILENCE_DEPRECATION -Wno-parentheses-equality -O1 "$define" renderer.c -o "$contents/MacOS/Window"
  codesign --force --sign - --timestamp=none "$name.app"
  codesign --verify --strict "$name.app"
done
xcrun swiftc -swift-version 5 witness.swift -o witness
./witness
