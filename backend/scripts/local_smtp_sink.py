import email
import email.policy
import json
from pathlib import Path
import socketserver
import sys

MAILBOX = Path(sys.argv[1])

class SmtpSink(socketserver.StreamRequestHandler):
    def handle(self):
        self.wfile.write(b'220 localhost test-only SMTP\r\n')
        while raw := self.rfile.readline():
            command = raw.decode('utf-8', 'replace').strip()
            verb = command.split(' ', 1)[0].upper()
            if verb in ('EHLO', 'HELO'):
                self.wfile.write(b'250 localhost\r\n')
            elif verb in ('MAIL', 'RCPT', 'RSET', 'NOOP'):
                self.wfile.write(b'250 OK\r\n')
            elif verb == 'DATA':
                self.wfile.write(b'354 End message with .\r\n')
                self.wfile.flush()
                content = []
                while line := self.rfile.readline():
                    if line == b'.\r\n': break
                    content.append(line[1:] if line.startswith(b'..') else line)
                message = email.message_from_bytes(b''.join(content), policy=email.policy.default)
                body = message.get_body(preferencelist=('plain',))
                with MAILBOX.open('a', encoding='utf-8') as target:
                    target.write(json.dumps({'to': str(message['To']), 'body': body.get_content() if body else message.get_content()}) + '\n')
                self.wfile.write(b'250 Stored locally\r\n')
            elif verb == 'QUIT':
                self.wfile.write(b'221 Bye\r\n')
                break
            else:
                self.wfile.write(b'502 Unsupported\r\n')
            self.wfile.flush()

class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True

port = int(sys.argv[2]) if len(sys.argv) > 2 else 25252
with Server(('127.0.0.1', port), SmtpSink) as server:
    server.serve_forever()
