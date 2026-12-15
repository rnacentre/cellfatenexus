import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'dist';
const allow = /^(?:index\.html|\.nojekyll|assets\/[\w.-]+\.(?:js|css))$/;
const viewer = /^visualization\/(?:\.nojekyll|(?:[\w.-]+\/)*[\w.~-]+\.(?:html|css|js|txt|xml|ico|png|jpg|ttf))$/;
const sensitive = /(?:-----BEGIN [^-]*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-proj-)[\w-]{20,}|\/Users\/[\w-]+\/|\/Volumes\/|privateFileRef|(?:postgresql|mongodb):\/\/[^\s@]+@)/;
const text = /\.(?:html|css|js|json|txt|xml|csv)$/;
const definitions = JSON.parse(await readFile(join(root,'visualization/data/manifest.json'),'utf8'));
const data = new Map(definitions.map(file => ['visualization/data/' + file.file,file]));
let count = 0;
async function scan(relative = '') {
  for (const item of await readdir(join(root,relative),{withFileTypes:true})) {
    const path = relative ? relative + '/' + item.name : item.name;
    if (item.isDirectory()) {
      await scan(path);
      continue;
    }
    const fixture = data.get(path);
    const isManifest = path === 'visualization/data/manifest.json';
    const isDataFile = path.startsWith('visualization/data/');
    if (!item.isFile() || !(isDataFile ? fixture || isManifest : allow.test(path) || viewer.test(path))) {
      throw new Error('Unexpected public file: ' + path);
    }
    const bytes = await readFile(join(root,path));
    if (fixture) {
      if (bytes.length !== fixture.bytes || createHash('sha256').update(bytes).digest('hex') !== fixture.sha256) {
        throw new Error('Bundled data checksum mismatch: ' + path);
      }
      data.delete(path);
    }
    if (text.test(path) && sensitive.test(bytes.toString('utf8'))) throw new Error('Sensitive pattern in: ' + path);
    count++;
  }
}
await scan();
if (data.size) throw new Error('Missing bundled data: ' + [...data.keys()].join(', '));
console.log(`Public output and ${definitions.length} bundled data checksums verified (${count} files).`);
