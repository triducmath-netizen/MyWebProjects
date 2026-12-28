# sua.py <file> <<< các cặp thay thế: JSON [[cũ, mới], ...]
import sys,json
p=sys.argv[1];s=open(p,encoding='utf8').read()
for a,b in json.loads(sys.stdin.buffer.read().decode('utf8')):
    n=s.count(a)
    if n!=1: print('!! %d lần:'%n,a[:70]); continue
    s=s.replace(a,b)
open(p,'w',encoding='utf8',newline='\n').write(s)
