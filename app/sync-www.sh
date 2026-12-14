#!/bin/sh
# 앱에 넣을 웹 파일만 www/로 복사한다(도구·DB 스크립트·문서는 빼고).
cd "$(dirname "$0")" || exit 1
rm -rf www && mkdir -p www
for f in index.html manifest.json icon-192.png icon-512.png apple-touch-icon.png privacy.html sw.js; do [ -f "../$f" ] && cp "../$f" www/; done
cp -R ../css ../js ../assets www/
echo "www: $(du -sh www | cut -f1)"
