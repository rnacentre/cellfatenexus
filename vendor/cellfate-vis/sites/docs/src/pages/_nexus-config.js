import manifest from '../../static/data/manifest.json';

const bundledFiles = new Set(manifest.map(entry => entry.file.split('/')[0]));

// Resolve the old fixture addresses in bundled and locally edited configs.
export function resolveConfigUrls(config, source, dataPath) {
  if (!Array.isArray(config?.datasets)) return config;
  const from = new URL(source, window.location.href);
  const dataRoot = new URL(dataPath, window.location.href);
  const isLocal = from.origin === dataRoot.origin || from.protocol === 'data:';
  const originalRoot = 'http://127.0.0.1:18765/data/';
  return {
    ...config,
    datasets: config.datasets.map(dataset => ({
      ...dataset,
      files: Array.isArray(dataset.files) ? dataset.files.map(file => {
        if (typeof file.url !== 'string') return file;
        if (isLocal && file.url.startsWith(originalRoot)) {
          const name = file.url.slice(originalRoot.length);
          if (bundledFiles.has(name)) return { ...file, url: new URL(name, dataRoot).href };
        }
        if (!/^[a-z][a-z\d+.-]*:/i.test(file.url) && /^https?:$/.test(from.protocol)) {
          return { ...file, url: new URL(file.url, from).href };
        }
        return file;
      }) : dataset.files,
    })),
  };
}
