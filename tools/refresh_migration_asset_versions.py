# Refresh existing versioned local JS/CSS references after editing the catalogue consumers.
import hashlib, pathlib, re, subprocess
root=pathlib.Path.cwd().resolve()
paths=[root/p for p in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if p.endswith(('.html','.js','.mjs'))]
pat=re.compile(r'(?P<url>(?:\./|\.\./|assets/|workbench/|js/|css/)[^\s"\x27<>?]+\.(?:m?js|css))\?v=[0-9a-f]{12}')
def refresh(p):
    old=p.read_text(encoding='utf-8')
    def repl(m):
        url=m.group('url')
        target=(p.parent/url).resolve()
        if not target.is_file() or root not in target.parents:
            return m.group(0)
        return url+'?v='+hashlib.sha256(target.read_bytes()).hexdigest()[:12]
    new=pat.sub(repl,old)
    if new!=old:
        p.write_text(new,encoding='utf-8')
        return True
    return False
for i in range(20):
    if not any([refresh(p) for p in paths]):
        break
else:
    raise SystemExit('Versioned imports did not converge')
