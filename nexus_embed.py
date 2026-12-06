"""Synchronise the standalone HTML, JS extension, research snapshot and cache generation."""
from pathlib import Path
import json,re,hashlib
root=Path(__file__).resolve().parent
start='// BEGIN NEXUS DEVELOPMENT EXTENSION'
end='// END NEXUS DEVELOPMENT EXTENSION'
data=json.loads((root/'NEXUS_27_RESEARCH.json').read_text())
h=(root/'index.html').read_text()
def replace_once(pattern,body):
 global h
 h,n=re.subn(pattern,lambda _:body,h,flags=re.S)
 if n!=1:raise ValueError('Expected exactly one '+pattern[:50])
replace_once(r'<script type="application/json" id="research">.*?</script>','<script type="application/json" id="research">'+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>')
replace_once(re.escape(start)+'.*?'+re.escape(end),start+'\n'+(root/'development.js').read_text()+'\n'+end)
(root/'index.html').write_text(h)
p=root/'sw.js';worker=re.sub(r"prefix\+'(?:BUILD_HASH|[a-f0-9]{16})'","prefix+'BUILD_HASH'",p.read_text())
assets=['manifest.webmanifest','icon-192.png','icon-512.png','assets/favicon.svg','assets/apple-touch-icon.png']
digest=hashlib.sha256((h+worker).encode()+b''.join((root/a).read_bytes() for a in assets)).hexdigest()[:16]
p.write_text(worker.replace('BUILD_HASH',digest))
