#!/bin/sh
# 배포 전에 실행: index.html의 css/js 주소와 core.js의 AV(스프라이트·레이어 이미지) 버전을 올린다.
# 휴대폰 브라우저가 예전 JS를 캐시에서 쓰고 새 이미지만 받아 화면이 섞이는 것을 막는다.
cd "$(dirname "$0")/.." || exit 1
V=${1:-$(date +%Y%m%d%H%M)}
sed -i -E "s#(href=\"css/[a-z]+\.css)(\?v=[^\"]*)?\"#\1?v=$V\"#g; s#(src=\"js/[a-z/]+\.js)(\?v=[^\"]*)?\"#\1?v=$V\"#g" index.html
sed -i -E "1s#^window\.AV='[^']*';#window.AV='?v=$V';#" js/core.js
echo "version $V"; grep -c "?v=$V" index.html
