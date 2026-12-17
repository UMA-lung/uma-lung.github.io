"""Build a deterministic Pages tar with an explicit root and parent directories."""
import hashlib, io, os, sys, tarfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import gate
ROOT=b'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>LungAtlas</title></head><body><a href="/lungatlas/">LungAtlas</a></body></html>'

def parents(name):
    return {p.as_posix() for p in Path(name).parents}

def wrap(b):
    out=io.BytesIO()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as src,tarfile.open(fileobj=out,mode='w',format=tarfile.GNU_FORMAT) as dst:
        files={'index.html':ROOT}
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
            if name=='index.html':
                gate.require(t.extractfile(item).read()==ROOT)
            else:
                gate.require(name.startswith('lungatlas/'))
                gate.validate_name(name[len('lungatlas/'):])
            names.add(name)
            required.update(parents(name))
    gate.require(dirs==required and not names.intersection(dirs))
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
