# Sert le dossier jeu/ sur http://127.0.0.1:8123
import http.server,functools,os
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','jeu')
http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d)).serve_forever()
