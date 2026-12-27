"""Run this after changing any file, then commit: python3 tools/build.py
It stamps every file with its own fingerprint, so a device either gets a complete new version or keeps the old one."""
import hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'(src|href)="([\w/.-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}="{m[2]}?v={sha(m[2])[:10]}"', s)
open('index.html', 'w', encoding='utf-8').write(s)
files = ['index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-180.png']
files += sorted(set(re.findall(r'(?:src|href)="([\w/.-]+\.(?:js|css))\?', s))) + sorted('fonts/' + f for f in os.listdir('fonts') if not f.endswith('.txt')) + ['vendor/jspdf.js']
m = {f: sha(f) for f in files}
w = open('sw.js', encoding='utf-8').read()
w = re.sub(r'const FILES=\{.*?\};', lambda _: 'const FILES=' + json.dumps(m, separators=(',', ':')) + ';', w, flags=re.S)
w = re.sub(r"const V='[^']*'", "const V='second-brain-" + hashlib.sha256(json.dumps(m).encode()).hexdigest()[:10] + "'", w)
open('sw.js', 'w', encoding='utf-8').write(w)
print('version', re.search(r"const V='([^']*)'", w)[1], len(files), 'files')
