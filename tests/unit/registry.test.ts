import assert from 'node:assert/strict';
import { test } from 'node:test';
import { all, registry, related } from '../../src/registry/data';
import { registrySchema } from '../../src/registry/schema';

test('rejects duplicate IDs, dangling references and non-public fields',()=>{
  assert.equal(registrySchema.safeParse({...registry,entities:[...registry.entities,registry.entities[0]]}).success,false);
  assert.equal(registrySchema.safeParse({...registry,relations:[...registry.relations,{from:'method.captain',to:'dataset.missing',type:'uses'}]}).success,false);
  const unsafe={...registry.entities[0],privateFileRef:'private/proof.pdf'};
  assert.equal(registrySchema.safeParse({...registry,entities:[unsafe,...registry.entities.slice(1)]}).success,false);
});
test('supports bidirectional CAPTAIN and scT&P-4M navigation',()=>{
  assert.ok(related('method.captain').some(x=>x.id==='dataset.sctp4m'));
  assert.ok(related('dataset.sctp4m').some(x=>x.id==='method.captain'));
  assert.ok(all('scene').filter(x=>x.mode==='unavailable').every(x=>x.reason));
});
