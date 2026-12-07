"""Benchmark identical AiNong replays with 1, 2, and 4 isolated Playwright workers."""
import argparse
import base64
import hashlib
import http.client
import json
import os
import re
import secrets
import subprocess
import time
from collections import defaultdict
from contextlib import ExitStack, contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = ROOT/'e3_memberC/e3_4_rl_feasibility/qwen-candidates'
SOURCE_NAMES = ('AN-E12-02','AN-E12-03')
SOCKET_MYSQL = ['mysql','--protocol=SOCKET','--user=root','--binary-mode']


def mysql(text):
    subprocess.run(SOCKET_MYSQL, input=text, check=True, stdout=subprocess.DEVNULL)


def proxy_handler(frontend_port, backend_port):
    class Handler(BaseHTTPRequestHandler):
        def serve(self):
            is_api = self.path.startswith('/dev-api/')
            port = backend_port if is_api else frontend_port
            path = '/api'+self.path[len('/dev-api'):] if is_api else self.path
            conn = http.client.HTTPConnection('127.0.0.1', port, timeout=30)
            ignored = {'host','connection','upgrade','keep-alive','proxy-connection','transfer-encoding'}
            try:
                headers = {k:v for k,v in self.headers.items() if k.lower() not in ignored}
                size = int(self.headers.get('Content-Length', 0))
                conn.request(self.command,path,self.rfile.read(size) if size else None,headers)
                response = conn.getresponse()
                body = response.read()
                self.send_response(response.status)
                for name,value in response.getheaders():
                    if name.lower() not in ignored | {'content-length','date','server'}:
                        self.send_header(name,value)
                self.send_header('Content-Length',str(len(body)))
                self.end_headers()
                if self.command!='HEAD':
                    self.wfile.write(body)
            except (BrokenPipeError,ConnectionResetError):
                return
            finally:
                conn.close()

        def log_message(self,*args):
            pass

        do_GET=do_HEAD=do_POST=do_PATCH=do_PUT=do_DELETE=do_OPTIONS=serve
    return Handler


def wait_http(url, child=None):
    for _ in range(40):
        if child and child.poll() is not None:
            break
        try:
            with urlopen(url, timeout=1):
                return
        except HTTPError:
            return
        except (URLError,TimeoutError):
            time.sleep(0.25)
    raise RuntimeError(f'Service failed to start at {url}')


@contextmanager
def worker_lane(index, run_id, directory, snapshot, frontend_port):
    db = f'ainong_pr_ci_e3bench_{run_id}_{index}'
    user = f'e3bench_{run_id}_{index}'
    password = secrets.token_hex(20)
    backend_port = 48550+index
    with ExitStack() as stack:
        mysql(f"SET SESSION sql_log_bin=0; CREATE DATABASE `{db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n".encode())
        stack.callback(mysql, f'SET SESSION sql_log_bin=0; DROP DATABASE `{db}`;'.encode())
        mysql(f"SET SESSION sql_log_bin=0; CREATE USER '{user}'@'127.0.0.1' IDENTIFIED BY '{password}';\n".encode())
        stack.callback(mysql, f"SET SESSION sql_log_bin=0; DROP USER '{user}'@'127.0.0.1';".encode())
        mysql(f"SET SESSION sql_log_bin=0; GRANT ALL ON `{db}`.* TO '{user}'@'127.0.0.1'; USE `{db}`;\n".encode()+snapshot)
        env = {k:os.environ[k] for k in ('PATH','HOME','TMPDIR','LANG') if k in os.environ}
        env.update(DJANGO_SETTINGS_MODULE='Backend.settings.ci',CI_DATABASE_ENGINE='mysql',
                   CI_CACHE_BACKEND='memory',CI_MYSQL_HOST='127.0.0.1',
                   CI_MYSQL_PORT=os.environ['LLM4ST_LOCAL_MYSQL_PORT'],CI_MYSQL_DATABASE=db,
                   CI_MYSQL_USER=user,CI_MYSQL_PASSWORD=password,CI_RUNTIME_DIR=str(directory/f'django-{index}'))
        log = stack.enter_context((directory/f'backend-{index}.log').open('w'))
        child = subprocess.Popen([os.environ['LLM4ST_AINONG_PYTHON'],'manage.py','runserver',
                                  f'127.0.0.1:{backend_port}','--noreload'],
                                 cwd=Path(os.environ['LLM4ST_AINONG_SOURCE'])/'Backend',
                                 env=env,stdout=log,stderr=subprocess.STDOUT)
        def stop():
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait()
        stack.callback(stop)
        wait_http(f'http://127.0.0.1:{backend_port}/api/', child)
        proxy = ThreadingHTTPServer(('127.0.0.1',0), proxy_handler(frontend_port,backend_port))
        stack.callback(proxy.server_close)
        thread = Thread(target=proxy.serve_forever,daemon=True)
        thread.start()
        stack.callback(proxy.shutdown)
        yield {'db':db,'frontend':f'http://127.0.0.1:{proxy.server_port}',
               'backend':f'http://127.0.0.1:{backend_port}'}


def parse_results(data):
    def walk(suites):
        for suite in suites:
            for spec in suite.get('specs', []):
                script = Path(spec['file']).name.rsplit('-copy-',1)[0]
                for test in spec['tests']:
                    for item in test['results']:
                        reset = next((a for a in item['attachments'] if a['name']=='database-reset-ms'),None)
                        yield {'script':script,'copy':int(Path(spec['file']).stem.split('-copy-')[1].split('.')[0]),
                               'status':item['status'],'duration_ms':item['duration'],
                               'worker':item['parallelIndex'],
                               'reset_ms':int(base64.b64decode(reset['body'])) if reset else None}
            yield from walk(suite.get('suites', []))
    return list(walk(data['suites']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--runtime',required=True,type=Path)
    parser.add_argument('--snapshot',required=True,type=Path)
    parser.add_argument('--accounts',required=True,type=Path)
    parser.add_argument('--output',required=True,type=Path)
    parser.add_argument('--workers',nargs='+',type=int,choices=(1,2,4),default=[1,2,4])
    args=parser.parse_args()
    directory=args.runtime.resolve()
    directory.mkdir(parents=True,exist_ok=True)
    specs=directory/'specs'
    specs.mkdir(exist_ok=True)
    original=args.snapshot.read_bytes()
    if re.search(rb'^\s*(?:USE\s+`?|CREATE\s+DATABASE)',original,re.I|re.M):
        raise ValueError('Expected a single-schema SQL snapshot')
    relative_fixture=os.path.relpath(HERE/'isolated-fixture.mjs',specs)
    for name in SOURCE_NAMES:
        path=SOURCE/f'{name}.spec.mjs'
        before=path.read_text()
        content=before.replace('../../../shared/fixture.mjs',relative_fixture)
        if content==before:
            raise ValueError(f'Fixture import missing from {path.name}')
        for copy in range(1,6):
            (specs/f'{name}-copy-{copy}.spec.mjs').write_text(content)
    config=directory/'playwright.config.mjs'
    source_config=os.path.relpath(ROOT/'playwright.config.mjs',directory)
    config.write_text(f"""import base from '{source_config}';
export default {{
  ...base, testDir: './specs', testIgnore: [], fullyParallel: true,
  outputDir: './browser', repeatEach: 1,
}};
""")
    frontend_port=int(os.environ['AINONG_FRONTEND_URL'].rsplit(':',1)[-1])
    report={'snapshot_sha256':hashlib.sha256(original).hexdigest(),
            'scripts':{n:hashlib.sha256((SOURCE/f'{n}.spec.mjs').read_bytes()).hexdigest() for n in SOURCE_NAMES},
            'cases_per_setting':10,'isolation':'separate MySQL schema, restricted user, Django process and browser context per worker',
            'runs':[]}
    with ExitStack() as stack:
        run_id=secrets.token_hex(5)
        lanes=[stack.enter_context(worker_lane(i,run_id,directory,original,frontend_port)) for i in range(max(args.workers))]
        lanes_path=directory/'lanes.json'
        lanes_path.write_text(json.dumps(lanes))
        for workers in args.workers:
            raw=directory/f'playwright-{workers}.json'
            raw.unlink(missing_ok=True)
            env={k:os.environ[k] for k in ('PATH','HOME','TMPDIR','LANG','LLM4ST_BROWSER_CHANNEL') if k in os.environ}
            env.update(LLM4ST_ACCOUNTS_FILE=str(args.accounts.resolve()),LLM4ST_RESULT_JSON=str(raw),
                       LLM4ST_BENCH_SQL=str(args.snapshot.resolve()),LLM4ST_BENCH_LANES=str(lanes_path))
            started=time.monotonic()
            with (directory/f'playwright-{workers}.log').open('w') as log:
                subprocess.run([ROOT/'node_modules/.bin/playwright','test','--config',config,'--workers',str(workers)],
                               env=env,stdout=log,stderr=subprocess.STDOUT,cwd=ROOT)
            elapsed=round(time.monotonic()-started,3)
            rows=parse_results(json.loads(raw.read_text()))
            if len(rows)!=10 or any(row['reset_ms'] is None or row['status'] not in ('passed','failed') for row in rows):
                raise RuntimeError(f'Incomplete replay or reset at {workers} workers')
            outcomes=defaultdict(set)
            for row in rows:
                outcomes[row['script']].add(row['status'])
            report['runs'].append({'workers':workers,'elapsed_seconds':elapsed,'replays_per_hour':round(36000/elapsed,1),
                                  'mixed_status_scripts':sorted(k for k,v in outcomes.items() if len(v)>1),
                                  'results':rows})
            args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
            print(workers,'workers',elapsed,'seconds',dict(outcomes),flush=True)


if __name__=='__main__':
    main()
