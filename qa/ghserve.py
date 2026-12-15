import http.server, os, sys
ROOT='/tmp/ghp_mutant'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def send_error(s,code,msg=None,explain=None):
        if code==404:
            p=os.path.join(ROOT,'mutant','404.html'); b=open(p,'rb').read()
            s.send_response(404); s.send_header('Content-Type','text/html'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().send_error(code,msg,explain)
http.server.ThreadingHTTPServer(('',4191),H).serve_forever()
