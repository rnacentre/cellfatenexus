/* eslint-disable no-nested-ternary */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useDropzone } from 'react-dropzone';
import {
  LiveProvider, LiveError, LivePreview,
} from 'react-live';
import {
  VitessceConfig,
  generateConfig,
  getHintOptions,
  hconcat,
  vconcat,
  CoordinationLevel,
} from '@vitessce/config';
import {
  CoordinationType, ViewType, DataType, FileType,
} from '@vitessce/constants';
import ThemedControlledEditor from './_ThemedControlledEditor.js';
import {
  baseJs, baseJson, exampleJs,
} from './_live-editor-examples.js';
import { configError, parseViewConfig, readViewConfig } from './_editor-utils.js';
import JsonHighlight from './_JsonHighlight.js';
import styles from './styles.module.css';

// To simplify the JS editor, the user only needs to write
// the inner part of the createConfig() function,
// because this code will wrap the user's code to
// return a React component for react-live.
function transformCode(code) {
  return `function vitessceConfigEditor() {
    function createConfig() {
      ${code}
    }
    const vcJson = createConfig();
    return (
      <Highlight json={vcJson} />
    );
  }`;
}

const scope = {
  VitessceConfig,
  hconcat,
  vconcat,
  ViewType,
  DataType,
  FileType,
  CoordinationType,
  vt: ViewType,
  dt: DataType,
  ft: FileType,
  ct: CoordinationType,
  CoordinationLevel,
  CL: CoordinationLevel,
};

export default function ViewConfigEditor(props) {
  const {
    pendingJson,
    setPendingJson,
    pendingJs,
    setPendingJs,
    error,
    setError,
    loading,
    setUrl,
  } = props;

  const viewConfigDocsJsUrl = useBaseUrl('/docs/view-config-js/');
  const viewConfigDocsJsonUrl = useBaseUrl('/docs/view-config-json/');
  const defaultViewConfigDocsUrl = useBaseUrl('/docs/default-config-json/');

  const dataPath = useBaseUrl('/data/');
  const [pendingUrl, setPendingUrl] = useState('');
  const [datasetUrls, setDatasetUrls] = useState('');
  const [fileName, setFileName] = useState('');
  const [generateConfigError, setGenerateConfigError] = useState(null);
  const [syntaxType, setSyntaxType] = useState('JSON');
  const [busy, setBusy] = useState(false);
  const [hintOptions, setHintOptions] = useState([]);
  const [loadFrom, setLoadFrom] = useState('editor');
  const operation = useRef(null);
  const fileRead = useRef(0);
  const translation = useRef(null);
  const liveScope = useMemo(() => ({
    ...scope,
    Highlight: function CurrentTranslation({ json }) {
      return <JsonHighlight json={json} onTranslate={text => { translation.current = { code: pendingJs, text }; }} />;
    },
  }), [pendingJs]);

  useEffect(() => () => {
    operation.current?.abort();
    fileRead.current += 1;
  }, []);

  async function run(work, onError = setError) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    onError(null);
    const timer = setTimeout(() => {
      controller.abort();
      operation.current = null;
      setBusy(false);
      onError('The request took too long. Check that the source is reachable.');
    }, 15000);
    try {
      await work(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) onError(configError(failure));
    } finally {
      clearTimeout(timer);
      if (operation.current === controller) {
        operation.current = null;
        setBusy(false);
      }
    }
  }

  function fileUrls(value) {
    const urls = value.split(';').map(part => part.trim()).filter(Boolean);
    return urls.map(part => {
      let parsed;
      try { parsed = new URL(part); } catch { throw new Error('Enter data URLs starting with http:// or https://.'); }
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Enter data URLs starting with http:// or https://.');
      return parsed.href;
    });
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    maxFiles: 1,
    multiple: false,
    disabled: busy,
    onDropRejected: () => setError('Choose one JSON view configuration file.'),
    onDrop: async ([file]) => {
      if (!file) return;
      const sequence = ++fileRead.current;
      try {
        const config = parseViewConfig(await file.text(), window.location.href, dataPath);
        if (sequence !== fileRead.current) return;
        setPendingJson(JSON.stringify(config, null, 2));
        setFileName(file.name);
        setPendingUrl('');
        setSyntaxType('JSON');
        setLoadFrom('editor');
        setError(null);
      } catch (failure) {
        if (sequence === fileRead.current) setError(configError(failure));
      }
    },
  });

  function handleEditorGo() {
    void run(async (signal) => {
      let text = pendingJson;
      let source = window.location.href;
      if (loadFrom === 'url') {
        if (!pendingUrl.trim()) throw new Error('Enter a view configuration URL.');
        const result = await readViewConfig(pendingUrl.trim(), signal);
        text = result.text;
        source = result.url;
      } else if (syntaxType === 'JS') {
        if (translation.current?.code !== pendingJs || !translation.current.text) {
          throw new Error('Fix the JavaScript translation before loading the visualization.');
        }
        text = translation.current.text;
      }
      if (signal.aborted) return;
      const config = parseViewConfig(text, source, dataPath);
      if (!config.datasets.length || !config.layout.length) {
        throw new Error('Add a dataset and at least one view before launching.');
      }
      setUrl(`data:,${encodeURIComponent(JSON.stringify(config))}`);
    });
  }

  function handleConfigGeneration(hintOption) {
    void run(async (signal) => {
      const config = await generateConfig(fileUrls(datasetUrls), hintOption);
      if (signal.aborted) return;
      setPendingJson(JSON.stringify(config, null, 2));
      setLoadFrom('editor');
      setError(null);
    }, setGenerateConfigError);
  }

  function handleUrlChange(event) {
    fileRead.current += 1;
    setPendingUrl(event.target.value);
    setLoadFrom(event.target.value.trim() ? 'url' : 'editor');
    setError(null);
  }

  function handleDatasetUrlChange(value) {
    setDatasetUrls(value);
    setHintOptions([]);
    setGenerateConfigError(null);
    try {
      const urls = fileUrls(value);
      if (!urls.length) return;
      const hints = getHintOptions(urls);
      setHintOptions(hints.length ? hints : ['Basic']);
    } catch (failure) {
      setGenerateConfigError(configError(failure));
    }
  }

  function editCurrent() {
    fileRead.current += 1;
    setLoadFrom('editor');
    setError(null);
  }

  function handleSyntaxChange(event) {
    setSyntaxType(event.target.value);
    editCurrent();
  }

  function tryExample() {
    editCurrent();
    if (syntaxType === 'JSON') {
      void run(async (signal) => {
        const result = await readViewConfig(`${dataPath}dual.json`, signal);
        if (signal.aborted) return;
        const config = parseViewConfig(result.text, result.url, dataPath);
        setPendingJson(JSON.stringify(config, null, 2));
      });
    } else {
      setPendingJs(exampleJs(new URL(`${dataPath}A.csv`, window.location.href).href));
    }
  }

  function resetEditor() {
    if (syntaxType === 'JSON') setPendingJson(baseJson);
    else setPendingJs(baseJs);
    editCurrent();
    setFileName('');
    setPendingUrl('');
    handleDatasetUrlChange('');
  }

  const showReset = (syntaxType === 'JSON' && pendingJson !== baseJson) || (syntaxType === 'JS' && pendingJs !== baseJs);

  return (
    loading ? (
      <pre className={styles.configLoading}>Loading...</pre>
    ) : (
      <div className={styles.configPageShell}>
        <header className={styles.configPageHeader}>
          <div className={styles.configPageHeaderCopy}>
            <span className={styles.configPageEyebrow}>Configuration</span>
            <h1 className={styles.configPageTitle}>View config editor</h1>
            <p className={styles.viewConfigEditorInfo}>
              To use Vitessce, enter a&nbsp;
              <a href={syntaxType === 'JS' ? viewConfigDocsJsUrl : viewConfigDocsJsonUrl} target="_blank" rel="noreferrer">view config</a>
              &nbsp;using the editor below.&nbsp;
              <button type="button" className={styles.configInlineButton} onClick={tryExample} disabled={busy}>Try an example</button>
              {showReset && (
                <>
                  &nbsp;
                  <button type="button" className={styles.configInlineButton} onClick={resetEditor} disabled={busy}>Reset the editor</button>
                </>
              )}
            </p>
          </div>
          <div className={styles.viewConfigEditorType}>
            <label htmlFor="editor-syntax">
              Syntax
              <select
                className={styles.viewConfigEditorTypeSelect}
                value={syntaxType}
                onChange={handleSyntaxChange} disabled={busy}
                id="editor-syntax"
              >
                <option value="JSON">JSON</option>
                <option value="JS">JS</option>
              </select>
            </label>
          </div>
        </header>

        {error && (
          <pre className={styles.vitessceAppLoadError} role="alert">{error}</pre>
        )}

        <main className={styles.viewConfigEditorMain}>
          <div className={styles.configWorkspace}>
            <div className={styles.configEditorColumn}>
              {syntaxType === 'JSON' ? (
                <div className={styles.viewConfigEditor}>
                  <ThemedControlledEditor
                    value={pendingJson}
                    onChange={(value) => {
                      setPendingJson(value);
                      editCurrent();
                    }}
                    language="json"
                  />
                </div>
              ) : (
                <div className={`${styles.viewConfigEditorPreviewJSSplit} ${styles.viewConfigEditorPreviewJSSplitJs}`}>
                  <LiveProvider code={pendingJs} scope={liveScope} transformCode={transformCode}>
                    <div className={styles.viewConfigEditorJS}>
                      <ThemedControlledEditor
                        value={pendingJs}
                        onChange={(value) => {
                          setPendingJs(value);
                          editCurrent();
                        }}
                        language="javascript"
                      />
                    </div>
                    <div className={styles.viewConfigPreviewErrorSplit}>
                      <p className={styles.livePreviewHeader}>Translation to JSON</p>
                      <div className={styles.viewConfigPreviewScroll}>
                        <LiveError className={styles.viewConfigErrorJS} />
                        <LivePreview className={styles.viewConfigPreviewJS} />
                      </div>
                    </div>
                  </LiveProvider>
                </div>
              )}
            </div>

            <aside className={styles.configSidebar}>
              <div className={styles.configSidebarSection}>
                <span className={styles.configSidebarLabel}>Launch</span>
                <p className={styles.configSidebarHint}>
                  Load the current
                  {' '}
                  <strong>{loadFrom}</strong>
                  {' '}
                  into the visualization workspace.
                </p>
                <button
                  type="button"
                  className={styles.configPrimaryButton}
                  onClick={handleEditorGo} disabled={busy}
                >
                  {busy ? 'Working...' : 'Load visualization'}
                </button>
              </div>

              <div className={styles.configSidebarSection}>
                <span className={styles.configSidebarLabel}>Import config</span>
                <p className={styles.configSidebarHint}>
                  Provide a view config URL or drop a JSON file.
                </p>
                <input
                  type="text"
                  className={styles.configSidebarInput}
                  placeholder="Enter a config URL"
                  aria-label="Config URL"
                  disabled={busy}
                  value={pendingUrl}
                  onChange={handleUrlChange}
                />
                <div {...getRootProps()} className={styles.configDropzone}>
                  <input {...getInputProps({ accept: 'application/json,.json', 'aria-label': 'Import JSON config' })} className={styles.dropzoneInfo} />
                  {isDragActive
                    ? <span>Drop the file here ...</span>
                    : (fileName ? (
                      <span role="status">Imported {fileName}</span>
                    ) : (
                      <span>Drop a view config file</span>
                    ))}
                </div>
              </div>

              {syntaxType === 'JSON' ? (
                <div className={styles.configSidebarSection}>
                  <span className={styles.configSidebarLabel}>Generate from data</span>
                  <p className={styles.configSidebarHint}>
                    Enter one or more data file URLs to populate the editor with a&nbsp;
                    <a href={defaultViewConfigDocsUrl} target="_blank" rel="noreferrer" className={styles.configSidebarLink}>default view config</a>.
                    {' '}
                    <button
                      type="button"
                      className={styles.configSidebarLinkButton}
                      onClick={() => handleDatasetUrlChange(new URL(`${dataPath}test.ome.tiff`, window.location.href).href)} disabled={busy}
                    >
                      Try an example
                    </button>
                  </p>
                  <textarea
                    className={styles.configSidebarTextarea}
                    placeholder="One or more file URLs (semicolon-separated)"
                    aria-label="Data file URLs"
                    disabled={busy}
                    value={datasetUrls}
                    onChange={e => handleDatasetUrlChange(e.target.value)}
                  />
                  {datasetUrls !== '' ? (
                    !generateConfigError ? (
                      <div className={styles.configHintList}>
                        <p className={styles.configSidebarHint}>Select a view layout:</p>
                        {hintOptions.map(hintOption => (
                          <button
                            key={hintOption}
                            type="button"
                            className={styles.configHintButton}
                            onClick={() => handleConfigGeneration(hintOption)} disabled={busy}
                          >
                            {hintOption}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <pre className={styles.configSidebarError}>
                        {generateConfigError}
                      </pre>
                    )
                  ) : null}
                </div>
              ) : null}
            </aside>
          </div>
        </main>
      </div>
    )
  );
}
