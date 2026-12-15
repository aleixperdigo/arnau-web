# servidor local sin caché: Chrome siempre pide la última versión
import functools, http.server, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dist')
http.server.ThreadingHTTPServer(('', 8190), functools.partial(H, directory=d)).serve_forever()
