"""本地预览服务器：主壳读取构建产物 dist/，/halls/ 直接读取仓库根目录实时的 halls/。
所有响应都禁止浏览器缓存；旧版本残留的 Service Worker 请求 /sw.js 时返回自注销脚本。"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlsplit,unquote
import argparse, os, re, socket, webbrowser

app=Path(__file__).resolve().parents[1]
root=app/'dist'
halls=app.parents[1]/'halls'

# 自注销 Service Worker：接管后清空所有 Cache Storage，再注销自己。
SW_CLEANUP=(
    "self.addEventListener('install',()=>self.skipWaiting());\n"
    "self.addEventListener('activate',e=>e.waitUntil((async()=>{\n"
    "  try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch{}\n"
    "  try{await self.registration.unregister()}catch{}\n"
    "  try{const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.navigate(c.url))}catch{}\n"
    "})()));\n"
).encode()

class Preview(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json',
                    '.js':'text/javascript','.mjs':'text/javascript','.m4a':'audio/mp4','.webp':'image/webp'}
    def list_directory(self,path):
        self.send_error(404)
    def end_headers(self):
        self.send_header('Cache-Control','no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma','no-cache')
        self.send_header('Expires','0')
        super().end_headers()
    def log_message(self,*args):
        pass
    def _rel(self):
        path=unquote(urlsplit(self.path).path)
        return [p for p in path.split('/') if p not in ('','.')]
    def translate_path(self,path):
        parts=self._rel()
        if '..' in parts or any(os.sep in p or (os.altsep and os.altsep in p) for p in parts):
            return str(root/'__not_found__')
        # /halls/... 始终从仓库根目录实时 halls/ 读取，改完刷新即生效
        if parts and parts[0]=='halls':
            target=halls.joinpath(*parts[1:])
            trailing='/' if unquote(urlsplit(self.path).path).endswith('/') else ''
            return str(target)+trailing
        return super().translate_path(path)
    def _serve_sw_cleanup(self,body=True):
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(SW_CLEANUP)))
        self.send_header('Service-Worker-Allowed','/')
        self.end_headers()
        if body:self.wfile.write(SW_CLEANUP)
    def do_GET(self):
        if self._rel()==['sw.js']:return self._serve_sw_cleanup()
        return super().do_GET()
    def do_HEAD(self):
        if self._rel()==['sw.js']:return self._serve_sw_cleanup(False)
        return super().do_HEAD()
    def send_head(self):
        # 不做 If-Modified-Since 的 304 判断，每次都返回最新内容；并为音频等文件支持 Range/206（iPad Safari 需要）。
        path=self.translate_path(self.path)
        if os.path.isdir(path):
            parts=urlsplit(self.path)
            if not parts.path.endswith(('/','%2f','%2F')):
                self.send_response(301)
                self.send_header('Location',parts.path+'/'+('?'+parts.query if parts.query else ''))
                self.send_header('Content-Length','0')
                self.end_headers()
                return None
            for index in self.index_pages:
                index=os.path.join(path,index)
                if os.path.isfile(index):
                    path=index
                    break
            else:
                return self.list_directory(path)
        if path.endswith('/'):
            self.send_error(404,'File not found')
            return None
        ctype=self.guess_type(path)
        try:
            f=open(path,'rb')
        except OSError:
            self.send_error(404,'File not found')
            return None
        try:
            size=os.fstat(f.fileno()).st_size
            start,end=0,size-1
            status=200
            rng=self.headers.get('Range')
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',rng.strip()) if rng else None
            if m and (m[1] or m[2]):
                if m[1]:
                    start=int(m[1]); end=min(int(m[2]),size-1) if m[2] else size-1
                else:
                    start=max(0,size-int(m[2]))
                if start>=size or start>end:
                    f.close()
                    self.send_response(416)
                    self.send_header('Content-Range',f'bytes */{size}')
                    self.send_header('Content-Length','0')
                    self.end_headers()
                    return None
                status=206
            self.send_response(status)
            self.send_header('Content-Type',ctype)
            self.send_header('Accept-Ranges','bytes')
            if status==206:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
            self.send_header('Content-Length',str(end-start+1 if size else 0))
            self.send_header('Last-Modified',self.date_time_string(os.fstat(f.fileno()).st_mtime))
            self.end_headers()
            if status==206:
                f.seek(start)
                return _Limited(f,end-start+1)
            return f
        except:
            f.close()
            raise

class _Limited:
    def __init__(self,f,n):self.f,self.n=f,n
    def read(self,size=-1):
        if self.n<=0:return b''
        if size is None or size<0 or size>self.n:size=self.n
        data=self.f.read(size)
        self.n-=len(data)
        return data
    def close(self):self.f.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--lan',action='store_true')
    parser.add_argument('--open',action='store_true')
    parser.add_argument('--port',type=int,default=18776)
    args=parser.parse_args()
    if not (root/'index.html').exists():raise SystemExit('请先运行 npm run build')
    server=ThreadingHTTPServer(('0.0.0.0' if args.lan else '127.0.0.1',args.port),partial(Preview,directory=str(root)))
    local=f'http://127.0.0.1:{args.port}/'
    print('好奇星球，按 Ctrl+C 关闭：',local,flush=True)
    print('主壳读取 apps/planet/dist/；/halls/ 直接读取仓库 halls/，修改后刷新浏览器即可生效。',flush=True)
    if args.lan:
        print('仅在可信局域网中使用。以下地址供同一局域网内的 iPad 在线访问：')
        for addr in socket.gethostbyname_ex(socket.gethostname())[2]:
            if not addr.startswith('127.'):print(f'http://{addr}:{args.port}/',flush=True)
    if args.open:webbrowser.open(local)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
