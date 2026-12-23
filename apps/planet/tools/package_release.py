from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
out=root/'好奇星球-网页发布包.zip'
dist=root/'dist'
if not (dist/'index.html').is_file():raise SystemExit('请先执行 npm run build')
with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
    for f in sorted(dist.rglob('*')):
        if f.is_file():z.write(f,f.relative_to(dist))
with ZipFile(out) as z:
    assert z.testzip() is None
    print(len(z.namelist()),'files',round(out.stat().st_size/1048576,1),'MiB')
