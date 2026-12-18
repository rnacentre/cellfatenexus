import { ArrowUpRight, FileArchive } from 'lucide-react';
import { usePreferences } from '../app/context';

export const softwareDepositsPath = '/software-deposits';

const records = [
  { name: 'SCCAF-D', accession: 'BT008168' },
  { name: 'scTFBridge', accession: 'BT008205', routeId: '8205' },
  { name: 'CAPTAIN', accession: 'BT008174' },
  { name: 'SuperSCC', accession: 'BT008208' },
  { name: 'Polyomino', accession: 'BT008181' },
  { name: 'SpaGDA', accession: 'BT008171' },
  { name: 'VSP', nameZh: '仿真可视化平台（VSP）', accession: 'BT008178', routeId: '8178' },
  { name: 'scPhase', accession: 'BT008207' },
];

export function SoftwareDeposits() {
  const { say } = usePreferences();
  return <>
    <header className="intro">
      <div className="eyebrow"><FileArchive size={16} aria-hidden="true"/> BioCode</div>
      <h1>{say('Software Deposits', '软件汇交')}</h1>
      <p>{say(
        'Browse the project’s software records in BioCode at the National Genomics Data Center (NGDC).',
        '查看项目软件在国家生物信息中心 BioCode 的登记记录。',
      )}</p>
    </header>
    <ul className="deposit-list" aria-label={say('BioCode software records', 'BioCode 软件记录')}>
      {records.map(({ name, nameZh, accession, routeId }) => (
        <li key={accession}>
          <a
            className="panel deposit-record"
            href={`https://ngdc.cncb.ac.cn/biocode/tool/${routeId ?? accession}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="deposit-name">{say(name, nameZh ?? name)}</span>
            <span className="deposit-accession">{accession}</span>
            <ArrowUpRight size={18} aria-hidden="true"/>
          </a>
        </li>
      ))}
    </ul>
  </>;
}
