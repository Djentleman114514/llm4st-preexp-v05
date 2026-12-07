"""Run four paired Member B kickoff cases with one repair round."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
FOLDER = Path(__file__).resolve().parent
GROUPS = ('E3-B+', 'E3-D')
SELECTED = ('E1-C__AN-E01', 'Qwen__AN-E09-01', 'Qwen__AN-E06-01', 'Qwen__AN-E12-01')
ANSI = re.compile(r'\x1b\[[0-9;]*m')
FENCE = re.compile(r'```(?:javascript|js|mjs)?\s*\n(.*?)```', re.S)
PHONE = re.compile(r'(?<!\d)1[3-9]\d{9}(?!\d)')
FIXTURE = re.compile(r'''^\s*import\s*\{\s*test\s*,\s*expect\s*\}\s*from\s*["']\.\./\.\./\.\./shared/fixture\.mjs["'];?\s*$''', re.M)
CREDENTIAL_ACCESS = re.compile(r'''^\s*import\s*\{\s*readFileSync\s*\}\s*from\s*["']node:fs["'];?\s*$''', re.M)
ACCOUNT_READ = re.compile(r'''readFileSync\(process\.env\.LLM4ST_ACCOUNTS_FILE,\s*["']utf8["']\)''')
UNSUPPORTED = re.compile(
    r"\b(?:import|require|process|globalThis|fetch|WebSocket|XMLHttpRequest|Function|constructor|"
    r"__proto__|execFileSync|execSync|setTimeout|routeFromHAR|APIRequestContext)\b|"
    r"(?<![$])\beval\b|\btest\.(?:skip|fixme|fail|only)\s*\(|"
    r"\.(?:request|route|routeWebSocket)\b|https?://(?!127\.0\.0\.1(?=[:/])|localhost(?=[:/]))"
)
ENV_NAMES = {
    'PATH', 'HOME', 'TMPDIR', 'LANG', 'LC_ALL', 'LLM4ST_AINONG_LOCAL_MYSQL',
    'LLM4ST_LOCAL_MYSQL_HOST', 'LLM4ST_DOCKER_CONTEXT', 'LLM4ST_BOOKSTACK_ENV_DIR',
    'LLM4ST_BOOKSTACK_SEED_DATE', 'LLM4ST_BROWSER_CHANNEL', 'AINONG_FRONTEND_URL',
    'AINONG_BACKEND_URL', 'BOOKSTACK_URL',
}


def read_json(path):
    return json.loads(path.read_text())


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def hash_text(text):
    return hashlib.sha256(text.encode()).hexdigest()


def audit(path, task):
    text = path.read_text()
    if len(FIXTURE.findall(text)) != 1 or 'openSession(' not in text:
        return 'invalid_fixture'
    rest = FIXTURE.sub('', text)
    if task == 'AN-E01':
        rest = ACCOUNT_READ.sub('', CREDENTIAL_ACCESS.sub('', rest))
    if UNSUPPORTED.search(rest) or PHONE.search(rest):
        return 'unsupported_operation'
    if subprocess.run(['node', '--check', path], capture_output=True).returncode:
        return 'syntax_error'
    return None


def replay(task, path, fixture_data, runtime, repeat=1, extra_env=None):
    fixture = fixture_data[task]
    key = path.relative_to(ROOT).as_posix().replace('/', '__')
    report = runtime / f'{hash_text(key)[:12]}-{path.stem}.json'
    log = report.with_suffix('.log')
    report.unlink(missing_ok=True)
    env = {key: value for key, value in os.environ.items() if key in ENV_NAMES}
    env.update(extra_env or {})
    env.update(LLM4ST_ACCOUNTS_FILE=fixture['accounts'], LLM4ST_REPLAYS=str(repeat),
               LLM4ST_RESULT_JSON=str(report), FORCE_COLOR='0')
    if 'snapshot' in fixture:
        snapshot = Path(fixture['snapshot'])
        env.update(LLM4ST_AINONG_BASELINE_SQL=str(snapshot),
                   LLM4ST_AINONG_BASELINE_SHA256=hashlib.sha256(snapshot.read_bytes()).hexdigest())
    with log.open('w') as stream:
        subprocess.run([ROOT/'node_modules/.bin/playwright', 'test', re.escape(path.relative_to(ROOT).as_posix())], cwd=ROOT, env=env,
                       stdout=stream, stderr=subprocess.STDOUT)
    if not report.is_file():
        return {'outcome': 'runner_error', 'results': []}

    def walk(suites):
        for suite in suites:
            for spec in suite.get('specs', []):
                for test in spec['tests']:
                    for item in test['results']:
                        error = item.get('error', {})
                        message = PHONE.sub('[合成账号]', ANSI.sub('', error.get('message', '')))
                        message = message.replace(str(ROOT), '[workspace]')
                        yield {'status': item['status'], 'wall_ms': item['duration'],
                               'message': '\n'.join(message.splitlines()[:12])[:1300],
                               'line': (error.get('location') or {}).get('line')}
            yield from walk(suite.get('suites', []))

    results = list(walk(read_json(report)['suites']))
    if not results:
        return {'outcome':'runner_error','results':[]}
    return {'outcome':'passed' if all(r['status']=='passed' for r in results) else 'failed','results':results}


def generate(job):
    case, group, round_id, original, dynamic, feedback, runtime = job
    stem = f"{case['script_id']}__{group}__r{round_id}"
    instructions = (
        '修复本地网页的 Playwright E2E 测试脚本。保留需求的必要动作和断言，可以使用等价操作路径。'
        '输出一个完整 .spec.mjs。不得跳过用例、吞掉异常、写文件、构造外部请求或放宽业务断言。'
        '复用脚本的 shared/fixture.mjs 导入和 openSession。BookStack 用普通路径，其余齐爱农用 hash 路由。'
        '只使用输入中的合成对象、角色与页面证据。登录题若已有合成账号读取，保持原有读取方式。'
        '不要臆造控件或文本。请直接输出 JavaScript 代码。'
    )
    user = {'requirement': case['requirement'], 'context': case['context'], 'script': original}
    user['normal_replay'] = dynamic
    if group == 'E3-D':
        user['intent_diagnostics'] = feedback
    payload = {
        'model': os.environ['OPEN_MODEL_NAME'],
        'messages': [{'role':'system','content':instructions},
                     {'role':'user','content':json.dumps(user,ensure_ascii=False)}],
        'temperature': 0.2, 'enable_thinking': False, 'max_tokens': 6000,
    }
    serialized = json.dumps(payload, ensure_ascii=False)
    response_path = runtime / f'{stem}.response.json'
    request_path = runtime / f'{stem}.request.json'
    if request_path.exists() and request_path.read_text() != serialized:
        raise ValueError(f'Changed inputs for {stem}; use another runtime folder')
    request_path.write_text(serialized)
    started = time.monotonic()
    if not response_path.exists():
        request = Request(os.environ['OPEN_MODEL_BASE_URL'].rstrip('/') + '/chat/completions',
                          data=serialized.encode(), headers={
                              'Authorization': 'Bearer ' + os.environ['OPEN_MODEL_API_KEY'],
                              'Content-Type': 'application/json',
                          })
        for attempt in range(3):
            try:
                with urlopen(request,timeout=180) as response:
                    response_path.write_bytes(response.read())
                break
            except (HTTPError, URLError, TimeoutError) as error:
                if attempt == 2 or (isinstance(error, HTTPError) and error.code not in {408,429,500,502,503,504}):
                    return stem, '', {'error': type(error).__name__, 'http_status': getattr(error, 'code', None)}
                time.sleep(2 ** attempt)
    reply = read_json(response_path)
    choice = reply['choices'][0]
    content = choice['message'].get('content') or ''
    match = FENCE.search(content)
    code = (match.group(1) if match else content).strip()
    record = {'usage': reply.get('usage', {}), 'finish_reason': choice.get('finish_reason'),
              'request_sha256': hash_text(serialized), 'model': reply.get('model'),
              'wall_ms': round((time.monotonic() - started) * 1000)}
    if choice.get('finish_reason') != 'stop':
        record['error'] = 'incomplete_output'
        return stem, '', record
    return stem, code + '\n' if code else '', record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fixtures', required=True, type=Path)
    parser.add_argument('--runtime', required=True, type=Path)
    parser.add_argument('--extended', action='store_true', help='Use eight cases and at most two rounds')
    parser.add_argument('--retry-runner', action='store_true', help='Retry existing scripts whose runner produced no tests')
    args = parser.parse_args()
    args.runtime.mkdir(parents=True, exist_ok=True)
    handoff = ROOT/'e2_memberB/handoff_e3_kickoff'
    manifest = read_json(handoff/'kickoff_manifest.json')
    whitelist = {t['task_id']:t for t in read_json(ROOT/'shared/agent_inputs_whitelist.json')['tasks']}
    contexts = ROOT/'e3_memberC/e3_4_rl_feasibility/run-20261207/contexts'
    fixture = read_json(args.fixtures)
    if args.extended and args.retry_runner:
        parser.error('--extended does not use --retry-runner')
    trace_path = FOLDER/('extended-trajectories.json' if args.extended else 'trajectories.json')
    if args.retry_runner:
        trace = read_json(trace_path)
        for row in trace['rounds']:
            if row.get('path') and not row['results'] and row['outcome'] in {'failed','runner_error'}:
                path = ROOT/row['path']
                if audit(path,row['task_id']):
                    raise ValueError(f'Script failed audit: {path.name}')
                row.update(replay(row['task_id'],path,fixture,args.runtime))
                print('retry',row['script_id'],row['group'],row['outcome'],flush=True)
        write_json(trace_path, trace)
        return
    targets = {t['script_id']:t for t in manifest['e3_1_repair_targets']}
    baseline, records = [], []
    cases = {}
    if args.extended:
        prior = read_json(FOLDER/'trajectories.json')
        baseline = prior['baseline']
        records = [{**row, 'reused_from_sprint': True} for row in prior['rounds']]
    verified = {r['script_id']:r for r in baseline}
    for key in targets if args.extended else SELECTED:
        case = targets[key]
        task = case['task_id']
        meta = whitelist[task]
        context = contexts/f'{task}.md'
        if not context.is_file():
            context = ROOT/meta['page_context_path']
        case['requirement'] = meta['nl_requirement']
        case['context'] = PHONE.sub('[合成账号]',context.read_text())
        source = ROOT/case['script_rel']
        original = source.read_text()
        if key not in verified:
            flag = audit(source, task)
            outcome = {'outcome':flag,'results':[]} if flag else replay(task,source,fixture,args.runtime)
            row = {'script_id':key,'task_id':task,'path':case['script_rel'],
                   'sha256':hash_text(original),**outcome}
            baseline.append(row)
            verified[key] = row
        if verified[key]['sha256'] != hash_text(original):
            raise ValueError(f'Source changed for {key}')
        print('baseline',key,verified[key]['outcome'],flush=True)
        cases[key] = (case,original,read_json(handoff/'e2d_diagnostics'/f'{key}.json')['unit_results'])

    def run_round(jobs):
        with ThreadPoolExecutor(max_workers=6) as pool:
            for job,(stem,code,generation) in zip(jobs,pool.map(generate,jobs)):
                case,group,round_id,*_ = job
                key,task = case['script_id'],case['task_id']
                folder = FOLDER/(f'{group}-extended' if args.extended else group)
                path = folder/f'{key}_r{round_id}.spec.mjs'
                row = {'script_id':key,'task_id':task,'group':group,'round':round_id,'generation':generation}
                if code:
                    path.parent.mkdir(exist_ok=True)
                    path.write_text(code)
                    syntax_valid = subprocess.run(['node','--check',path],capture_output=True).returncode == 0
                    flag = audit(path,task)
                    row.update(path=str(path.relative_to(ROOT)),sha256=hash_text(code),syntax_valid=syntax_valid)
                    if flag:
                        row.update(outcome=flag,results=[])
                    else:
                        row.update(replay(task,path,fixture,args.runtime))
                else:
                    row.update(outcome='generation_failed',results=[],syntax_valid=False)
                records.append(row)
                write_json(trace_path,{'baseline':baseline,'rounds':records})
                print('repair',stem,row['outcome'],flush=True)

    run_round([(case,group,1,original,verified[key],feedback,args.runtime)
               for key,(case,original,feedback) in cases.items()
               if not args.extended or key not in SELECTED for group in GROUPS])
    if args.extended:
        jobs = []
        for previous in records:
            if previous['round'] != 1 or previous['outcome'] == 'passed':
                continue
            key = previous['script_id']
            case, original, feedback = cases[key]
            source = (ROOT/previous['path']).read_text() if previous.get('path') else original
            # Round-one location evidence belongs to the old version.
            feedback = [{k:v for k,v in unit.items() if k!='fragment_spans'} for unit in feedback]
            jobs.append((case,previous['group'],2,source,previous,feedback,args.runtime))
        run_round(jobs)


if __name__ == '__main__':
    main()
