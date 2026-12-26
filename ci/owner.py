"""Build a deterministic Pages tar with an explicit root and parent directories."""
import hashlib, io, os, sys, tarfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import gate
ROOT='''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LungAtlas</title>
<link rel="canonical" href="https://uma-lung.github.io/">
<link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg">
<meta property="og:site_name" content="LungAtlas">
<meta name="description" content="肺癌治療を学ぶ、若手医師のノート。胸部の3D解剖、手術、薬物療法を図解で学べます。">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebSite","name":"LungAtlas","url":"https://uma-lung.github.io/"}
</script>
<style>
body{margin:0;background:#f7f3e9;color:#183e30;font:1rem/1.8 system-ui}
main{max-width:42rem;margin:12vh auto;padding:0 6vw}
h1{font:600 clamp(3rem,10vw,6rem)/1 Georgia,serif;letter-spacing:-.06em;margin:0}
img{width:1em;vertical-align:middle;margin-right:.16em}
p{border-top:3px double;padding-top:1.3rem}
a{color:inherit;text-underline-offset:.3em}
nav{display:flex;gap:1rem;flex-wrap:wrap}
</style>
</head>
<body><main>
<h1><img src="/favicon.svg" alt="">LungAtlas</h1>
<p>肺癌治療を学ぶ、若手医師のノート。<br>AIの力を借りて、肺癌治療を図解でわかりやすく。</p>
<h2><a href="/lungatlas/">教材の目次へ →</a></h2>
<nav><a href="/lungatlas/thoracic-atlas.html">胸部3D解剖</a><a href="/lungatlas/lung-surgery.html">肺癌外科手術</a><a href="/lungatlas/pharmacotherapy.html">薬物療法</a></nav>
</main></body></html>'''.encode('utf8')
ICON=b'''<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><g transform="scale(1.1428571428571428) translate(-16 0)"><g stroke-linecap="round" stroke-linejoin="round"><g fill="none" stroke="#78cbb4" stroke-width="12"><path d="M100 32V77L77 94M100 77L123 94"/></g>
 <path d="M96 33v26" stroke="#b3eed9" stroke-width="3"/>
 <path d="M80 44C58 41 24 89 25 121Q26 151 63 139L79 133Q94 128 92 105L91 60Q91 46 80 44" fill="#fa9e9b"/>
 <path d="M80 44C58 41 24 89 25 121Q26 151 63 139L79 133Q94 128 92 105L91 60Q91 46 80 44" transform="translate(200 0) scale(-1 1)" fill="#87cfea"/>
 <path d="M54 73Q63 59 72 56M128 56Q136 59 141 66" stroke="white" stroke-opacity=".52" stroke-width="6" fill="none"/>
 <g fill="#ed7580"><ellipse cx="53" cy="107" rx="10" ry="5"/><ellipse cx="147" cy="107" rx="10" ry="5"/></g><g fill="#153d3a"><ellipse cx="69" cy="92" rx="6" ry="8"/><ellipse cx="131" cy="92" rx="6" ry="8"/></g><path d="M88 103 Q100 118 112 103" stroke="#153d3a" stroke-width="6" fill="none"/></g></g></svg>'''

def parents(name):
    return {p.as_posix() for p in Path(name).parents}

def wrap(b):
    out=io.BytesIO()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as src,tarfile.open(fileobj=out,mode='w',format=tarfile.GNU_FORMAT) as dst:
        files={'index.html':ROOT,'favicon.svg':ICON}
        dirs={'.'}
        for item in src:
            gate.require(item.type==tarfile.REGTYPE and not item.linkname)
            gate.validate_name(item.name)
            name='lungatlas/'+item.name
            gate.require(name not in files)
            files[name]=src.extractfile(item).read()
            dirs.update(parents(name))
        for name in sorted(dirs):
            d=tarfile.TarInfo('./' if name=='.' else './'+name+'/')
            d.type=tarfile.DIRTYPE
            d.mode=0o755
            dst.addfile(d)
        for name,body in files.items():
            f=tarfile.TarInfo('./'+name)
            f.size=len(body)
            dst.addfile(f,io.BytesIO(body))
    return out.getvalue()

def check(b,expected):
    gate.require(hashlib.sha256(b).hexdigest()==expected)
    names,dirs,required=set(),set(),set()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as t:
        for item in t:
            gate.require(not item.linkname)
            if item.isdir():
                gate.require(item.name=='.' or item.name.startswith('./lungatlas'))
                name=item.name[2:] if item.name!='.' else '.'
                gate.require(name not in dirs and not item.size)
                dirs.add(name)
                continue
            gate.require(item.type==tarfile.REGTYPE and item.name.startswith('./'))
            name=item.name[2:]
            gate.require(name not in names)
            if name=='favicon.svg':
                gate.require(t.extractfile(item).read()==ICON)
            elif name=='index.html':
                gate.require(t.extractfile(item).read()==ROOT)
            else:
                gate.require(name.startswith('lungatlas/'))
                gate.validate_name(name[len('lungatlas/'):])
            names.add(name)
            required.update(parents(name))
    gate.require(dirs==required and not names.intersection(dirs))
    gate.require({'favicon.svg','index.html','lungatlas/index.html','lungatlas/nav.html','lungatlas/.nojekyll'}<=names)
if __name__=='__main__':
    try:
        mode,out=sys.argv[1:]
        path=Path(out)
        expected=os.environ['APPROVED_SHA256']
        if mode=='build':
            b=wrap(gate.package(Path('site')))
            check(b,expected)
            with path.open('xb') as f:f.write(b)
        elif mode=='verify':
            gate.require(path.is_file() and not path.is_symlink())
            check(path.read_bytes(),expected)
        else:raise ValueError()
    except Exception:
        print('BLOCKED')
        sys.exit(1)
    print('ARCHIVE VERIFIED')
