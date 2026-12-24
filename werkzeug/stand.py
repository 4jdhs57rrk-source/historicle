#!/usr/bin/env python3
"""Vor jedem Hochladen ausführen: stempelt den Stand der Daten in app.js und schreibt sw.js (Offline-Speicher) neu."""
import glob, hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
data = sorted(glob.glob('img/*.webp')) + ['data.json', 'cred.json']
H = hashlib.sha1(b''.join(open(x, 'rb').read() for x in data)).hexdigest()[:8]
app, n = re.subn(r"'\?v=\w+'", f"'?v={H}'", open('app.js').read()); assert n == 1
open('app.js', 'w').write(app)
code = ['style.css', 'spiral.js', 'line.js', 'fx.js', 'app.js']
W = hashlib.sha1((H + ''.join(open(x).read() for x in code + ['index.html'])).encode()).hexdigest()[:8]
files = ['./'] + code + ['manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'lib/nunito-latin.woff2', 'lib/nunito-latin-ext.woff2'] + [f'{x}?v={H}' for x in data]
sw = re.sub(r"const V = .*", lambda _: f"const V = 'historicle-{W}', FILES = {json.dumps(files)};", open('sw.js').read(), count=1)
open('sw.js', 'w').write(sw); print('Stand', W)
