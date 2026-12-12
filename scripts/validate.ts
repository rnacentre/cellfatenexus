import assert from 'node:assert/strict';
import { all, registry, related } from '../src/registry/data';
assert.equal(all('method').length,7);
assert.equal(all('publication').length,8);
assert.equal(new Set(all('publication').map(x=>x.doi)).size,8);
for (const row of all('dataset')) for (const metric of row.counts) assert.ok(metric.sourceRef && metric.scope.zh && metric.unit.zh);
for (const row of all('method')) assert.ok(related(row.id).some(x=>x.type==='publication'),row.id);
console.log(`Validated ${registry.entities.length} public records and ${registry.relations.length} typed relations.`);
