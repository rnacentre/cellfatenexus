import React from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import DemoDescription from './_DemoDescription.js';
import ErrorBoundary from './_ErrorBoundary.js';
import { configAttrs, cleanAttr } from './_DemoList.js';
import styles from './styles.module.css';

function DemoHeader(props) {
  const {
    demo,
    config,
  } = props;

  const examplesUrl = useBaseUrl('/examples/');
  const tags = configAttrs[demo] || [];

  return (
    <div className={styles.datasetSidebarInner}>
      <a href={examplesUrl} className={styles.datasetBackLink}>
        ← Back to examples
      </a>

      <div className={styles.datasetSidebarIntro}>
        <span className={styles.datasetSidebarEyebrow}>Dataset viewer</span>
        <h1 className={styles.datasetSidebarTitle}>{config.name}</h1>
        <p className={styles.datasetSidebarSubtitle}>{config.description}</p>
      </div>

      <div className={styles.datasetMetaList}>
        <div className={styles.datasetMetaItem}>
          <span className={styles.datasetMetaLabel}>Config ID</span>
          <code className={styles.datasetMetaValue}>{demo}</code>
        </div>
        {tags.length > 0 ? (
          <div className={styles.datasetMetaItem}>
            <span className={styles.datasetMetaLabel}>Technologies</span>
            <div className={styles.datasetTagRow}>
              {tags.map(tag => (
                <span
                  key={tag}
                  className={clsx(styles.datasetTag, styles[cleanAttr(tag)])}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className={styles.datasetDescriptionPanel}>
        <span className={styles.datasetDescriptionLabel}>About this dataset</span>
        <div className={styles.datasetDescriptionBody}>
          <ErrorBoundary>
            <DemoDescription demo={demo} />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

export default DemoHeader;
