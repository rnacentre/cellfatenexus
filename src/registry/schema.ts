import { z } from 'zod';

export const domains = ['state', 'regulation', 'population', 'spatial', 'phenotype'] as const;
export const levels = ['observed', 'inferred', 'reconstructed', 'predicted', 'simulated', 'illustrative'] as const;
const localized = z.object({ en: z.string().min(1), zh: z.string().min(1) });
const base = z.object({
  id: z.string().regex(/^[a-z]+\.[a-z0-9-]+$/),
  titleEn: z.string().min(1), titleZh: z.string().min(1), summary: localized,
  scientificDomains: z.array(z.enum(domains)).min(1),
  visibility: z.literal('public'),
  status: z.enum(['verified', 'brief', 'unavailable', 'pending']),
  verifiedAt: z.string().nullable(), reason: z.string().nullable(),
  sourceRefs: z.array(z.string().min(1)).min(1),
}).strict();
const link = z.url({ protocol: /^https$/ });
const edge = z.object({ from: z.string(), to: z.string(), type: z.enum(['uses', 'produces', 'describedBy', 'implementedBy', 'visualizedBy', 'depositedAs']) }).strict();
const metric = z.object({ label: localized, value: z.number().nullable(), unit: localized, scope: localized, sourceRef: z.string() }).strict();

export const entity = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('method'), inputs: localized, outputs: localized, principle: localized, limitations: localized, executionMode: z.literal('reference'), evidenceLevel: z.enum(levels) }),
  base.extend({ type: z.literal('dataset'), species: z.string().nullable(), tissue: localized, modality: localized, counts: z.array(metric), origin: z.enum(['produced', 'reused', 'unknown']), accession: z.string().nullable(), accessPolicy: z.enum(['open', 'restricted', 'unconfirmed']), landingUrl: link.nullable() }),
  base.extend({ type: z.literal('publication'), doi: z.string(), journal: z.string(), year: z.number().nullable(), fundingRole: z.enum(['first-reported', 'middle-reported']), url: link }),
  base.extend({ type: z.literal('repository'), url: link, version: z.string().nullable(), commit: z.string().nullable(), license: z.string().nullable(), docsUrl: link.nullable(), deliveryStatus: z.literal('public-repository') }),
  base.extend({ type: z.literal('scene'), mode: z.enum(['live-compute', 'precomputed', 'interactive-view', 'static-preview', 'illustrative', 'unavailable']), entryUrl: link.nullable(), requiredData: localized, provenance: localized, evidenceLevel: z.enum(levels) }),
  base.extend({ type: z.literal('evidence'), authority: localized, submissionId: z.string().nullable(), submittedAt: z.string().nullable(), receiptStatus: z.enum(['reported-complete', 'unconfirmed']), publicSummary: localized }),
  base.extend({ type: z.literal('metric'), metric }),
]);

export const registrySchema = z.object({ entities: z.array(entity), relations: z.array(edge) }).strict().superRefine(({entities, relations}, ctx) => {
  const byId = new Map(entities.map((item) => [item.id, item]));
  if (byId.size !== entities.length) ctx.addIssue({code:'custom', message:'Duplicate registry ID'});
  for (const item of entities) {
    if (!item.id.startsWith(item.type + '.')) ctx.addIssue({code:'custom', message:'ID prefix mismatch: ' + item.id});
    if ((item.verifiedAt === null || item.status !== 'verified') && !item.reason) ctx.addIssue({code:'custom', message:'Missing provenance limitation: ' + item.id});
  }
  const edgeIds=new Set<string>();
  const types = { uses:['method','dataset'], produces:['method','dataset'], describedBy:['method,dataset','publication'], implementedBy:['method,publication','repository'], visualizedBy:['method,dataset','scene'], depositedAs:['dataset,repository','evidence'] };
  for (const relation of relations) {
    const from=byId.get(relation.from), to=byId.get(relation.to);
    const key=[relation.from,relation.type,relation.to].join(':');
    if (edgeIds.has(key)) ctx.addIssue({code:'custom',message:'Duplicate edge: ' + key});
    edgeIds.add(key);
    if (!from || !to || !types[relation.type][0].split(',').includes(from.type) || to.type!==types[relation.type][1]) ctx.addIssue({code:'custom', message:'Invalid edge: ' + key});
  }
});
export type Entity = z.infer<typeof entity>;
export type Domain = typeof domains[number];
export type Language = 'zh' | 'en';
export type Localized = z.infer<typeof localized>;
