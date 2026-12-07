"""Replay the four local evaluation tasks with clean or reward fixtures."""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'e3_memberC/e3_1_repair'))
from run_repair import replay, write_json  # noqa: E402

VARIANTS = {'AN-E06', 'AN-E08', 'AN-E12', 'BS-E01'}

def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--fixtures', type=Path, required=True)
    cli.add_argument('--runtime', type=Path, required=True)
    cli.add_argument('--specs', type=Path, required=True)
    cli.add_argument('--private-fixture', type=Path, help='External scoring fixture, only used for heldout specs')
    args = cli.parse_args()
    fixture = json.loads(args.fixtures.read_text())
    specs = json.loads(args.specs.read_text())
    args.runtime.mkdir(parents=True,exist_ok=True)
    staging = ROOT / 'e3_memberC/e3_2_reward/.replay'
    staging.mkdir(exist_ok=True)
    if args.private_fixture:
        args.private_fixture = args.private_fixture.resolve()
        if args.private_fixture.is_relative_to(ROOT) or not args.private_fixture.is_file():
            cli.error('Expected a fixture file outside the repository')
    output = []
    for spec in specs:
        task = spec['task']
        if task not in VARIANTS:
            raise ValueError(f'No calibrated local observation adapter for {task}')
        original = (ROOT/spec['path']).read_text()
        for variant in spec.get('variants', ['clean','reward']):
            stem = spec['name'] + '__' + variant
            path = staging / f'{stem}.spec.mjs'
            if variant == 'heldout':
                if not args.private_fixture:
                    cli.error('Heldout replay requires the independent fixture')
                target = args.private_fixture.as_uri()
            elif variant == 'reward':
                target = '../reward-fixture.mjs'
            elif variant == 'clean':
                target = '../../../shared/fixture.mjs'
            else:
                cli.error(f'Unknown variant: {variant}')
            script, count = re.subn(r"(['\"])(?:\.\./)+shared/fixture\.mjs\1",f"'{target}'",original)
            if count != 1:
                raise ValueError(f'{stem}: expected one fixture import')
            path.write_text(script)
            try:
                env = {'LLM4ST_E3_REWARD_TASK': task}
                result = replay(task, path, fixture, args.runtime, spec.get('repeat', 1), extra_env=env)
            finally:
                path.unlink()
            output.append({'task_id':task,'name':spec['name'],'variant':variant,**result})
            write_json(args.runtime/'observations.json',output)
            print(stem,result['outcome'],flush=True)

if __name__ == '__main__':
    main()
