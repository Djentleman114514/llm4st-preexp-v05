"""Export one validated run record for each model repair call."""
import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT/'e2_memberB/evaluator'))
from llm_client import estimate_cost_cny, normalize_usage  # noqa: E402
from schema_validator import validate_run_record  # noqa: E402


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    trace = json.loads((HERE/'trajectories.json').read_text())
    records = []
    for row in trace['rounds']:
        gen = row['generation']
        usage = normalize_usage(gen.get('usage'), gen.get('wall_ms',0))
        model = gen.get('model','qwen3-coder-flash')
        record = {
            'exp_id':'E3.1', 'task_id':row['task_id'], 'group':row['group'],
            'run_id':f"E3.1-sprint-{row['script_id']}-{row['group']}-r{row['round']}",
            'model':model, 'thinking_mode':'off', **usage,
            'syntax_valid':row['syntax_valid'],
            'replay_clean_pass':row['outcome']=='passed' if row['results'] else None,
            'replay_clean_runs':len(row['results']),
            'cost_cny':estimate_cost_cny(model,usage),
            'timestamp_utc':datetime.now(timezone.utc).isoformat(timespec='seconds'),
        }
        if row.get('path'):
            record['script_path'] = row['path']
        errors=validate_run_record(record)
        if errors:
            raise ValueError(errors)
        records.append(record)
    if len(records)!=8 or len({r['run_id'] for r in records})!=8:
        raise ValueError('Expected eight unique paired repair records')
    (HERE/'run_record.jsonl').write_text(''.join(json.dumps(r,ensure_ascii=False)+'\n' for r in records))


if __name__=='__main__':
    main()
