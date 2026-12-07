"""Score original and repaired scripts under one E2-D model and context."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PHONE = re.compile(r'(?<!\d)1[3-9]\d{9}(?!\d)')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--trace',required=True,type=Path)
    parser.add_argument('--runtime',required=True,type=Path)
    parser.add_argument('--provider',choices=('open_model','deepseek'),default='open_model')
    parser.add_argument('--model',choices=('qwen3-coder-flash','deepseek-flash'),default='qwen3-coder-flash')
    parser.add_argument('--handoff-context',action='store_true',help='Use the shared context paths as in the B score bundle')
    args=parser.parse_args()
    trace=json.loads(args.trace.read_text())
    out=args.runtime.resolve()/args.model
    out.mkdir(parents=True,exist_ok=True)
    contexts=ROOT/'e3_memberC/e3_4_rl_feasibility/run-20261207/contexts'
    whitelist=json.loads((ROOT/'shared/agent_inputs_whitelist.json').read_text())
    originals={item['task_id']:item for item in whitelist['tasks']}
    for task in (() if args.handoff_context else {row['task_id'] for row in trace['baseline']}):
        item=originals[task]
        source=contexts/f'{task}.md'
        if not source.is_file():
            source=ROOT/item['page_context_path']
        path=out/f'{task}.md'
        path.write_text(PHONE.sub('[合成账号]',source.read_text()))
        item['page_context_path']=str(path)
    wl=out/'whitelist.json'
    wl.write_text(json.dumps(whitelist,ensure_ascii=False))
    jobs={}
    for row in [*trace['baseline'],*trace['rounds']]:
        if not row.get('path') or row.get('syntax_valid') is False:
            continue
        source=ROOT/row['path']
        digest=hashlib.sha256(source.read_bytes()).hexdigest()
        if digest!=row['sha256']:
            raise ValueError(f'Artifact changed: {source}')
        jobs[row['task_id'],digest]=source

    def score(job):
        (task,digest),source=job
        label=f'{task}-{digest}'
        output=out/f'{label}.json'
        if not output.is_file():
            command=[sys.executable,str(ROOT/'e2_memberB/evaluator/e2d_evaluator.py'),
                     '--task-id',task,'--script',str(source),'--script-id',label,
                     '--provider',args.provider,'--model',args.model,'--thinking','off','--whitelist',str(wl),'--out',str(output)]
            with (out/f'{label}.log').open('w') as log:
                completed=subprocess.run(command,cwd=ROOT,stdout=log,stderr=subprocess.STDOUT)
            if completed.returncode:
                return label,False
        data=json.loads(output.read_text())
        if data['model']!=args.model:
            raise ValueError(f'Unexpected score model for {label}')
        return label,True

    with ThreadPoolExecutor(max_workers=6) as pool:
        results=list(pool.map(score,jobs.items()))
    for result in results:
        print(*result,flush=True)
    print(f'{sum(ok for _,ok in results)}/{len(results)} unique script versions scored',flush=True)
    return int(any(not ok for _,ok in results))


if __name__=='__main__':
    raise SystemExit(main())
