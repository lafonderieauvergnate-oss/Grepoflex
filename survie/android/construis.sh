#!/bin/sh
# Fabrique ophioussa.apk. Usage : construis.sh <version> <numéro> <clé.p12> <fichier du mot de passe> <sortie.apk>
# Depuis la 0.32, l'appli s'installe sous fr.grepoflex.ophioussa2 : la clé de fr.grepoflex.ophioussa (0.31 et avant) est perdue.
# Outils (Ubuntu) : apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java
set -e
V=$1 N=$2 CLE=$3 MDP=$4 S=$5; A=$(cd "$(dirname "$0")" && pwd); J=$(dirname "$A"); T=$(mktemp -d); SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
mkdir -p "$T/assets/jeu/polices" "$T/gen" "$T/cls"
cp -r "$J/index.html" "$J/src" "$J/lib" "$J/assets" "$T/assets/jeu/"
python3 -I "$A/polices.py" "$T/assets/jeu"
aapt package -f -m -J "$T/gen" -S "$A/res" -M "$A/AndroidManifest.xml" -I "$SDK"
javac -nowarn --release 8 -cp "$SDK" -d "$T/cls" "$T"/gen/fr/grepoflex/ophioussa/R.java "$A"/src/fr/grepoflex/ophioussa/*.java 2>&1 | grep -v "Picked up\|warning\|Note" || true
(cd "$T" && dalvik-exchange --dex --min-sdk-version=26 --output=classes.dex cls)
aapt package -f -S "$A/res" --rename-manifest-package fr.grepoflex.ophioussa2 -M "$A/AndroidManifest.xml" -A "$T/assets" -I "$SDK" --version-name "$V" --version-code "$N" -0 arsc -F "$T/a.apk"
(cd "$T" && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/a.apk" "$T/b.apk"
apksigner sign --ks "$CLE" --ks-type PKCS12 --ks-pass "file:$MDP" --out "$S" "$T/b.apk"; rm -f "$S.idsig"; rm -rf "$T"
