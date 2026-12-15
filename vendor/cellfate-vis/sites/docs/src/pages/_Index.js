/* eslint-disable no-nested-ternary */
/* eslint-disable no-console */
import React, { useState, useEffect } from 'react';
import {
  QueryParamProvider, useQueryParam, StringParam,
} from 'use-query-params';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { configs, configPages } from '@vitessce/example-configs';
import { useHashParam, useSetHashParams } from './_use-hash-param.js';
import Home from './_Home.js';
import DemoHeader from './_DemoHeader.js';
import ThemedVitessce from './_ThemedVitessce.js';
import ViewConfigEditor from './_ViewConfigEditor.js';
import { baseJs, baseJson } from './_live-editor-examples.js';
import styles from './styles.module.css';
import { configError, parseViewConfig, readViewConfig } from './_editor-utils.js';

// TODO: remove this when ThreeJS-based XR spatial view is on main branch.
const betaXrKeys = [
  'Figure3a_blood_vessel',
  'Figure3d_tumor_cytoskeleton',
  'Figure6n_cell_community',
];
// End TODO

// TODO: temporary until paper reviews are complete.
const betaMrKeys = [
  'D1',
  'D2',
  '123',
];
// End TODO


function logConfigUpgrade(prevConfig, nextConfig) {
  // eslint-disable-next-line no-console
  console.log(`Upgrade view config schema from ${prevConfig.version} to ${nextConfig.version}`);
  // eslint-disable-next-line no-console
  console.log(prevConfig);
  // eslint-disable-next-line no-console
  console.log(nextConfig);
}

function AppStyles(props) {
  const {
    dimNavbar = false,
  } = props;
  return (
    <style>{`
        .navbar__brand + a.navbar__item.navbar__link {
          color: var(--ifm-navbar-link-hover-color);
          text-decoration: none;
        }
        ${dimNavbar ? (`
        .footer {
          display: none;
        }
        .navbar__item, .DocSearch-Button {
          opacity: 0.2;
          transition: opacity 0.25s;
        }
        .navbar:hover .navbar__item, .navbar:hover .DocSearch-Button {
          opacity: 1;
        }
        `) : ''}
      `}
    </style>
  );
}

function DemoStyles() {
  return (
    <style>{`
         .navbar__brand + a.navbar__item.navbar__link + a.navbar__item.navbar__link {
            color: var(--ifm-navbar-link-hover-color);
            text-decoration: none;
          }
      `}
    </style>
  );
}

function IndexWithHashParams() {
  const setHashParams = useSetHashParams();
  const [wsCode] = useHashParam('code', undefined, 'string');
  const [demo] = useHashParam('dataset', undefined, 'string');
  const [debug] = useHashParam('debug', false, 'boolean');
  const [url] = useHashParam('url', undefined, 'string');
  const dataPath = useBaseUrl('/data/');
  const [edit] = useHashParam('edit', false, 'boolean');
  const [isExpandedFromUrl] = useHashParam('expand', false, 'boolean');
  const [pageMode] = useHashParam('pageMode', false, 'boolean');

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [validConfig, setValidConfig] = useState(null);

  const [pendingJson, setPendingJson] = useState(baseJson);
  const [pendingJs, setPendingJs] = useState(baseJs);

  function clearConfigs() {
    setValidConfig(null);
    setPendingJson(baseJson);
    setPendingJs(baseJs);
  }

  const isDemo = demo && Object.keys(configs).includes(demo);

  // TODO: remove this when ThreeJS-based XR spatial view is on main branch.
  const isBetaXrDemo = demo && betaXrKeys.includes(demo);
  const isBetaMrDemo = demo && betaMrKeys.includes(demo);
  // End TODO

  // Initialize to collapsed if this is a demo.
  // Otherwise, initialize to expanded.
  const [isExpanded, setIsExpanded] = useState(isExpandedFromUrl);

  useEffect(() => {
    if (!isExpandedFromUrl) {
      setIsExpanded(!isDemo);
    }
  }, [isDemo]);

  // TODO: remove this useEffect when ThreeJS-based XR spatial view is on main branch.
  useEffect(() => {
    if (isBetaXrDemo) {
      window.location.href = `http://beta-3d.vitessce.io/?dataset=${demo}`;
    }
  }, [isBetaXrDemo]);
  // End TODO

  // TODO: remove this useEffect when ThreeJS-based XR spatial view is on main branch.
  useEffect(() => {
    if (isBetaMrDemo) {
      if (wsCode) {
        window.location.href = `http://beta-mr.vitessce.io/?dataset=${demo}&code=${wsCode}&ws=true&send=true`;
      }
    }
  }, [isBetaMrDemo, wsCode]);
  // End TODO

  useEffect(() => {
    window.dispatchEvent(new Event('resize'));
  }, [isExpanded]);

  useEffect(() => {
    if (isDemo && !pageMode) {
      const timer = window.setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 100);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isDemo, pageMode, demo]);

  useEffect(() => {
    if (isDemo && !pageMode) {
      document.body.classList.add('docs-demo-page');
      document.body.classList.remove('page-config-editor');
    } else if (edit) {
      document.body.classList.add('page-config-editor');
      document.body.classList.remove('docs-demo-page');
    } else {
      document.body.classList.remove('docs-demo-page');
      document.body.classList.remove('page-config-editor');
    }

    return () => {
      document.body.classList.remove('docs-demo-page');
      document.body.classList.remove('page-config-editor');
    };
  }, [isDemo, pageMode, edit]);

  useEffect(() => {
    if (!isDemo || pageMode) {
      return undefined;
    }

    const triggerResize = () => {
      window.dispatchEvent(new Event('resize'));
    };

    triggerResize();
    const timer = window.setTimeout(triggerResize, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isDemo, pageMode, demo]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setError(null);
    setValidConfig(null);
    if (!url) {
      setLoading(false);
      if (isDemo) {
        setValidConfig(configs[demo]);
        setPendingJson(JSON.stringify(configs[demo], null, 2));
      } else {
        clearConfigs();
        if (demo) setError('Example dataset was not found.');
      }
      return () => controller.abort();
    }
    setLoading(true);
    const timer = setTimeout(() => {
      controller.abort();
      setError('The view configuration request timed out.');
      setLoading(false);
    }, 15000);
    readViewConfig(url, signal).then(({ text, url: source }) => {
      if (signal.aborted) return;
      try {
        const config = parseViewConfig(text, source, dataPath);
        if (edit) setPendingJson(JSON.stringify(config, null, 2));
        else setValidConfig(config);
      } catch (failure) {
        if (edit) setPendingJson(text);
        setError(configError(failure));
      }
    }).catch((failure) => {
      if (!signal.aborted) setError(configError(failure));
    }).finally(() => {
      clearTimeout(timer);
      if (!signal.aborted) setLoading(false);
    });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [edit, url, demo, isDemo, dataPath]);

  function handleEdit() {
    setHashParams({
      dataset: undefined,
      url: validConfig ? `data:,${encodeURIComponent(JSON.stringify(validConfig))}` : undefined,
      edit: true,
    });
  }

  function setUrlFromEditor(nextUrl) {
    setHashParams({
      dataset: undefined,
      url: nextUrl,
      edit: false,
    });
  }

  // PageMode
  const PageComponent = isDemo ? configPages?.[demo] : null;

  return (edit ? (
    <>
      <AppStyles />
      <ViewConfigEditor
        pendingJson={pendingJson}
        setPendingJson={setPendingJson}
        pendingJs={pendingJs}
        setPendingJs={setPendingJs}
        error={error}
        setError={setError}
        loading={loading}
        setLoading={setLoading}
        setUrl={setUrlFromEditor}
      />
    </>
  ) : validConfig ? (
    isDemo && !pageMode ? (
      <div className={clsx(styles.datasetPageShell, { [styles.datasetPageExpanded]: isExpanded })}>
        <DemoStyles />
        <aside className={styles.datasetSidebar}>
          <DemoHeader
            demo={demo}
            config={configs[demo]}
          />
        </aside>
        <section className={styles.datasetWorkspace}>
          <div className={styles.datasetWorkspaceHeader}>
            <div className={styles.datasetWorkspaceHeaderCopy}>
              <span className={styles.datasetWorkspaceLabel}>Visualization workspace</span>
              <strong className={styles.datasetWorkspaceTitle}>{configs[demo].name}</strong>
            </div>
            <div className={clsx('vitessce-toolbar-buttons', styles.datasetToolbarButtons)}>
              <button
                type="button"
                onClick={() => setIsExpanded(prev => !prev)}
              >
                { isExpanded ? 'Collapse' : 'Expand' }
              </button>
              <button
                type="button"
                onClick={handleEdit}
              >
                Edit
              </button>
            </div>
          </div>
          <div className={clsx('vitessce-and-toolbar', 'dataset-viewer-shell', styles.datasetViewerShell, { 'vitessce-expanded': isExpanded })}>
            <main className={clsx('vitessce-app', 'dataset-vitessce-app', styles.datasetVitessceApp, { 'vitessce-expanded': isExpanded })}>
              <ThemedVitessce
                validateOnConfigChange={debug}
                onConfigChange={debug ? console.log : undefined}
                onConfigUpgrade={debug ? logConfigUpgrade : undefined}
                config={validConfig}
                handleEdit={handleEdit}
                pageMode={pageMode}
              />
            </main>
          </div>
        </section>
      </div>
    ) : (
      <div>
        <AppStyles dimNavbar={!pageMode && !isDemo} />
        <div className={clsx('vitessce-and-toolbar', { 'vitessce-expanded': isExpanded, 'vitessce-page': pageMode })}>
          {!pageMode ? (
            <div className={clsx('vitessce-toolbar', { 'vitessce-expanded': isExpanded })}>
              <div className={clsx('vitessce-toolbar-buttons', { 'vitessce-expanded': isExpanded })}>
                {isDemo ? (
                  <button
                    type="button"
                    onClick={() => setIsExpanded(prev => !prev)}
                  >
                    { isExpanded ? 'Collapse' : 'Expand' }
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleEdit}
                >
                  Edit
                </button>
              </div>
            </div>
          ) : null}
          <main className={clsx('vitessce-app', { 'vitessce-expanded': isExpanded, 'vitessce-page': pageMode })}>
            {pageMode ? (
              <style>{`
              #root .vitessce-container {
                height: max(100%,100vh);
                width: 100%;
                overflow: hidden;
              }
                .navbar--fixed-top {
                  position: relative;
                }
              `}
              </style>
            ) : null}
            <ThemedVitessce
              validateOnConfigChange={debug}
              onConfigChange={debug ? console.log : undefined}
              onConfigUpgrade={debug ? logConfigUpgrade : undefined}
              config={validConfig}
              handleEdit={handleEdit}
              height={isExpanded ? undefined : 800}
              pageMode={pageMode}
            >
              {pageMode && PageComponent ? (<PageComponent />) : null}
            </ThemedVitessce>
          </main>
        </div>
      </div>
    )
  ) : loading ? (
    <p className={styles.configLoading} role="status">Loading visualization...</p>
  ) : error ? (
    <section className={styles.configPageShell}>
      <h1>Visualization could not be loaded</h1>
      <p role="alert">{error}</p>
      <button type="button" className={styles.configInlineButton} onClick={handleEdit}>Open config editor</button>
    </section>
  ) : <Home />);
}

function IndexWithQueryParamRedirect() {
  // Determine whether query parameters were used.
  // If so, redirect to the hash parameter equivalent.
  // Reference: https://github.com/vitessce/vitessce/pull/810#discussion_r745842290
  const baseUrl = useBaseUrl('/#?');
  const [demo] = useQueryParam('dataset', StringParam);
  const [wsCode] = useQueryParam('code', StringParam);
  const [url] = useQueryParam('url', StringParam);

  useEffect(() => {
    const hasQueryParams = demo || url;
    if (hasQueryParams) {
      const params = new URLSearchParams(demo ? { dataset: demo } : { url });
      if (wsCode) params.set('code', wsCode);
      window.location.href = baseUrl + params.toString();
    }
  }, [baseUrl, demo, url]);

  return (<IndexWithHashParams />);
}

export default function Index() {
  return (
    <QueryParamProvider>
      <IndexWithQueryParamRedirect />
    </QueryParamProvider>
  );
}
