import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

export const configAttrs = {
  'codeluppi-2018': ['imaging', 'CSV'],
  'codeluppi-2018-via-zarr': ['imaging', 'Zarr', 'AnnData'],
  'eng-2019': ['spatial', 'CSV'],
  'wang-2018': ['spatial', 'CSV'],
  'spraggins-2020': ['imaging'],
  'neumann-2020': ['multi-modal', 'imaging', 'OME-TIFF'],
  'satija-2020': ['Zarr', 'AnnData'],
  'sn-atac-seq-hubmap-2020': ['CSV', 'Zarr'],
  'blin-2019': ['imaging', '3D', 'Zarr', 'OME-NGFF'],
  'human-lymph-node-10x-visium': ['imaging', 'Zarr', 'AnnData'],
  'habib-2017': ['Zarr', 'AnnData'],
  'marshall-2022': ['spatial', 'Zarr', 'AnnData'],
  'kuppe-2022': ['mosaic', 'imaging', 'Zarr', 'AnnData'],
  'combat-2022': ['multi-modal', 'Zarr', 'AnnData', 'scalability'],
  'meta-2022-azimuth': ['Zarr', 'AnnData', 'scalability'],
  'salcher-2022': ['Zarr', 'AnnData', 'scalability'],
  'spatialdata-visium': ['spatial', 'imaging', 'Zarr', 'SpatialData'],
  'spatialdata-visium_io': ['spatial', 'imaging', 'Zarr', 'SpatialData'],
  'spatialdata-mcmicro_io': ['spatial', 'imaging', 'Zarr', 'SpatialData'],
  'maynard-2021': ['spatial', 'imaging', 'Zarr', 'SpatialData'],
  'jain-2024': ['imaging', 'spatial', 'ome-tiff', '3D', 'meshes', 'XR'],
  'sorger-2024-2': ['imaging', 'spatial', 'ome-tiff', '3D', 'meshes', 'XR'],
  'sorger-2024-4': ['imaging', 'spatial', 'ome-tiff', '3D', 'meshes', 'XR'],
};

export function cleanAttr(attrVal) {
  let value = attrVal;
  if (value.match(/^\d/)) {
    value = `_${value}`;
  }
  return value.toLowerCase().replace('-', '');
}

function ExampleCard({ configKey, config, baseUrl }) {
  const imgSrc = useBaseUrl(`/img/examples/light/${configKey}.png`);
  const attrs = configAttrs[configKey] || [];

  return (
    <a href={`${baseUrl}${configKey}`} className={styles.galleryCard}>
      <div className={styles.galleryCardMedia}>
        <img
          src={imgSrc}
          alt={config.name}
          className={styles.galleryCardImage}
          loading="lazy"
        />
      </div>
      <div className={styles.galleryCardBody}>
        <h3 className={styles.galleryCardTitle}>{config.name}</h3>
        <p className={styles.galleryCardDescription}>{config.description}</p>
        <div className={styles.galleryCardTags}>
          {attrs.slice(0, 3).map(attrVal => (
            <span
              key={`${configKey}-${attrVal}`}
              className={clsx(styles.galleryCardTag, styles[cleanAttr(attrVal)])}
            >
              {attrVal}
            </span>
          ))}
        </div>
      </div>
    </a>
  );
}

function DemoList(props) {
  const {
    configs,
    small = false,
    subset = [
      'codeluppi-2018',
      'eng-2019',
      'wang-2018',
      'spraggins-2020',
      'neumann-2020',
      'satija-2020',
      'sn-atac-seq-hubmap-2020',
      'blin-2019',
      'human-lymph-node-10x-visium',
      'habib-2017',
      'marshall-2022',
      'kuppe-2022',
      'combat-2022',
      'meta-2022-azimuth',
      'salcher-2022',
      'spatialdata-visium',
      'spatialdata-visium_io',
      'spatialdata-mcmicro_io',
      'maynard-2021',
      'jain-2024',
      'sorger-2024-2',
      'sorger-2024-4',
    ],
  } = props;

  const baseUrl = useBaseUrl('/#?dataset=');
  const [activeTags, setActiveTags] = useState([]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    subset.forEach((key) => {
      (configAttrs[key] || []).forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [subset]);

  const filteredSubset = useMemo(() => {
    if (activeTags.length === 0) return subset;
    return subset.filter((key) => {
      const attrs = configAttrs[key] || [];
      return activeTags.every(tag => attrs.includes(tag));
    });
  }, [activeTags, subset]);

  const toggleTag = (tag) => {
    if (tag === null) {
      setActiveTags([]);
      return;
    }
    setActiveTags(prev => (
      prev.includes(tag) ? prev.filter(item => item !== tag) : [...prev, tag]
    ));
  };

  return (
    <div className={small ? styles.examplesPageContainerSmall : styles.examplesPageContainer}>
      {!small ? (
        <div className={styles.examplesPageShell}>
          <aside className={styles.examplesSidebar}>
            <div className={styles.examplesSidebarHeader}>
              <span className={styles.eyebrow}>Browse</span>
              <h1 className={styles.examplesSidebarTitle}>Example datasets</h1>
              <p className={styles.examplesSidebarText}>
                Click any card to open that configuration in the live app.
              </p>
            </div>
            <div className={styles.examplesSidebarFilters}>
              <span className={styles.examplesSidebarLabel}>Filter by tag</span>
              <div className={styles.filterRow}>
                <button
                  type="button"
                  className={clsx(styles.filterChip, { [styles.filterChipActive]: activeTags.length === 0 })}
                  onClick={() => toggleTag(null)}
                >
                  All datasets
                </button>
                {allTags.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    className={clsx(styles.filterChip, { [styles.filterChipActive]: activeTags.includes(tag) })}
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.examplesSidebarMeta}>
              Showing {filteredSubset.length} of {subset.length}
            </div>
          </aside>

          <div className={styles.examplesMain}>
            <div className={styles.examplesMainHeader}>
              <span className={styles.examplesMainLabel}>Interactive gallery</span>
            </div>
            <div className={clsx(styles.galleryGrid, { [styles.galleryGridSmall]: small })}>
              {filteredSubset.map(key => (
                <ExampleCard
                  key={key}
                  configKey={key}
                  config={configs[key]}
                  baseUrl={baseUrl}
                />
              ))}
            </div>
            {filteredSubset.length === 0 ? (
              <p className={styles.galleryEmptyState}>No examples match the selected filters.</p>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          <div className={clsx(styles.galleryGrid, { [styles.galleryGridSmall]: small })}>
            {filteredSubset.map(key => (
              <ExampleCard
                key={key}
                configKey={key}
                config={configs[key]}
                baseUrl={baseUrl}
              />
            ))}
          </div>
          {filteredSubset.length === 0 ? (
            <p className={styles.galleryEmptyState}>No examples match the selected filters.</p>
          ) : null}
        </>
      )}
    </div>
  );
}

export default DemoList;
