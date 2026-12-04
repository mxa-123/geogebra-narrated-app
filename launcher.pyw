# -*- coding: utf-8 -*-
"""启动器：本地 HTTP 服务 + Chromium 无地址栏应用窗口。双击 启动.bat 即可。"""
import os, sys, socket, threading, subprocess, http.server, socketserver

ROOT = os.path.dirname(os.path.abspath(__file__))
CHROME = r"C:\Users\王翊多\AppData\Local\ms-playwright\chromium-1243\chrome-win64\chrome.exe"

def free_port(start=8899):
    for p in range(start, start + 50):
        s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError:
            s.close()
    raise RuntimeError("no free port")

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=ROOT, **kw)
    def log_message(self, *a): pass

def main():
    if not os.path.exists(CHROME):
        print("Chromium 未找到:", CHROME); return
    port = free_port()
    srv = socketserver.TCPServer(("127.0.0.1", port), QuietHandler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{port}/index.html"
    # --app: 无地址栏、无标签页，视觉上就是独立应用
    proc = subprocess.Popen([
        CHROME, "--app=" + url, "--window-size=1440,900",
        "--disable-features=Translate", "--no-first-run",
    ])
    proc.wait()
    srv.shutdown()

if __name__ == "__main__":
    main()
