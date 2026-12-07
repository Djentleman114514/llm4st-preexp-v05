"""Freeze the four sprint rankings and append results from a separate scoring run."""
import argparse
import hashlib
import json
import statistics
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
SHORTLIST = ('AN-E06', 'AN-E12', 'BS-E01', 'AN-E08')
WEIGHTS = {
    'R-A': (1.0, 0.0, 0.0),
    'R-B': (0.5, 0.5, 0.0),
    'R-C': (0.5, 0.0, 0.5),
    'R-D': (0.25, 0.35, 0.40),
}


def read_json(path):
    return json.loads(path.read_text())


def encode(data):
    return json.dumps(data, ensure_ascii=False, indent=2) + '\n'


def freeze(reward_path):
    bench = ROOT/'e3_memberC/e3_4_rl_feasibility'
    original = read_json(bench/'run-20261207/candidate-results.json')
    score_root = ROOT/'e2_memberB/eval_e34_qwen80'
    scores = {
        (o['task_id'], o['script_id']): o['overall_semantic_score']
        for path in (score_root/'deepseek-flash__think_off/E2-D').glob('*.json')
        for o in [read_json(path)]
    }
    manifest = {
        item['script_path']: item for item in read_json(score_root/'manifest_qwen_80.json')['items']
    }
    extra = next(o for o in read_json(reward_path) if o['name']=='AN-E12-03' and o['variant']=='reward')
    rows = []
    for source in original:
        task, number = source['task_id'], source['sample']
        stem = f'{task}-{number:02}'
        script = bench/'qwen-candidates'/f'{stem}.spec.mjs'
        info = manifest[script.relative_to(ROOT).as_posix()]
        if hashlib.sha256(script.read_bytes()).hexdigest() != source['script_sha256']:
            raise ValueError(f'Candidate artifact mismatch: {stem}')
        clean = source['normal'][0]['status'] == 'passed'
        if clean != info['replay_clean_pass']:
            raise ValueError(f'Clean replay discrepancy: {stem}')
        semantic = scores[(task, info['script_id'])]
        reward = None
        if task in SHORTLIST:
            reward = False
            if task == 'AN-E06' and clean:
                reward = any(
                    r['status']=='failed' and r.get('expected_number')==1 and r.get('received_number')==2
                    for r in source['reward']
                )
            if stem == 'AN-E12-03':
                if len(extra['results']) != 1:
                    raise ValueError('Missing AN-E12-03 reward replay')
                result = extra['results'][0]
                reward = result.get('target_hit', False)
        row = {'task_id':task,'sample':number,'script':script.relative_to(ROOT).as_posix(),
               'script_sha256':source['script_sha256'],'clean':clean,'e2d_deepseek':semantic,
               'reward_strict_hit':reward,'normal_ms':source['normal'][0]['duration_ms']}
        row['scores'] = {
            method: round(a*clean + b*semantic + c*bool(reward), 8)
            for method,(a,b,c) in WEIGHTS.items() if task in SHORTLIST or not c
        }
        rows.append(row)
    if len(rows)!=80 or len(scores)!=80:
        raise ValueError('Expected exactly 80 DeepSeek scores and 80 candidates')
    ranks = {}
    for task in sorted({r['task_id'] for r in rows}):
        subset = [r for r in rows if r['task_id']==task]
        ranks[task] = {
            method: [r['sample'] for r in sorted(subset,key=lambda r:(-r['scores'][method],r['sample']))]
            for method in subset[0]['scores']
        }
    return {'weights_clean_semantic_reward':WEIGHTS,'tie_break':'ascending_sample',
            'shortlist':SHORTLIST,'ranks':ranks,'candidates':rows}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reward', type=Path)
    parser.add_argument('--heldout-summary', type=Path)
    args = parser.parse_args()
    path = OUT/'ranking_freeze.json'
    if args.reward and args.heldout_summary:
        parser.error('Freeze and heldout evaluation are separate commands')
    if args.reward:
        data = encode(freeze(args.reward))
        if path.exists() and path.read_text()!=data:
            raise ValueError('Ranking is already frozen with different values')
        path.write_text(data)
        print('Ranking SHA-256', hashlib.sha256(path.read_bytes()).hexdigest())
        return
    if not args.heldout_summary:
        parser.error('Provide either --reward or --heldout-summary')
    frozen = read_json(path)
    scored = read_json(args.heldout_summary)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if scored['ranking_sha256'] != digest:
        raise ValueError('Heldout results do not match ranking freeze')
    found = {(x['task_id'],x['sample']):x['status'] for x in scored['candidates']}
    expected = {(r['task_id'],r['sample']) for r in frozen['candidates'] if r['clean'] and r['task_id'] in SHORTLIST}
    if set(found)!=expected or len(scored['candidates'])!=len(expected):
        raise ValueError('Heldout run must cover the seven eligible normal-pass scripts')
    for row in frozen['candidates']:
        key = row['task_id'],row['sample']
        row['heldout_outcome'] = found.get(key,'clean_failed' if row['task_id'] in SHORTLIST else None)
    frozen['ranking_sha256'] = digest
    frozen['heldout_calibration'] = scored['calibration']
    (OUT/'shared_candidate_table.json').write_text(encode(frozen))
    print('Heldout outcomes', Counter(found.values()))
    for task,ranks in frozen['ranks'].items():
        candidates = [r for r in frozen['candidates'] if r['task_id']==task]
        variance = statistics.pvariance(r['e2d_deepseek'] for r in candidates)
        print(task, {method:order[0] for method,order in ranks.items()}, 'semantic variance', round(variance, 6))


if __name__=='__main__':
    main()
