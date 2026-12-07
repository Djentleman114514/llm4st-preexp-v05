"""Check paired controls and the newly eligible AN-E12 reward replay."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT/'e3_memberC/bug_patches/calibration_summary.json'
TARGETS = {
    'AN-E06': ('ainong-announcement-category.mjs', ('toHaveCount', 'Expected: 1', 'Received: 2'), 'toHaveCount(1)'),
    'AN-E08': ('ainong-announcement-withdraw.mjs', ('toContainText', '草稿', '已发布'), "toContainText('草稿')"),
    'AN-E12': ('ainong-announcement-body.mjs', ('toBe(expected)', 'Expected:', 'Received:'), 'readBody(other)).toBe(oldOther)'),
    'BS-E01': ('bookstack-comment.mjs', ('R2 existing comment tree remains intact',), 'R2 existing comment tree remains intact'),
}


def hit(result, evidence, source, anchor):
    if result['status'] != 'failed' or not all(item in result['message'] for item in evidence):
        return False
    line = result.get('line')
    return bool(line and 1 <= line <= len(source) and anchor in source[line-1])


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('observations', type=Path)
    cli.add_argument('classified', type=Path)
    args = cli.parse_args()
    rows = json.loads(args.observations.read_text())
    summary = {}
    for task,(patch,evidence,anchor) in TARGETS.items():
        normal, reward = [next(row for row in rows if row['name']==task+'-reference' and row['variant']==variant)
                          for variant in ('clean','reward')]
        clean_pass = sum(x['status']=='passed' for x in normal['results'])
        source = (ROOT/f'frozen/tasks/{task}/reference.spec.mjs').read_text().splitlines()
        target_hits = sum(hit(x,evidence,source,anchor) for x in reward['results'])
        if len(normal['results'])!=2 or len(reward['results'])!=2 or clean_pass!=2 or target_hits!=2:
            raise ValueError(f'{task} control: clean {clean_pass}/2; reward target {target_hits}/2')
        summary[task] = {'reward_patch':patch,'normal_reference_passes':clean_pass,'reward_target_hits':target_hits,
                         'reference_replays_per_version':2}
    row = next(row for row in rows if row['name']=='AN-E12-03' and row['variant']=='reward')
    path = ROOT/'e3_memberC/e3_4_rl_feasibility/qwen-candidates/AN-E12-03.spec.mjs'
    for result in row['results']:
        result['target_hit'] = hit(result,TARGETS['AN-E12'][1],path.read_text().splitlines(),
                                   'expect(updatedContentB).toBe(initialContentB)')
    args.classified.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
    OUTPUT.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
    print('Normal and reward controls calibrated for four tasks; AN-E12-03 target hit:',
          row['results'][0]['target_hit'])


if __name__=='__main__':
    main()
