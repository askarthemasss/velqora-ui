import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = 'dist/docs/browser';
const base = process.env.BASE || 'http://localhost:4173';
const canonical = 'https://velqora-docs.pages.dev';
const guides = readdirSync(root+'/components',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name);
assert.equal(guides.length,36);
const expected=['/','/components/',...guides.map(name=>'/components/'+name+'/')].sort();
const titles=new Set(),descriptions=new Set();
for(const path of expected){
  const response=await fetch(base+path,{redirect:'manual'});
  assert.equal(response.status,200,path+' must be a distinct HTTP 200 resource');
  const html=await response.text();
  const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title&&description,path+' unique metadata required');
  assert.ok(!titles.has(title)&&!descriptions.has(description),path+' duplicated metadata');
  titles.add(title);descriptions.add(description);
  assert.ok(html.includes('rel="canonical" href="'+canonical+path+'"'),path+' missing canonical');
  if(path!=='/'){
    assert.match(html,/<h1>[^<]+<\/h1>/);
    assert.ok(!html.includes('<vq-docs>'),path+' must not be a generic client-only shell');
  }
  if(path.startsWith('/components/')&&path!=='/components/'){
    assert.match(html,/import \{ Component/);
    assert.match(html,/npm install velqora-ui/);
    assert.match(html,/Inputs, models and outputs/);
    assert.match(html,/Usage and accessibility recipes/);
  }
}
const robotsResponse=await fetch(base+'/robots.txt');
assert.equal(robotsResponse.status,200);
assert.equal(await robotsResponse.text(),'User-agent: *\nAllow: /\nSitemap: '+canonical+'/sitemap.xml\n');
const sitemapResponse=await fetch(base+'/sitemap.xml');
assert.equal(sitemapResponse.status,200);
assert.match(sitemapResponse.headers.get('content-type')||'',/xml/);
assert.equal(await sitemapResponse.text(),readFileSync(root+'/sitemap.xml','utf8'));
const xml=execFileSync('python3',['-c','import json,sys,xml.etree.ElementTree as ET; print(json.dumps([n.text for n in ET.parse(sys.argv[1]).findall(".//{*}loc")]))',root+'/sitemap.xml'],{encoding:'utf8'});
assert.deepEqual(JSON.parse(xml).map(x=>x.replace(canonical,'')).sort(),expected);
console.log('Verified real HTTP 200, unique metadata and canonical links for all',expected.length,'crawlable pages; robots and valid XML sitemap passed.');
