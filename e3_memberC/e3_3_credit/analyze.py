"""Measure per-round score changes and localize changed AST evidence."""
import argparse
import difflib
import json
import statistics
import subprocess
from collections import Counter
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]


def read(path):
    return json.loads(path.read_text())


def score_path(folder,row):
    return folder/f"{row['task_id']}-{row['sha256']}.json"


def changed_lines(old,new):
    matcher=difflib.SequenceMatcher(None,old.splitlines(),new.splitlines(),autojunk=False)
    old_lines,new_lines=set(),set()
    for tag,a,b,c,d in matcher.get_opcodes():
        if tag!='equal':
            old_lines.update(range(a+1,b+1))
            new_lines.update(range(c+1,d+1))
    return old_lines,new_lines


def fragments(row,lines,score):
    path=ROOT/row['path']
    output=subprocess.check_output(['node',ROOT/'e2_memberB/evaluator/ast_slicer.mjs',path])
    parsed=json.loads(output)
    evidence=[(unit['unit_id'],unit['status'],span) for unit in score['unit_results']
              for span in unit['fragment_spans']]
    result=[]
    for fragment in parsed['fragments']:
        start,end=fragment['start_line'],fragment['end_line']
        if not any(n in lines for n in range(start,end+1)):
            continue
        units=[{'unit':unit,'status':status} for unit,status,span in evidence
               if span['start_line']<=end and span['end_line']>=start]
        result.append({'fragment_id':fragment['fragment_id'],'role':fragment['role'],
                       'start_line':start,'end_line':end,'semantic_evidence':units})
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--trace',required=True,type=Path)
    parser.add_argument('--scores',required=True,type=Path)
    parser.add_argument('--output',required=True,type=Path)
    args=parser.parse_args()
    trace=read(args.trace)
    baseline={row['script_id']:row for row in trace['baseline']}
    latest={(row['script_id'],row['group']):row for row in trace['rounds']}
    previous={}
    transitions=[]
    for row in trace['rounds']:
        key=row['script_id'],row['group']
        prior=previous.get(key,baseline[key[0]])
        earlier,later=[read(score_path(args.scores,version)) for version in (prior,row)]
        assert earlier['model']==later['model']=='deepseek-flash'
        assert earlier['method']==later['method']=='E2-D'
        clean_before=prior['outcome']=='passed'
        clean_after=row['outcome']=='passed'
        old,new=[(ROOT/item['path']).read_text() for item in (prior,row)]
        old_lines,new_lines=changed_lines(old,new)
        transitions.append({
            'script_id':key[0],'group':key[1],'task_id':row['task_id'],'round':row['round'],
            'before':prior['path'],'after':row['path'],'sha256':row['sha256'],
            'clean_before':clean_before,'clean_after':clean_after,
            'score_before':earlier['overall_semantic_score'],'score_after':later['overall_semantic_score'],
            'terminal_clean':latest[key]['outcome']=='passed','clean_delta':int(clean_after)-int(clean_before),
            'semantic_delta':round(later['overall_semantic_score']-earlier['overall_semantic_score'],6),
            'changed_before':fragments(prior,old_lines,earlier),
            'changed_after':fragments(row,new_lines,later),
        })
        previous[key]=row
    counts=Counter('positive' if x['semantic_delta']>0 else 'negative' if x['semantic_delta']<0 else 'zero'
                   for x in transitions)
    files=sorted({score_path(args.scores,r) for r in [*trace['baseline'],*trace['rounds']]})
    scores=[]
    for path in files:
        data=read(path)
        scores.append({
            'task_id':data['task_id'],'script_sha256':path.stem.rsplit('-',1)[-1],
            'score':data['overall_semantic_score'],'has_deviation':data['has_deviation'],
            'slicing_missed_warning':data['slicing_missed_warning'],'usage':data['usage'],
        })
    result={'model':'deepseek-flash','method':'E2-D','thinking':'off','scores':scores,
            'semantic_delta_counts':dict(counts),
            'mean_semantic_delta':round(statistics.mean(x['semantic_delta'] for x in transitions),6),
            'changes_with_semantic_evidence':sum(any(p['semantic_evidence'] for p in x['changed_after']) for x in transitions),
            'transitions':transitions}
    assert len(transitions)==len(trace['rounds'])
    args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(len(transitions),'transitions',dict(counts),'mean',result['mean_semantic_delta'],flush=True)


if __name__=='__main__':
    main()
