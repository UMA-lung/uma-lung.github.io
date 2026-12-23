"""Only an exact, independently approved archive may reach Pages."""
import hashlib,os,re,stat,sys,tarfile,io
from pathlib import Path

def require(ok):
    if not ok: raise ValueError('blocked')

def validate_name(name):
    require(name in ('.nojekyll','sitemap.xml') or re.fullmatch(r'(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:html|css|js|png|svg)',name))
    require(len(name.encode())<=99)

def validate_sitemap(data, listing):
    """Accept only the generator's exact URL-only XML format."""
    require(0 < len(data) <= 1024 * 1024)
    prefix = (b"<?xml version='1.0' encoding='UTF-8'?>\n"
              b'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    suffix = b'</urlset>\n'
    require(data.startswith(prefix) and data.endswith(suffix))
    rows = data[len(prefix):-len(suffix)].splitlines(keepends=True)
    require(0 < len(rows) <= 150000 and len(rows) % 3 == 0)
    base = 'https://uma-lung.github.io/lungatlas/'
    previous = None
    for i in range(0, len(rows), 3):
        start, loc, end = rows[i:i+3]
        require(start == b'  <url>\n' and end == b'  </url>\n')
        match = re.fullmatch(r'    <loc>' + re.escape(base)
                             + r'((?:mechanisms/)?(?:[A-Za-z0-9_-]+\.html)?)</loc>\n',
                             loc.decode('ascii'))
        require(match)
        path = match.group(1)
        require(path == '' if previous is None else previous < path)
        previous = path
        require(path.split('/')[-1] not in ('home.html','nav.html','index.html'))
        key = path + 'index.html' if not path or path.endswith('/') else path
        require(key in listing)
        head = re.split(r'</head>|<body\b', listing[key].read_text(encoding='utf8'),
                        maxsplit=1, flags=re.I)
        require(len(head) == 2)
        require(not re.search(r'<meta\b[^>]*\b(noindex|none|refresh)\b', head[0], re.I))
        for tag in re.findall(r'<link\b[^>]*canonical[^>]*>', head[0], re.I):
            require(re.search(r"""\shref\s*=\s*["']""" + re.escape(base+path)
                              + r"""["']""", tag))

def package(root):
    require(root.absolute()==root.resolve() and root.is_dir())
    listing={}
    def fail(e): raise e
    for parent,dirs,files in os.walk(root,onerror=fail):
        for n in dirs:
            p=Path(parent)/n
            require(not p.is_symlink() and re.fullmatch('[A-Za-z0-9_-]+',n))
        for n in files:
            p=Path(parent)/n
            key=p.relative_to(root).as_posix()
            validate_name(key)
            st=p.lstat()
            require(stat.S_ISREG(st.st_mode) and st.st_nlink==1 and st.st_size<67108864)
            listing[key]=p
    require({'index.html','nav.html','.nojekyll'}<=listing.keys())
    require(len(set(k.lower() for k in listing))==len(listing))
    out=io.BytesIO()
    with tarfile.open(fileobj=out,mode='w',format=tarfile.USTAR_FORMAT) as tar:
        for k,p in sorted(listing.items()):
            b=p.read_bytes()
            if k=='sitemap.xml':validate_sitemap(b,listing)
            require(not b if k=='.nojekyll' else bool(b))
            if k.endswith('.png'):require(b.startswith(b'\x89PNG\r\n\x1a\n'))
            else:
                text=b.decode('utf8')
                require(not re.search(r'\x00|\x2fUsers\x2f|file:\x2f{3}|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{30}',text,re.I))
            t=tarfile.TarInfo(k)
            t.size=len(b)
            t.mode=0o644
            t.mtime=0
            tar.addfile(t,io.BytesIO(b))
    return out.getvalue()

def verify(b,expected):
    require(re.fullmatch('[0-9a-f]{64}',expected) and hashlib.sha256(b).hexdigest()==expected)
    seen=set()
    with tarfile.open(fileobj=io.BytesIO(b),mode='r:') as tar:
        for t in tar:
            validate_name(t.name)
            require(t.type==tarfile.REGTYPE and t.name not in seen and not t.linkname)
            seen.add(t.name)
    require({'index.html','nav.html','.nojekyll'}<=seen)

def main(mode,target):
    expected=os.environ['APPROVED_SHA256']
    if mode=='build':
        b=package(Path('site'))
        verify(b,expected)
        with target.open('xb') as f:f.write(b)
    elif mode=='verify':
        require(not target.is_symlink() and target.is_file())
        verify(target.read_bytes(),expected)
    else:raise ValueError()
if __name__=='__main__':
    try:main(sys.argv[1],Path(sys.argv[2]))
    except Exception:
        print('BLOCKED: release validation failed')
        sys.exit(1)
    print('ARCHIVE VERIFIED')
