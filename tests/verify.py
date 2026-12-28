"""Check the release package contains the app, without tests, runtime data or build tools."""
from pathlib import Path
import io,tarfile,json,hashlib
root=Path(__file__).resolve().parents[1]
app=root/'app'
meta=json.loads((app/'appinfo.json').read_text())
path=root/'dist'/('{id}_{version}_all.ipk'.format(**meta))
with path.open('rb') as stream:
    assert stream.read(8)==b'!<arch>\n'
    while True:
        h=stream.read(60)
        assert len(h)==60
        n=int(h[48:58])
        payload=stream.read(n)
        if h[:16].rstrip(b'/ ')==b'data.tar.gz':break
        if n%2:stream.read(1)
files={p.relative_to(app).as_posix():p for p in app.rglob('*') if p.is_file()}
prefix='usr/palm/applications/'+meta['id']+'/'
with tarfile.open(fileobj=io.BytesIO(payload),mode='r:gz') as tar:
    for t in tar.getmembers():
        if t.isdir():continue
        name=t.name.removeprefix('./')
        assert t.isfile(),name
        if name=='usr/palm/packages/'+meta['id']+'/packageinfo.json':continue
        assert name.startswith(prefix),name
        rel=name[len(prefix):]
        assert rel in files,rel
        data=tar.extractfile(t).read()
        source=files.pop(rel).read_bytes()
        if rel=='appinfo.json':
            assert json.loads(data)['id']==meta['id'] and json.loads(data)['version']==meta['version']
        else: assert data==source,rel
assert not files
print('OK',path.name,hashlib.sha256(path.read_bytes()).hexdigest())
