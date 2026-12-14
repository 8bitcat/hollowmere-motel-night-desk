# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Hollowmere har bara en variant.
#   . ios-linux/variant.sh [hollowmere]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-hollowmere}
case "$VARIANT" in
  hollowmere) APPNAMN=Hollowmere; BUNDLE=io.eightbitcat.hollowmere; APPID=6846996020; NAMN="Hollowmere"; SCHEMA=hollowmere ;;
  *) echo "okänd variant «$VARIANT» (hollowmere)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
