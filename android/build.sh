#!/bin/bash
# ساخت APK. نیاز دارد: BT (پوشه‌ی build-tools)، SDK (فایل android.jar)، KEYSTORE و KEYSTORE_PASS. کلید هرگز نباید وارد مخزن شود.
set -e
cd "$(dirname "$0")"; B=${OUT:-build}; rm -rf "$B"; mkdir -p "$B/c" "$B/d"
"$BT/aapt2" compile --dir res -o "$B/res.zip"
"$BT/aapt2" link -I "$SDK" --manifest AndroidManifest.xml -o "$B/u.apk" "$B/res.zip"
javac -source 8 -target 8 -nowarn -Xlint:-options -encoding UTF-8 -cp "$SDK" -d "$B/c" src/ir/hesab/khane/*.java
"$BT/d8" --release --min-api 24 --lib "$SDK" --output "$B/d" $(find "$B/c" -name '*.class')
(cd "$B/d" && zip -q ../u.apk classes.dex)
"$BT/zipalign" -f -p 4 "$B/u.apk" "$B/a.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --out "$B/hesab-khane.apk" "$B/a.apk"
"$BT/apksigner" verify --verbose "$B/hesab-khane.apk" | head -4
