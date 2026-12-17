"""GitHub user site. Retain the project path inside the archive."""
import hashlib, io, os, sys, tarfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import gate
ROOT=b'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>LungAtlas</title></head><body><a href="/lungatlas/">LungAtlas</a></body></html>'
def wrap(b):
    out=io.BytesIO()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as src,tarfile.open(fileobj=out,mode='w',format=tarfile.USTAR_FORMAT) as dst:
        entry=tarfile.TarInfo('index.html')
        entry.size=len(ROOT)
        dst.addfile(entry,io.BytesIO(ROOT))
        for item in src:
            gate.require(item.type==tarfile.REGTYPE and not item.linkname)
            gate.validate_name(item.name)
            body=src.extractfile(item).read()
            f=tarfile.TarInfo('lungatlas/'+item.name)
            f.size=len(body)
            dst.addfile(f,io.BytesIO(body))
    return out.getvalue()
def check(b,expected):
    gate.require(hashlib.sha256(b).hexdigest()==expected)
    names=set()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as t:
        for item in t:
            gate.require(item.type==tarfile.REGTYPE and not item.linkname and item.name not in names)
            if item.name=='index.html':
                gate.require(t.extractfile(item).read()==ROOT)
            else:
                gate.require(item.name.startswith('lungatlas/'))
                gate.validate_name(item.name[len('lungatlas/'):])
            names.add(item.name)
    gate.require({'index.html','lungatlas/index.html','lungatlas/nav.html','lungatlas/.nojekyll'}<=names)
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
