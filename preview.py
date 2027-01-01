# Preview the site on this computer: python3 preview.py, then open http://127.0.0.1:4878
# It also gives changed styles and scripts a new address in index.html, so visitors never keep an old copy.
import functools, hashlib, http.server, os, re
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
page = open("index.html", encoding="utf-8").read()
fresh = re.sub(r"((?:core|site|data)\.(?:css|js))\?v=\w+", lambda m: m[1] + "?v=" + hashlib.md5(open(m[1], "rb").read()).hexdigest()[:8], page)
if fresh != page: open("index.html", "w", encoding="utf-8").write(fresh)
http.server.ThreadingHTTPServer.request_queue_size = 256
class Fresh(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
http.server.ThreadingHTTPServer(("127.0.0.1", 4878), functools.partial(Fresh, directory=here)).serve_forever()
