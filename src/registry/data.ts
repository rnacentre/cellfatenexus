import audit from '../../content/source-audit.json';
import { registrySchema } from './schema';
import type { Domain, Entity, Language } from './schema';

export const t = (en: string, zh: string) => ({en, zh});
const brief = 'Implementation brief §1–2, attributed to report pp. 11, 13–14 and 73–75';
const pending = 'Original report and released data slices pending.';
const base = (id: string, name: string, zh: string, domain: Domain, enText: string, zhText: string) => ({
  id, titleEn:name, titleZh:zh, summary:t(enText,zhText), scientificDomains:[domain], visibility:'public' as const,
  status:'brief' as const, verifiedAt:null, reason:pending, sourceRefs:[brief],
});
type Method = Extract<Entity, {type:'method'}>;
const method = (id: string, name: string, domain: Domain, summary: ReturnType<typeof t>, inputs: ReturnType<typeof t>, outputs: ReturnType<typeof t>, principle: ReturnType<typeof t>, limitations: ReturnType<typeof t>, evidenceLevel: Method['evidenceLevel']): Method => ({
  ...base('method.'+id,name,name,domain,summary.en,summary.zh), type:'method', inputs,outputs,principle,limitations,executionMode:'reference',evidenceLevel,
});
const methods = [
  method('superscc','SuperSCC','state',t('Resolve cell identities and atlas-scale gene modules.','解析细胞身份与图谱尺度基因模块。'),t('Single-cell expression profiles','单细胞表达谱'),t('Hierarchical cell labels and gene modules','层级分类与基因模块'),t('Hierarchical clustering across cell states and tissues.','跨细胞状态和组织的层级聚类。'),t('Clusters and modules depend on sampling and preprocessing.','聚类和模块受采样与预处理影响。'),'inferred'),
  method('captain','CAPTAIN','state',t('Predict surface protein abundance from single-cell measurements.','从单细胞观测预测表面蛋白丰度。'),t('Single-cell RNA and paired RNA–protein training resources','单细胞 RNA 与 RNA—蛋白配对训练资源'),t('Predicted protein abundance','预测蛋白丰度'),t('Learns associations between transcript and protein measurements.','学习转录和蛋白观测之间的关联。'),t('Protein predictions require experimental validation in the target context.','蛋白预测需要在目标条件下实验验证。'),'predicted'),
  method('sctfbridge','scTFBridge','regulation',t('Infer candidate transcriptional relationships from paired multi-omics.','从配对多组学推断候选转录调控关系。'),t('Single-cell RNA and chromatin accessibility','单细胞 RNA 与染色质可及性'),t('Candidate TF–RE–TG relationships','候选 TF–RE–TG 关系'),t('A generative model uses binding-motif information to constrain inference.','生成模型使用结合基序信息约束推断。'),t('Candidate associations require independent causal validation.','候选关联仍需独立因果验证。'),'inferred'),
  method('sccafd','SCCAF-D','population',t('Estimate cell-type composition with batch-aware deconvolution.','使用考虑批次差异的去卷积估计细胞类型组成。'),t('Bulk expression and cell-type references','混合表达与细胞类型参照'),t('Relative cell-type proportions','细胞类型相对比例'),t('Uses reference expression to estimate a mixture while addressing batch effects.','以参照表达估计混合比例并处理批次效应。'),t('Composition estimates do not identify transition rates.','组成估计无法确定转换速率。'),'inferred'),
  method('polyomino','Polyomino','spatial',t('Reconstruct cell-resolved spatial expression within sampled regions.','在采样区域内重构单细胞尺度空间表达。'),t('Spatial expression regions and single-cell reference','空间表达区域与单细胞参照'),t('Reconstructed cell-resolution spatial profiles','重构的细胞分辨率空间表达谱'),t('Allocates cells and expression across spatial regions.','在空间区域中分配细胞与表达。'),t('Reconstructed locations retain uncertainty from spot-level measurements.','重构位置保留点位观测的不确定性。'),'reconstructed'),
  method('spagda','SpaGDA','spatial',t('Enhance spatial expression and transfer cell-type annotations.','增强空间表达并迁移细胞类型注释。'),t('Spatial profiles and annotated reference','空间表达谱与注释参照'),t('Enhanced expression and predicted cell labels','增强表达与预测细胞标签'),t('Graph domain adaptation transfers information across data domains.','图域适应在数据域之间迁移信息。'),t('Assess transfer under tissue and platform shift before interpretation.','解读前应评估组织及平台变化对迁移结果的影响。'),'reconstructed'),
  method('scphase','scPhase','phenotype',t('Relate sample phenotypes to cell- and gene-level contributions.','将样本表型与细胞和基因层面的贡献联系起来。'),t('Single-cell profiles with sample-level phenotype labels','单细胞表达与样本级表型标签'),t('Sample predictions and ranked attributions','样本预测与归因排序'),t('Attention-enhanced learning aggregates cells to predict sample outcomes.','注意力增强学习聚合细胞以预测样本表型。'),t('Attribution is model-specific. The reported estimates are research benchmarks.','归因依赖模型。所报性能属于科研基准。'),'predicted'),
];
const metric = (en: string, zh: string, value: number, unit: ReturnType<typeof t>, scope: ReturnType<typeof t>, sourceRef = 'Implementation brief §2') => ({label:t(en,zh),value,unit,scope,sourceRef});
const paired=metric('Paired cells','配对细胞',4260545,t('cells','细胞'),t('Reported RNA–protein pairs in scT&P-4M.','scT&P-4M 报告的 RNA—蛋白配对观测。'));
const timepoints=metric('Hematopoietic timepoints','造血时间点',23,t('timepoints','时间点'),t('E8–E19 hematopoietic sub-atlas, distinct from 37 in full mdCLA.','造血子图谱 E8–E19，整体 mdCLA 为 37 个时间点。'));
const datasets: Extract<Entity,{type:'dataset'}>[] = [
  {...base('dataset.sctp4m','scT&P-4M','scT&P-4M','state','Paired single-cell transcript and protein resource.','单细胞转录与蛋白配对资源。'),type:'dataset',species:null,tissue:t('13 tissue or organ classes','13 类组织或器官'),modality:t('RNA + protein','RNA + 蛋白'),origin:'produced',accession:null,accessPolicy:'unconfirmed',landingUrl:null,
    counts:[paired,metric('Samples','样本',249,t('samples','样本'),t('Study samples','研究样本')),metric('Tissue or organ classes','组织或器官类别',13,t('classes','类别'),t('Reported categories','报告所列类别')),metric('Protein vocabulary','蛋白词表',382,t('proteins','种蛋白'),t('Vocabulary across the resource. Per-cell coverage varies.','资源整体词表，各细胞覆盖不同。'))]},
  {...base('dataset.mdcla','mdCLA hematopoietic sub-atlas','mdCLA 造血子图谱','state','Developmental reference spanning E8–E19.','覆盖 E8–E19 的发育参照。'),type:'dataset',scientificDomains:['state','population'],species:'Mus musculus',tissue:t('Embryonic hematopoiesis','胚胎造血'),modality:t('Single-cell atlas','单细胞图谱'),origin:'produced',accession:null,accessPolicy:'unconfirmed',landingUrl:null,
    counts:[timepoints,metric('Cell types','细胞类型',24,t('types','类型'),t('Hematopoietic sub-atlas','造血子图谱')),metric('Subtypes','细胞亚型',78,t('subtypes','亚型'),t('Hematopoietic sub-atlas','造血子图谱'))]},
  {...base('dataset.superscc','SuperSCC atlas collection','SuperSCC 图谱集合','state','Atlas-scale collection used for hierarchical module analysis.','用于层级模块分析的图谱级数据集合。'),type:'dataset',species:null,tissue:t('20 tissues','20 种组织'),modality:t('Single-cell RNA','单细胞 RNA'),origin:'reused',accession:null,accessPolicy:'unconfirmed',landingUrl:null,
    counts:[metric('Datasets','数据集',99,t('datasets','数据集'),t('SuperSCC analysis collection','SuperSCC 分析集合')),metric('M-level modules','M 层级模块',15,t('modules','模块'),t('Reported module hierarchy','报告的模块层级')),metric('F-level modules','F 层级模块',65,t('modules','模块'),t('Reported module hierarchy','报告的模块层级'))]},
];
const pubDomain: Record<string,Domain>={superscc:'state',captain:'state',mdcla:'state',sctfbridge:'regulation',sccafd:'population',polyomino:'spatial',spagda:'spatial',scphase:'phenotype'};
const pubNames: Record<string,string>={superscc:'SuperSCC',captain:'CAPTAIN / scT&P-4M',mdcla:'mdCLA',sctfbridge:'scTFBridge',sccafd:'SCCAF-D',polyomino:'Polyomino',spagda:'SpaGDA',scphase:'scPhase'};
const publications: Extract<Entity,{type:'publication'}>[] = Object.entries(audit.publications).map(([id,p])=>({
  ...base('publication.'+id,pubNames[id],pubNames[id],pubDomain[id],p.title ?? 'Publication metadata pending source verification.',p.title ?? '论文元数据待核验。'),
  type:'publication',doi:p.doi,journal:p.journal ?? 'Nature Communications',year:p.year,
  fundingRole:id==='mdcla'?'middle-reported':'first-reported',url:'https://doi.org/'+p.doi,
  status:p.status===200?'verified':'pending',verifiedAt:p.status===200?p.verifiedAt:null,
  reason:'Funding order comes from the implementation brief and awaits primary-source review.',
  sourceRefs:[brief,'https://api.crossref.org/works/'+p.doi],
}));
const repository: Extract<Entity,{type:'repository'}>={
  ...base('repository.spagda','shenrb / SpaGDA','shenrb / SpaGDA','spatial','Public SpaGDA repository and documentation.','SpaGDA 公开代码与文档。'),
  type:'repository',url:audit.repository.url!,version:audit.repository.release,commit:audit.repository.commit,license:audit.repository.license,docsUrl:audit.repository.readme,
  deliveryStatus:'public-repository',status:'verified',verifiedAt:audit.repository.verifiedAt,reason:null,sourceRefs:['https://api.github.com/repos/shenrb/SpaGDA'],
};
const code = audit.captainRepository;
const captainCode: Extract<Entity,{type:'repository'}>={
  ...base('repository.captain','iamjiboya / CAPTAIN','iamjiboya / CAPTAIN','state','Public CAPTAIN repository cited by the paper.','论文所列 CAPTAIN 公开代码。'),
  type:'repository',url:code.url,version:code.release,commit:code.commit,license:code.license,docsUrl:code.readme,
  deliveryStatus:'public-repository',status:'verified',verifiedAt:code.verifiedAt,reason:null,sourceRefs:['https://api.github.com/repos/iamjiboya/CAPTAIN','https://doi.org/10.1038/s41467-026-72882-y'],
};
type Scene=Extract<Entity,{type:'scene'}>;
export const platformUrl='https://visual-simulation-platform.app.bio-it.tech/';
export const platformStatus=audit.platform.status;
const scene=(id:string,en:string,zh:string,d:Domain,summary:ReturnType<typeof t>,requiredData:ReturnType<typeof t>,mode:Scene['mode'],evidenceLevel:Scene['evidenceLevel'],entryUrl:string|null=null):Scene=>({
  ...base('scene.'+id,en,zh,d,summary.en,summary.zh), type:'scene',mode,evidenceLevel,entryUrl,requiredData,
  provenance:entryUrl?t('External platform · homepage checked by HTTPS GET','既有平台 · HTTPS GET 核验首页'):t('Local evidence registry','本地证据注册表'),
  ...(entryUrl?{status:(platformStatus===200?'verified':'unavailable') as Scene['status'],verifiedAt:audit.platform.verifiedAt,reason:'Deep links and embedding policy are unverified.',sourceRefs:[platformUrl,brief]}:{})
});
const scenes=[
  scene('cell-state','Cell State','细胞状态','state',t('Inspect how state categories relate in a schematic landscape.','在概念景观中查看状态类别的关系。'),t('Released UMAP coordinates and expression needed for measured view','实测视图需要已公开 UMAP 坐标与表达'), 'illustrative','illustrative'),
  scene('development','Developmental Dynamics','发育动态','population',t('Review the reported scope of the E8–E19 hematopoietic reference.','查看 E8–E19 造血参照的报告范围。'),t('23 verified sample timestamps and cell-type counts','23 个核验采样时间点及类型计数'),'static-preview','observed'),
  scene('regulation','Regulatory Evidence','调控证据','regulation',t('Inspect a schematic transcription factor, regulatory element and target gene relationship.','查看转录因子、调控元件与靶基因的概念关系。'),t('Released candidate edges with scores and cell-type provenance','已公开的带得分和类型来源的候选边'),'illustrative','illustrative'),
  scene('population','Population Mixture','群体组成','population',t('Change synthetic component proportions and inspect the predicted mixture.','调整合成组分比例并查看混合表达。'),t('Built-in deterministic synthetic fixture','内置确定性合成样例'),'illustrative','simulated'),
  scene('spatial','Spatial Transcriptomics','空间转录组','spatial',t('Open the existing visualization platform independently, when available.','既有可视化平台可用时可独立打开。'),t('Verified deep link and released spatial layers','经核验的深链接和公开空间图层'),'unavailable','reconstructed',platformUrl),
  scene('perturbation','Perturbation Replay','扰动结果回放','spatial',t('Reserve a playback for the published computational result after source review.','已计算结果的发布来源核验后可用于回放。'),t('Approved precomputed result and provenance','经批准的预计算结果及来源'),'unavailable','predicted'),
  scene('phenotype','Phenotype Attribution','表型归因','phenotype',t('Read the reported benchmark values and their evaluation settings.','查看报告性能指标与评价条件。'),t('Released ROC and attribution arrays for interactive exploration','交互探索需要公开 ROC 与归因数据'),'static-preview','predicted'),
  scene('imaging','3D Imaging','三维影像','spatial',t('Check the existing platform for authenticated imaging entry when service resumes.','服务恢复后核验既有平台的影像入口。'),t('Verified dataset link, registered image layers and licensed screenshot','已核验的数据入口、配准图层及合规预览'),'unavailable','observed',platformUrl),
  scene('protein-prediction','Protein Prediction','蛋白预测','state',t('Review CAPTAIN inputs, outputs and associated reference data.','查看 CAPTAIN 输入、输出与关联参照数据。'),t('Approved precomputed prediction slice','经批准的预计算预测切片'),'static-preview','predicted'),
];
const evidence:Extract<Entity,{type:'evidence'}>[]=[
  {...base('evidence.data-deposit','Data submission','数据资源汇交','state','Deposit reported complete by the project owner. Receipt pending import.','项目方确认数据汇交已完成，凭证待导入。'),type:'evidence',status:'pending',authority:t('National Genomics Data Center · name to verify against receipt','国家生物信息中心（以凭证正式名称为准）'),submissionId:null,submittedAt:null,receiptStatus:'reported-complete',publicSummary:t('Completion is user-reported. The accession and acceptance date await the original receipt.','完成状态由用户确认，汇交编号和接收日期待原始凭证核验。')},
  {...base('evidence.code-delivery','BioC code delivery','BioC 软件交付','spatial','Delivery record and platform identity pending.','交付记录与平台身份待核验。'),type:'evidence',status:'pending',authority:t('BioC · official platform name pending','BioC（平台正式名称待核实）'),submissionId:null,submittedAt:null,receiptStatus:'unconfirmed',publicSummary:t('Repository availability and formal submission are recorded separately.','公开代码可用性与正式汇交状态分别记录。')},
];
const relations=[
  ...methods.map(({id})=>({from:id,to:id.replace('method.','publication.'),type:'describedBy'})),
  {from:'method.captain',to:'repository.captain',type:'implementedBy'}, {from:'publication.captain',to:'repository.captain',type:'implementedBy'}, {from:'method.captain',to:'dataset.sctp4m',type:'uses'}, {from:'method.superscc',to:'dataset.superscc',type:'uses'},
  {from:'dataset.sctp4m',to:'publication.captain',type:'describedBy'}, {from:'dataset.mdcla',to:'publication.mdcla',type:'describedBy'},
  {from:'dataset.superscc',to:'publication.superscc',type:'describedBy'}, {from:'method.spagda',to:'repository.spagda',type:'implementedBy'},
  ...([['superscc','cell-state'],['captain','protein-prediction'],['sctfbridge','regulation'],['sccafd','population'],['polyomino','spatial'],['spagda','spatial'],['spagda','perturbation'],['scphase','phenotype']].map(([m,s])=>({from:'method.'+m,to:'scene.'+s,type:'visualizedBy'}))),
  {from:'dataset.mdcla',to:'scene.development',type:'visualizedBy'},
];
export const registry=registrySchema.parse({entities:[...methods,...datasets,...publications,repository,captainCode,...scenes,...evidence,
  {...base('metric.paired-cells','Paired cells','配对细胞','state',paired.scope.en,paired.scope.zh),type:'metric',metric:paired},
  {...base('metric.timepoints','Hematopoietic timepoints','造血时间点','population',timepoints.scope.en,timepoints.scope.zh),type:'metric',metric:timepoints},
],relations});
export const all = <K extends Entity['type']>(type:K) => registry.entities.filter((item):item is Extract<Entity,{type:K}>=>item.type===type);
export const find = (id:string) => registry.entities.find((item)=>item.id===id);
export const related = (id:string) => registry.relations.flatMap((rel)=>rel.from===id?[find(rel.to)!]:rel.to===id?[find(rel.from)!]:[]);
export const label=(item:Entity,lang:Language)=>lang==='en'?item.titleEn:item.titleZh;
export const phenotypes=[
  metric('COVID-19 mean AUC','COVID-19 平均 AUC',.895,t('AUC','AUC'),t('Leave-one-cohort-out validation','留一队列验证'),'Implementation brief §6'),
  metric('Age, internal PCC','年龄，内部 PCC',.870,t('PCC','PCC'),t('Internal evaluation','内部评价'),'Implementation brief §6'),
  metric('Age, independent PCC','年龄，独立 PCC',.60,t('PCC','PCC'),t('Independent sample of 17','独立 17 样本外部评价'),'Implementation brief §6'),
];
