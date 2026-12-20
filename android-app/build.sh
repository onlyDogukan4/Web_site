#!/usr/bin/env bash
# Kullanım: bash android-app/build.sh  (Android SDK build-tools 34 + platforms android-34 + JDK 17 gerekir)
set -e
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}"; BT="$SDK/build-tools/34.0.0"; JAR="$SDK/platforms/android-34/android.jar"
JDK="/c/Program Files/Microsoft/jdk-17.0.12.7-hotspot/bin"
KS="${KEYSTORE:-$HOME/moderra-release.keystore}"
rm -rf build && mkdir -p build/gen build/classes build/dex
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 34 --java build/gen build/res.zip
"$JDK/javac" -source 8 -target 8 -bootclasspath "$JAR" -d build/classes $(find src build/gen -name '*.java') 2>&1 | grep -v "^warning\|^Note\|^1 warning" || true
"$BT/d8.bat" --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
cp build/base.apk build/app.apk && (cd build/dex && "$JDK/jar" uf ../app.apk classes.dex)
[ -f "$KS" ] || "$JDK/keytool" -genkeypair -keystore "$KS" -alias moderra -keyalg RSA -keysize 2048 -validity 10000 -storepass moderra123 -keypass moderra123 -dname "CN=Moderra" 
"$BT/zipalign.exe" -f 4 build/app.apk build/aligned.apk
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:moderra123 --key-pass pass:moderra123 --out moderra-yonetim.apk build/aligned.apk
echo "APK hazır: android-app/moderra-yonetim.apk"
