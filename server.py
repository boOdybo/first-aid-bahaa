"""Local-only presentation server. Python 3.8 or newer, no packages."""
import json, os, re, sys, threading, webbrowser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
class Slides(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()
    def send_head(self):
        target = unquote(urlsplit(self.path).path)
        if target == '/availability':
            from io import BytesIO
            items = json.loads((ROOT / 'manifest.json').read_text(encoding='utf8'))
            available = [m['placeholder_id'] for m in items if (ROOT/m['relative_path']).is_file()]
            data = json.dumps(available).encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            return BytesIO(data)
        path = Path(self.translate_path(self.path)).resolve()
        if path != ROOT and ROOT not in path.parents:
            self.send_error(403)
            return None
        self.remaining = None
        if path.suffix.lower()=='.mp4' and path.is_file():
            total=path.stat().st_size
            match=re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range',''))
            a,b=0,total-1
            if match:
                a=int(match[1])
                if match[2]: b=min(b,int(match[2]))
                if a>b:
                    self.send_response(416)
                    self.send_header('Content-Range',f'bytes */{total}')
                    self.end_headers()
                    return None
            f=path.open('rb')
            f.seek(a)
            self.remaining=b-a+1
            self.send_response(206 if match else 200)
            if match:self.send_header('Content-Range',f'bytes {a}-{b}/{total}')
            self.send_header("Accept-Ranges","bytes")
            self.send_header("Content-Length",str(self.remaining))
            self.send_header("Content-Type","video/mp4")
            self.end_headers()
            return f
        return super().send_head()
    def copyfile(self, src, dst):
        try:
            if getattr(self,'remaining',None) is None or urlsplit(self.path).path=='/availability':
                return super().copyfile(src,dst)
            while self.remaining:
                chunk=src.read(min(self.remaining,256*1024))
                if not chunk:break
                dst.write(chunk)
                self.remaining-=len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError): pass

if __name__=='__main__':
    try: server=ThreadingHTTPServer(('127.0.0.1', int(os.environ.get('FIRST_AID_PORT',8765))),Slides)
    except OSError: server=ThreadingHTTPServer(('127.0.0.1',0),Slides)
    url='http://127.0.0.1:%d/'%server.server_port
    print('First Aid   '+url+'\nKeep this window open. Press Ctrl+C to stop.',flush=True)
    if '--no-browser' not in sys.argv:threading.Timer(.4, webbrowser.open,args=(url,)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()

