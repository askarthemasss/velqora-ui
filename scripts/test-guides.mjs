import assert from 'node:assert/strict';
import {slugs} from './component-catalog.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = 'dist/docs/browser';
const base = process.env.BASE || 'http://localhost:4173';
const canonical = 'https://velqora-docs.pages.dev';
const guides = readdirSync(root+'/components',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name);
assert.deepEqual([...guides].sort(),slugs);
const expected=['/','/components/','/release-notes/',...guides.map(name=>'/components/'+name+'/')].sort();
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
  for (const asset of ['favicon.ico','favicon.svg','favicon-64.png','apple-touch-icon.png']) {
    assert.ok(html.includes('href="/'+asset+'"'), path+' missing '+asset);
  }
  assert.ok(html.includes('property="og:title" content="'+title+'"'), path+' missing route share title');
  assert.ok(html.includes('property="og:description" content="'+description+'"'), path+' missing route share description');
  assert.ok(html.includes('property="og:url" content="'+canonical+path+'"'), path+' missing route share URL');
  assert.ok(html.includes('name="twitter:title" content="'+title+'"'), path+' missing route Twitter title');
  assert.ok(html.includes('name="twitter:image" content="'+canonical+'/og-image.png"'), path+' missing share image');
  if(path==='/') {
    assert.match(html,/<h1>Velqora UI[^<]+<\/h1>/);
    assert.match(html,/href="\/components\/">Browse all component guides/);
    assert.match(html,/"@type":"WebSite"/);
    for(const href of ['/#Select','/components/','/release-notes/','/components/#performance','https://www.npmjs.com/package/velqora-ui','https://github.com/askarthemasss/velqora-ui','https://github.com/askarthemasss/velqora-ui/blob/main/SECURITY.md','https://github.com/askarthemasss/velqora-ui/blob/main/CONTRIBUTING.md']) {
      assert.ok(html.includes('href="'+href+'"'), 'Homepage fallback missing resource '+href);
    }
  }
  if(path!=='/'){
    assert.match(html,/<h1>[^<]+<\/h1>/);
    assert.ok(!html.includes('<vq-docs>'),path+' must not be a generic client-only shell');
  }
  if(path==='/release-notes/'){
    const history=JSON.parse(readFileSync('docs/release-history.json','utf8'));
    const release=JSON.parse(readFileSync('docs/release.json','utf8'));
    assert.match(html, /<h1>Release notes<\/h1>/);
    const manifest=JSON.parse(readFileSync('lib/package.json','utf8'));
    assert.ok(html.includes('<dt>Latest verified npm release</dt><dd>v'+release.publishedVersion));
    assert.equal(html.includes('<dt>Documentation preview</dt>'), manifest.version!==release.publishedVersion);
    assert.ok(html.includes('aria-label="Version history"'));
    assert.ok(html.includes('aria-label="Jump to a version"'));
    for(const entry of history){
      assert.ok(html.includes('id="v'+entry.version+'"'),entry.version+' missing release note');
      assert.ok(html.includes('href="#v'+entry.version+'"'),entry.version+' missing jump link');
      const article=html.match(new RegExp('<article class="release-card" id="v'+entry.version.replaceAll('.','\\.')+'">[\\s\\S]*?<\\/article>'))?.[0];
      assert.ok(article,entry.version+' release card missing');
      const status=entry.version===release.publishedVersion?'published':entry.status;
      assert.ok(article.includes('data-status="'+status+'"'),entry.version+' incorrect status');
      if(entry.date) assert.ok(article.includes('datetime="'+entry.date+'"'),entry.version+' missing verified publication time');
      if(entry.migration) assert.ok(article.includes('Upgrade notes'),entry.version+' migration missing');
      if(entry.status!=='placeholder'){
        const archive=await fetch(base+'/velqora-ui-'+entry.version+'.tgz',{method:'HEAD'});
        assert.equal(archive.status,200,entry.version+' archive link');
      }
    }
    assert.match(html,/Registry placeholder · not a library release/);
    assert.match(html,/Archived candidate · not published on npm/);
  }
  if(path==='/components/') assert.match(html,/id="performance".*@defer/s);
  if(path.startsWith('/components/')&&path!=='/components/'){
    assert.match(html,/import\s+\{\s*Component/);
    assert.match(html,/npm install velqora-ui/);
    assert.match(html,/Inputs, models and outputs/);
    assert.match(html,/Usage and accessibility recipes/);
    assert.match(html,/Advanced standalone Angular example/);
    assert.match(html,/Scoped styles.scss/);
    assert.match(html,/Type and default declaration/);
    assert.match(html,/brand-control/);
    assert.ok(!html.includes('@defer'), path+' must not duplicate the loading guide');
    assert.equal((html.match(/href="\/components\/"/g) || []).length, 1, path+' duplicate directory links');
    assert.equal((html.match(/href="\/release-notes\/"/g) || []).length, 1, path+' duplicate release links');
    assert.ok(!html.includes('href="/components/#performance"'), path+' duplicate performance link');
  }
}
for (const [asset,type] of [['favicon.ico',/image/],['favicon.svg',/image\/svg/],['favicon-64.png',/image\/png/],['apple-touch-icon.png',/image\/png/],['og-image.png',/image\/png/]]) {
  const res=await fetch(base+'/'+asset);
  assert.equal(res.status,200,asset);
  assert.match(res.headers.get('content-type')||'',type,asset);
  const bytes=Buffer.from(await res.arrayBuffer());
  if(asset==='favicon.ico') {assert.equal(bytes.readUInt16LE(2),1);assert.equal(bytes.readUInt16LE(4),4);}
  if(asset.endsWith('.png')) {
    const dimensions={'favicon-64.png':[64,64], 'apple-touch-icon.png':[180,180], 'og-image.png':[1200,630]}[asset];
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],dimensions,asset);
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
