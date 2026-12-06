import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function benchmarkCommentVariant(environmentDir) {
  const benchmark = resolve(environmentDir, '../..');
  const template = readFileSync(resolve(benchmark, 'runtime/bug_injector.js'), 'utf8');
  const source = readFileSync(resolve(benchmark, 'bookstack/bugs/comment.js'), 'utf8');
  const markers = name => source.match(new RegExp(`// BEGIN ${name}\\s*([\\s\\S]*?)\\s*// END ${name}`))?.[1];
  const condition = markers('isConditionMet');
  const action = markers('onConditionMet');
  if (!condition || !action) throw new Error('Invalid upstream BookStack comment fixture');
  return template
    .replace('const isConditionMet = () => {};', () => condition)
    .replace('const onConditionMet = () => {};', () => action)
    .replace('{{INJECTOR_KIND}}', 'bug');
}
