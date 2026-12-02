"""index.html의 css/·js/ 주소에 내용 해시를 ?v=로 붙인다.

파일 내용이 바뀌면 주소가 바뀌어서, 폰에 캐시된 옛 파일 대신 새 파일을 받는다.
  python tools/stamp.py          # index.html 갱신
  python tools/stamp.py --check  # 갱신이 필요하면 종료 코드 1 (pre-commit 훅에서 사용)
"""
import hashlib, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'index.html')
PAT = re.compile(r'((?:href|src)=")((?:css|js)/[\w/.-]+\.(?:css|js))(?:\?v=[0-9a-f]*)?(")')


def digest(rel):
    with open(os.path.join(ROOT, rel), 'rb') as f:
        # 줄바꿈 차이(CRLF/LF)로 해시가 달라지지 않게 맞춘다
        return hashlib.sha1(f.read().replace(b'\r\n', b'\n')).hexdigest()[:8]


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')  # 윈도우 콘솔에서 한글이 깨지지 않게
    except Exception:
        pass
    with open(INDEX, encoding='utf-8', newline='') as f:
        src = f.read()
    out = PAT.sub(lambda m: m.group(1) + m.group(2) + '?v=' + digest(m.group(2)) + m.group(3), src)
    n = len(PAT.findall(src))
    if '--check' in sys.argv:
        if out != src:
            print('index.html의 ?v= 해시가 오래됐습니다. python tools/stamp.py 를 실행하고 다시 커밋하세요.')
            sys.exit(1)
        return
    if out != src:
        with open(INDEX, 'w', encoding='utf-8', newline='') as f:
            f.write(out)
        print('updated %d links' % n)
    else:
        print('up to date (%d links)' % n)


if __name__ == '__main__':
    main()
