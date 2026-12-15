/* eslint-disable react/no-array-index-key */
import React, { useMemo } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

const features = [
  {
    icon: 'linked',
    title: 'Linked views',
    description: 'Hover a cell anywhere - every panel updates.',
  },
  {
    icon: 'grid',
    title: 'Spatial + omics',
    description: 'OME-TIFF, OME-Zarr, AnnData, MuData, SpatialData.',
  },
  {
    icon: 'braces',
    title: 'Configurable',
    description: 'JSON schema, Python & R bindings.',
  },
  {
    icon: 'bolt',
    title: 'Runs in browser',
    description: 'No server. Stream from S3 / HTTPS.',
  },
];

const examples = [
  ['human-lymph-node-10x-visium', 'Human Lymph Node - Visium', 'spatial transcriptomics with linked tissue context', 'human-lymph-node-10x-visium.png'],
  ['codeluppi-2018', 'osmFISH - Brain', 'spatial transcriptomics with image overlay', 'codeluppi-2018.png'],
  ['jain-2024', '3D Tissue Atlas', 'volumetric tissue views with mesh context', 'jain-2024.png'],
];

const heroPrimaryPoints = [
  { x: '20%', y: '18%', c: 'var(--paper-viz-1)' },
  { x: '23%', y: '23%', c: 'var(--paper-viz-1)' },
  { x: '26%', y: '28%', c: 'var(--paper-viz-1)' },
  { x: '18%', y: '31%', c: 'var(--paper-viz-1)' },
  { x: '30%', y: '24%', c: 'var(--paper-viz-1)' },
  { x: '57%', y: '25%', c: 'var(--paper-viz-2)' },
  { x: '61%', y: '30%', c: 'var(--paper-viz-2)' },
  { x: '65%', y: '35%', c: 'var(--paper-viz-2)' },
  { x: '69%', y: '28%', c: 'var(--paper-viz-2)' },
  { x: '72%', y: '33%', c: 'var(--paper-viz-2)' },
  { x: '34%', y: '58%', c: 'var(--paper-viz-3)' },
  { x: '38%', y: '62%', c: 'var(--paper-viz-3)' },
  { x: '42%', y: '67%', c: 'var(--paper-viz-3)' },
  { x: '46%', y: '60%', c: 'var(--paper-viz-3)' },
  { x: '48%', y: '65%', c: 'var(--paper-viz-3)' },
  { x: '63%', y: '69%', c: 'var(--paper-viz-4)' },
  { x: '67%', y: '72%', c: 'var(--paper-viz-4)' },
  { x: '71%', y: '65%', c: 'var(--paper-viz-4)' },
  { x: '75%', y: '60%', c: 'var(--paper-viz-4)' },
  { x: '78%', y: '67%', c: 'var(--paper-viz-4)' },
  { x: '24%', y: '74%', c: 'var(--paper-viz-5)' },
  { x: '28%', y: '79%', c: 'var(--paper-viz-5)' },
  { x: '33%', y: '83%', c: 'var(--paper-viz-5)' },
  { x: '37%', y: '76%', c: 'var(--paper-viz-5)' },
  { x: '22%', y: '85%', c: 'var(--paper-viz-5)' },
];

const heroSecondaryPoints = [
  { x: '22%', y: '18%', c: 'var(--paper-viz-1)' },
  { x: '27%', y: '22%', c: 'var(--paper-viz-1)' },
  { x: '32%', y: '14%', c: 'var(--paper-viz-1)' },
  { x: '58%', y: '22%', c: 'var(--paper-viz-2)' },
  { x: '64%', y: '17%', c: 'var(--paper-viz-2)' },
  { x: '71%', y: '27%', c: 'var(--paper-viz-2)' },
  { x: '38%', y: '55%', c: 'var(--paper-viz-3)' },
  { x: '44%', y: '50%', c: 'var(--paper-viz-3)' },
  { x: '49%', y: '58%', c: 'var(--paper-viz-3)' },
  { x: '25%', y: '75%', c: 'var(--paper-viz-5)' },
  { x: '33%', y: '82%', c: 'var(--paper-viz-5)' },
  { x: '42%', y: '77%', c: 'var(--paper-viz-5)' },
  { x: '69%', y: '72%', c: 'var(--paper-viz-4)' },
  { x: '75%', y: '68%', c: 'var(--paper-viz-4)' },
  { x: '80%', y: '76%', c: 'var(--paper-viz-4)' },
];

const heatmapPalette = [
  '#241630',
  '#3b2148',
  '#5a2d6b',
  '#7a357d',
  '#a93c8b',
  '#d94da1',
  '#f26db3',
];

const heatmapCells = Array.from({ length: 96 }, (_, index) => {
  const row = Math.floor(index / 12);
  const col = index % 12;
  return heatmapPalette[(row * 3 + col * 2 + index) % heatmapPalette.length];
});

function FeatureIcon({ icon }) {
  if (icon === 'linked') {
    return (
      <span className={styles.featureIconLinked} aria-hidden="true">
        <span />
        <span />
      </span>
    );
  }

  if (icon === 'grid') {
    return (
      <span className={styles.featureIconGrid} aria-hidden="true">
        {Array.from({ length: 9 }).map((_, index) => (
          <span key={index} />
        ))}
      </span>
    );
  }

  if (icon === 'braces') {
    return <span className={styles.featureIconText} aria-hidden="true">{'{}'}</span>;
  }

  return <span className={styles.featureIconText} aria-hidden="true">⚡</span>;
}

function FeatureCard({ icon, title, description }) {
  return (
    <article className={styles.featureCard}>
      <FeatureIcon icon={icon} />
      <div>
        <h3 className={styles.featureTitle}>{title}</h3>
        <p className={styles.featureDescription}>{description}</p>
      </div>
    </article>
  );
}

function ScatterPanel({ points, className }) {
  return (
    <div className={`${styles.vizPanel} ${className}`}>
      {points.map((point, index) => (
        <span
          key={`${point.x}-${point.y}-${index}`}
          className={styles.vizDot}
          style={{ left: point.x, top: point.y, background: point.c }}
        />
      ))}
    </div>
  );
}

function HeatmapPanel() {
  return (
    <div className={`${styles.vizPanel} ${styles.vizHeatmap}`}>
      <div className={styles.heatmapGrid}>
        {heatmapCells.map((color, index) => (
          <span key={index} className={styles.heatmapCell} style={{ background: color }} />
        ))}
      </div>
    </div>
  );
}

function ExampleCard({
  id,
  title,
  description,
  image,
}) {
  const imageSrc = useBaseUrl(`/img/examples/light/${image}`);
  const href = useBaseUrl(`/#?dataset=${id}`);

  return (
    <a className={styles.exampleCard} href={href}>
      <img src={imageSrc} alt={title} className={styles.exampleCardImage} loading="lazy" />
      <div className={styles.exampleCardContent}>
        <span className={styles.exampleCardBadge}>Example</span>
        <h3 className={styles.exampleCardTitle}>{title}</h3>
        <p className={styles.exampleCardDescription}>{description}</p>
      </div>
    </a>
  );
}

export default function Home() {
  const examplesUrl = useBaseUrl('/examples/');
  const docsUrl = useBaseUrl('/docs/');
  const appUrl = useBaseUrl('/#?edit=true');
  const featuredExamples = useMemo(() => examples, []);

  return (
    <div className={styles.pageRoot}>
      <main>
        <section className={styles.heroSection}>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={styles.heroBadge}>Nature Methods - 2025</span>
              <h1 className={styles.heroTitle}>
                Explore spatial
                <br />
                single-cell
                <br />
                experiments -
                <br />
                together, in one
                <br />
                view.
              </h1>
              <p className={styles.heroText}>
                A visual integration tool for multimodal, spatially resolved data. Pan a
                tissue slice while it lights up your scatterplot, heatmap, and gene
                expression panels - all linked, all in the browser.
              </p>
              <div className={styles.heroActions}>
                <a href={appUrl} className={styles.primaryAction}>Open the app -&gt;</a>
                <a href={examplesUrl} className={styles.secondaryAction}>Browse 40+ examples</a>
              </div>
              <div className={styles.heroMeta}>
                <a href="https://github.com/vitessce/vitessce" className={styles.metaLink}>* 1.4k on GitHub</a>
                <span>- MIT licensed</span>
                <span>- Used by HuBMAP, HCA, CZI</span>
              </div>
            </div>

            <div className={styles.heroVisual}>
              <div className={styles.heroVisualGrid}>
                <ScatterPanel points={heroPrimaryPoints} className={styles.heroVisualPrimary} />
                <ScatterPanel points={heroSecondaryPoints} className={styles.heroVisualSecondary} />
                <HeatmapPanel />
              </div>
              <span className={styles.heroStamp}>linked!</span>
            </div>
          </div>
        </section>

        <section className={styles.featureSection}>
          <div className={styles.featureGrid}>
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>
        </section>

        <section className={styles.splitSection}>
          <div className={styles.splitCopy}>
            <span className={styles.eyebrow}>Configure once</span>
            <h2 className={styles.sectionTitle}>A view config is just JSON.</h2>
            <p className={styles.sectionText}>
              Describe datasets, coordination, and layout in a single schema.
              Generate it from Python or R, or edit it directly in the embedded editor.
            </p>
            <div className={styles.inlineActions}>
              <a href={docsUrl} className={styles.secondaryAction}>Read the schema</a>
              <a href={appUrl} className={styles.secondaryAction}>Open editor</a>
            </div>
          </div>
          <div className={styles.codePanel}>
            <div>{'// view.json'}</div>
            <div><span>{'"datasets"'}</span>: [{'{'} <em>{'"uid"'}</em>: <strong>{'"melanoma"'}</strong> {'}'}],</div>
            <div><span>{'"coordinationSpace"'}</span>: {'{'} ... {'}'},</div>
            <div><span>{'"layout"'}</span>: [</div>
            <div className={styles.codeIndent}>{'{'} <em>{'"component"'}</em>: <strong>{'"spatial"'}</strong>, x: 0, y: 0, w: 6, h: 6 {'}'},</div>
            <div className={styles.codeIndent}>{'{'} <em>{'"component"'}</em>: <strong>{'"scatterplot"'}</strong>, x: 6, y: 0, w: 6, h: 4 {'}'}</div>
            <div>]</div>
          </div>
        </section>

        <section className={styles.examplesSection}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.eyebrow}>Gallery</span>
              <h2 className={styles.sectionTitle}>Featured datasets</h2>
            </div>
            <a href={examplesUrl} className={styles.inlineLink}>Browse all examples</a>
          </div>
          <div className={styles.exampleGrid}>
            {featuredExamples.map(([id, title, description, image]) => (
              <ExampleCard
                key={id}
                id={id}
                title={title}
                description={description}
                image={image}
              />
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
