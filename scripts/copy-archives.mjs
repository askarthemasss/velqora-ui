// Keep the newly packed candidate in the build output. Never hide a changed
// compilation behind an older, committed archive with the same version.
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const version=JSON.parse(readFileSync('lib/package.json','utf8')).version;
const candidate=`velqora-ui-${version}.tgz`;
const output='dist/docs/browser';
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
assert(existsSync(join(output,candidate)), 'Fresh candidate archive must be built first');
for(const archive of readdirSync('releases').filter(filename=>/^velqora-ui-\d+\.\d+\.\d+\.tgz$/.test(filename))){
  const source=join('releases',archive),dest=join(output,archive);
  if(archive===candidate){
    assert.equal(digest(dest),digest(source),'Freshly compiled candidate differs from its immutable committed archive');
  }else copyFileSync(source,dest);
}
for(const filename of ['_headers','vercel.json'])copyFileSync(filename,join(output,filename));
