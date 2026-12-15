import { upgradeAndParse } from '@vitessce/schemas';
import { resolveConfigUrls } from './_nexus-config.js';

export function configError(error) {
  const issue = error?.issues?.[0];
  if (issue) return `${issue.path.join('.') || 'View config'}: ${issue.message}`;
  return error instanceof Error ? error.message : String(error);
}

export function parseViewConfig(text, source, dataPath) {
  let config;
  try {
    config = JSON.parse(text);
  } catch {
    throw new Error('The view configuration is not valid JSON.');
  }
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('The view configuration must be a JSON object.');
  }
  return upgradeAndParse(resolveConfigUrls(config, source, dataPath));
}

export async function readViewConfig(input, signal) {
  const url = new URL(input, window.location.href);
  if (url.protocol !== 'http:' && url.protocol !== 'https:' && !url.href.startsWith('data:,')) {
    throw new Error('Use an HTTP or HTTPS URL for the view configuration.');
  }
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error('Could not fetch the configuration. Check the URL and the host’s browser access settings.');
  }
  if (!response.ok) throw new Error(`Could not load the configuration (HTTP ${response.status}).`);
  return { text: await response.text(), url: response.url || url.href };
}
