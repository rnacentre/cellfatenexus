import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const allow=/^(?:index\.html|\.nojekyll|assets\/[\w.-]+\.(?:js|css))$/;
const sensitive=/(?:-----BEGIN [^-]*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk-proj-)[\w-]{20,}|\/Users\/[\w-]+\/|\/Volumes\/|privateFileRef|(?:postgresql|mongodb):\/\/[^\s@]+@)/;
let count=0;
async function scan(relative='') {
  for (const item of await readdir(join('dist',relative),{withFileTypes:true})) {
    const path=relative?relative+'/'+item.name:item.name;
    if (item.isDirectory()) await scan(path);
    else {
      if(!item.isFile()||!allow.test(path)) throw new Error('Unexpected public file: '+path);
      if(sensitive.test(await readFile(join('dist',path),'utf8'))) throw new Error('Sensitive pattern in: '+path);
      count++;
    }
  }
}
await scan();
console.log(`Public output allowlist and sensitive-pattern scan passed (${count} files).`);
