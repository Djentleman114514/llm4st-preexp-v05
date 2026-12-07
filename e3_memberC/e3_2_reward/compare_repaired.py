"""Compare the frozen original pool with a separate pool of final repair versions."""
import argparse
import json
from pathlib import Path

from candidate_table import OUT, ROOT, SHORTLIST, WEIGHTS


def read(path):
    return json.loads(path.read_text())


def classify_reward(raw, version):
    items=raw.get(version['sha256'][:16])
    if not items or len(items['results'])!=1:
        raise ValueError('Missing one-round reward replay for the eligible repair')
    result=items['results'][0]
    if result['status']=='passed':
        return False
    line=result['line']
    source=(ROOT/version['path']).read_text().splitlines()
    evidence=result['message']
    if not line or not 1<=line<=len(source):
        raise ValueError('No target assertion for the reward replay')
    anchor=source[line-1]
    if version['task_id']=='AN-E06':
        target='expect(rows).toHaveLength(1)' in anchor and all(
            marker in evidence for marker in ('Expected length: 1','Received length: 2'))
    elif version['task_id']=='BS-E01':
        target='expect(t1WithoutTarget).toEqual(t0)' in anchor and 'toEqual(expected)' in evidence
    else:
        raise ValueError('Unsupported additional reward replay')
    if not target:
        raise ValueError(f"Non-target failure for repair {version['path']}")
    return True


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--trace',required=True,type=Path)
    parser.add_argument('--credit',required=True,type=Path)
    parser.add_argument('--reward',required=True,type=Path)
    args=parser.parse_args()
    frozen=read(OUT/'shared_candidate_table.json')
    trace=read(args.trace)
    credit=read(args.credit)
    if credit['model']!='deepseek-flash' or credit['method']!='E2-D':
        raise ValueError('Expanded pool requires comparable DeepSeek E2-D scores')
    scores={(item['task_id'],item['script_sha256']):item['score'] for item in credit['scores']}
    reward={row['name']:row for row in read(args.reward)}
    final={(row['script_id'],row['group']):row for row in trace['rounds']}
    originals=[{**row,'candidate_id':f"{row['task_id']}-{row['sample']:02}",'origin':'original'}
               for row in frozen['candidates']]
    repaired=[]
    for (case,group),version in sorted(final.items()):
        task=version['task_id']
        semantic=scores[(task,version['sha256'])]
        clean=version['outcome']=='passed'
        hit=None
        if task in SHORTLIST:
            hit=classify_reward(reward,version) if clean else False
        row={'task_id':task,'candidate_id':f'{case}__{group}__r{version["round"]}',
             'origin':'repair','script':version['path'],'script_sha256':version['sha256'],
             'clean':clean,'e2d_deepseek':semantic,'reward_strict_hit':hit,'heldout_outcome':None}
        row['scores']={method:round(a*clean+b*semantic+c*bool(hit),8)
                       for method,(a,b,c) in WEIGHTS.items() if task in SHORTLIST or not c}
        repaired.append(row)
    summaries={}
    for task in sorted({row['task_id'] for row in originals+repaired}):
        base=[row for row in originals if row['task_id']==task]
        candidates=[row for row in originals+repaired if row['task_id']==task]
        selected={}
        for method in candidates[0]['scores']:
            new=max((row for row in candidates if method in row['scores']),key=lambda row:row['scores'][method])
            old=max((row for row in base if method in row['scores']),key=lambda row:row['scores'][method],default=None)
            selected[method]={'original':old['candidate_id'] if old else None,
                              'expanded':new['candidate_id'],'expanded_clean':new['clean']}
        summaries[task]={'candidates':len(candidates),'repaired':sum(row['origin']=='repair' for row in candidates),
                         'selected':selected}
    result={'original_ranking_sha256':frozen['ranking_sha256'],
            'tie_break':'original candidates first by sample number, then repairs by source ID and group',
            'original_count':len(originals),'repair_count':len(repaired),'tasks':summaries,
            'repair_candidates':repaired}
    (OUT/'expanded_candidate_comparison.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(len(repaired),'final repair scripts joined; original holdout table untouched')


if __name__=='__main__':
    main()
