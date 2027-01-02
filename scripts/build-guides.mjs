/* Generate crawlable documentation from the maintained studio's literal data.
   No Angular runtime, generated source or external fetch is needed. */
import ts from 'typescript';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import {assertComponentNames} from './component-catalog.mjs';

export const canonicalOrigin = 'https://velqora-docs.pages.dev';
const browser = 'dist/docs/browser';
const source = (path) => ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
function declaration(path, name) {
  const nodes = source(path).statements.filter(ts.isVariableStatement).flatMap(s => [...s.declarationList.declarations]);
  const value = nodes.find(d => ts.isIdentifier(d.name) && d.name.text === name)?.initializer;
  assert.ok(value, name + ' literal missing in ' + path);
  return value;
}
function property(node, name) {
  assert.ok(ts.isObjectLiteralExpression(node), 'Expected a literal object');
  return node.properties.find(p => ts.isPropertyAssignment(p) && (
    ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)
  ) && p.name.text === name)?.initializer;
}
function str(node) {
  assert.ok(node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)), 'Expected literal text');
  return node.text;
}
function arr(node) {
  while (node && ts.isAsExpression(node)) node = node.expression;
  assert.ok(node && ts.isArrayLiteralExpression(node), 'Expected literal array');
  return [...node.elements];
}
const items = arr(declaration('docs/main.ts', 'items')).map(item => ({
  name: str(property(item, 'name')),
  tag: str(property(item, 'tag')),
  note: str(property(item, 'note')),
  examples: arr(property(item, 'examples')).map(str),
}));
const recipeData = declaration('docs/recipes.ts', 'recipes');
const apiData = declaration('docs/api.ts','api');
const manifest = JSON.parse(readFileSync('lib/package.json','utf8'));
const release = JSON.parse(readFileSync('docs/release.json','utf8'));
const history = JSON.parse(readFileSync('docs/release-history.json','utf8'));
const customization = JSON.parse(readFileSync('docs/customization.json','utf8'));
const candidate = manifest.version !== release.publishedVersion;
const themeParts = declaration('docs/theme.ts', 'parts');
const themeTokens = declaration('docs/theme.ts', 'tokens');
const themeSource = source('docs/theme.ts');
function resolveString(node) {
  if (ts.isIdentifier(node)) {
    const literal = themeSource.statements.filter(ts.isVariableStatement)
      .flatMap(s => [...s.declarationList.declarations])
      .find(d => ts.isIdentifier(d.name) && d.name.text === node.text)?.initializer;
    return str(literal);
  }
  return str(node);
}
function theme(key, obj) {
  const node = property(obj,key);
  return node ? resolveString(node) : '';
}

const slug = item => item.name==='TooltipDirective' ? 'tooltip-directive' : item.tag.replace(/^vq-/, '');
const route = item => '/components/' + slug(item) + '/';
assertComponentNames(items.map(item=>item.name));
assert.equal(new Set(items.map(route)).size, items.length);
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const code = x => '<pre><code>' + esc(x) + '</code></pre>';
const itemKind = item => item.name === "TooltipDirective" ? "directive" : "component";
const studio = item => '/#' + encodeURIComponent(item.name);
const css = `
:root{color-scheme:light dark;font:16px/1.6 system-ui;--accent:light-dark(#4735b4,#c2b7ff)}
*{box-sizing:border-box}body{margin:auto;max-width:64rem;padding:clamp(1rem,4vw,3rem);color:CanvasText;background:Canvas}
a{color:var(--accent);text-underline-offset:.2em}nav{display:flex;align-items:center;flex-wrap:wrap;gap:.3rem 1.2rem;border-bottom:1px solid GrayText;padding:.6rem 0}
nav a{text-decoration:none;padding:.35rem 0;font-weight:600;font-size:.875rem}nav a:hover,nav a[aria-current]{text-decoration:underline}.doc-brand{margin-inline-end:auto;color:CanvasText;font-size:1rem}
h1,h2,h3{line-height:1.25}h1{font-size:clamp(1.8rem,5vw,2.7rem)}h2{margin-top:2rem}
pre{padding:1rem;border:1px solid GrayText;border-radius:.5rem;max-width:100%;overflow:auto}
code{font-family:ui-monospace,monospace}li{margin-block:.4rem}section{margin-block:1.5rem}
.table-scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.88rem;text-align:start}th,td{padding:.6rem;vertical-align:top;border:1px solid GrayText;text-align:start}td code,th code{overflow-wrap:anywhere}caption{text-align:start;padding:.5rem}footer{border-top:1px solid GrayText;margin-top:3rem;padding:1rem 0;display:flex;flex-wrap:wrap;gap:.5rem 1rem;font-size:.85rem}footer span{margin-inline-end:auto}
a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
/* Release history is a first-class, static documentation route. */
.release-page{
  --release-bg:light-dark(#f7f8fc,#151522);--release-panel:light-dark(#fff,#202035);
  --release-edge:light-dark(#dfe1eb,#45456a);--release-muted:light-dark(#5c6279,#bdbfd4);
  --release-ink:light-dark(#191935,#f3f3ff);background:var(--release-bg);color:var(--release-ink);
}
.release-page .doc-brand{color:var(--release-ink)}
.release-hero{margin:1.25rem 0 1.5rem;border-radius:1rem;padding:clamp(1.1rem,3vw,1.75rem);background:radial-gradient(ellipse at 100% 0%,#4d3b85,transparent 58%),#17172e;color:#f3f3ff}
.release-kicker{margin:0;color:#c7bdff;font:650 .74rem/1.4 ui-monospace,monospace;letter-spacing:.095em;text-transform:uppercase}
.release-hero h1{margin:.7rem 0 .5rem;font-size:clamp(2rem,5vw,3.1rem);letter-spacing:-.045em}
.release-hero>p:not(.release-kicker){margin:.25rem 0 1rem;max-width:58ch;color:#dedbf5}
.release-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr));gap:.75rem;margin:0}
.release-summary>div{min-width:0;border:1px solid #625b8f;border-radius:.75rem;padding:.8rem 1rem;background:#ffffff0b}
.release-summary dt{font-weight:600;font-size:.8rem;color:#dedbf5}
.release-summary dd{margin:.25rem 0 0;font-size:1.4rem;font-weight:750;letter-spacing:-.035em}
.release-summary dd small{display:block;letter-spacing:0;font-size:.78rem;font-weight:450;color:#dedbf5}
.release-resources{display:flex;gap:.55rem 1.25rem;flex-wrap:wrap;margin:1.1rem 0 0;padding:0;list-style:none}
.release-resources a{color:#c7bdff;font-size:.875rem}
.release-layout{display:grid;grid-template-columns:minmax(11rem,14rem) minmax(0,1fr);gap:clamp(1rem,3vw,2rem);align-items:start}
.release-index{position:sticky;top:1rem;background:var(--release-panel);border:1px solid var(--release-edge);border-radius:.85rem;padding:1rem;min-width:0}
.release-index h2{font-size:1rem;margin:0 0 .65rem;letter-spacing:-.015em}
.release-index ol{list-style:none;padding:0;margin:0}
.release-index li{margin:0}
.release-index a{display:flex;flex-wrap:wrap;gap:.1rem .5rem;align-items:center;justify-content:space-between;padding:.45rem .4rem;text-decoration:none;border-radius:.4rem;min-height:36px}
.release-index a:hover{background:var(--release-bg);text-decoration:underline}
.release-index small{font-size:.72rem;color:var(--release-muted)}
.release-timeline{list-style:none;margin:0;padding:0 0 0 1.2rem;border-inline-start:1px solid var(--release-edge);min-width:0}
.release-timeline>li{position:relative;margin:0 0 1.35rem}
.release-timeline>li::before{content:"";position:absolute;inset-inline-start:-1.55rem;top:1.5rem;width:.6rem;height:.6rem;border:2px solid var(--release-bg);border-radius:50%;background:var(--accent)}
.release-card{background:var(--release-panel);border:1px solid var(--release-edge);border-radius:.85rem;padding:clamp(1rem,3vw,1.5rem);scroll-margin-top:1rem;min-width:0}
.release-card:target{outline:2px solid var(--accent);outline-offset:3px}
.release-card-header{display:flex;gap:.5rem 1rem;align-items:center;justify-content:space-between;flex-wrap:wrap}
.release-status{display:inline-flex;align-items:center;max-width:100%;gap:.35rem;font-weight:650;font-size:.75rem;padding:.25rem .6rem;border-radius:99px;color:light-dark(#464363,#d8d5f4);background:light-dark(#eeedf8,#393858)}
.release-status[data-status="published"]{color:light-dark(#1f6942,#b6edcc);background:light-dark(#e3f4e9,#254939)}
.release-status[data-status="candidate"]{color:light-dark(#865000,#ffe09e);background:light-dark(#fff3d9,#624919)}
.release-status[data-status="placeholder"]{color:var(--release-muted);background:var(--release-bg);border:1px solid var(--release-edge)}
.release-card h2{font-size:clamp(1.15rem,2.4vw,1.45rem);letter-spacing:-.025em;margin:.7rem 0 .9rem}
.release-card h2 code{font-size:.9em;color:var(--accent);margin-inline-end:.2rem}
.release-meta{margin:0;font-size:.78rem;color:var(--release-muted)}
.release-changes h3{margin:1.2rem 0 .45rem;font-size:.9rem;letter-spacing:-.01em}
.release-changes ul{padding-inline-start:1.25rem;margin:.45rem 0 1rem}
.release-changes li{margin:.4rem 0;font-size:.9rem;overflow-wrap:anywhere}
.release-migration{padding:.75rem 1rem;border-inline-start:3px solid var(--accent);background:var(--release-bg);border-radius:.4rem;font-size:.875rem;margin:1rem 0}
.release-migration h3{margin:0 0 .25rem;font-size:.9rem}
.release-migration p{margin:0}
.release-links{display:flex;flex-wrap:wrap;gap:.5rem 1rem;border-top:1px solid var(--release-edge);padding-top:.7rem;margin:1rem 0 0;font-size:.875rem}
.release-links a{display:inline-flex;align-items:center;min-height:32px}
@media(max-width:720px){
  .release-hero{padding:1rem;margin:1rem 0}
  .release-hero>p:not(.release-kicker){font-size:.9rem;margin:.25rem 0 .75rem}
  .release-summary>div{padding:.65rem .75rem}
  .release-resources{margin:.7rem 0 0}
  .release-layout{grid-template-columns:minmax(0,1fr)}
  .release-index{position:static;padding:.75rem}
  .release-index ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(5.65rem,100%),1fr));gap:.15rem .35rem}
  .release-index a{justify-content:start;align-items:flex-start;flex-direction:column;gap:.1rem;font-size:.8rem;overflow-wrap:anywhere}
  .release-index small{font-size:.68rem}
  .release-timeline{padding-inline-start:.8rem}
  .release-timeline>li::before{inset-inline-start:-1.15rem}
}

`;
const navLink = (href,label,path) => `<a href="${href}"${href===path?' aria-current="page"':''}>${label}</a>`;
const page = ({title,description,path,body}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonicalOrigin + path}">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64"><link rel="icon" type="image/png" href="/favicon-64.png" sizes="64x64">
<link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<meta property="og:type" content="website"><meta property="og:site_name" content="Velqora UI">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonicalOrigin + path}">
<meta property="og:image" content="${canonicalOrigin}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Velqora UI — Angular 22 component library, examples and API guides">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${canonicalOrigin}/og-image.png"><meta name="twitter:image:alt" content="Velqora UI — Angular 22 component library, examples and API guides">
<style>${css}</style></head><body${path==='/release-notes/'?' class="release-page"':''}><nav aria-label="Primary"><a class="doc-brand" href="/">Velqora Home</a>${navLink('/#Select','Component studio',path)}${navLink('/components/','Component guides',path)}${navLink('/release-notes/','Release notes',path)}</nav><main>${body}</main><footer><span>Velqora UI · Angular components · MIT license</span><a href="https://www.npmjs.com/package/velqora-ui">npm</a><a href="https://github.com/askarthemasss/velqora-ui">Repository</a></footer></body></html>`;
const intro = 'Standalone Angular components with examples, binding modes, accessibility and API reference. Interactive previews open in the existing studio.';
const install = `<section><h2>Install and import</h2><p>Install the verified published version from npm:</p>${code('npm install velqora-ui@' + release.publishedVersion)}
${candidate ? `<p>These examples target the unreleased ${esc(manifest.version)} candidate. They may use APIs absent from the published version above. Use the <a href="/velqora-ui-${esc(manifest.version)}.tgz">exact preview archive</a> to run these examples. Copy its full link address from this host and substitute it below. Example:</p>${code('npm install "<copied archive link>"')}` : `<p>The studio corresponds to published version ${esc(manifest.version)}.</p>`}</section>`;
const write = (path, html) => {
  const dir = join(browser, path);
  mkdirSync(dir, {recursive:true});
  writeFileSync(join(dir, 'index.html'), html);
};
const modes = ['Signals', 'Variables', 'Reactive Forms', 'Signal Forms', 'Template-driven forms'];
for (const item of items) {
  const variants = arr(property(recipeData,item.name)).map(recipe => ({
    title: str(property(recipe,'title')), example: str(property(recipe,'example')), desc: str(property(recipe,'desc'))
  }));
  const api = arr(property(apiData,item.name)).map(str);
  const advanced = customization[item.name];
  assert.ok(item.examples.length && variants.length && api.length && advanced?.example && advanced.css && advanced.note, item.name + ' data incomplete');
  const examples = item.examples.map((example,i) => '<h3>' + esc(item.examples.length===1?'Standalone Angular example':modes[i]??'Example '+(i+1)) + '</h3>' + code(example)).join('');
  const recipes = variants.map(v => '<h3>'+esc(v.title)+'</h3><p>'+esc(v.desc)+'</p>'+code(v.example)).join('');
  const list = api.map(row => {
    const name = row.match(/^\w+/)?.[0] ?? row;
    const kind = / = input\.required</.test(row) ? 'Required input' : / = model(?:<|\()/.test(row) ? 'Two-way model' : / = output(?:<|\()/.test(row) ? 'Output' : 'Optional input';
    const binding = kind === 'Output' ? '(' + name + ')' : kind === 'Two-way model' ? '[(' + name + ')] or [' + name + '] + (' + name + 'Change)' : '[' + name + ']';
    return '<tr><th scope="row"><code>'+esc(binding)+'</code></th><td>'+esc(kind)+'</td><td><code>'+esc(row)+'</code></td></tr>';
  }).join('');
  const selectorList = theme(item.name, themeParts).split(' ').filter(Boolean).map(x => '<code>'+esc(x)+'</code>').join(' · ');
  const tokenList = theme(item.name, themeTokens).split(' ').filter(Boolean).map(x => '<code>--vq-'+esc(x)+'</code>').join(' · ');
  const advancedSection = `<section><h2>Customize ${esc(item.name)}</h2><p>${esc(advanced.note)}</p><h3>Advanced standalone Angular example</h3>${code(advanced.example)}<h3>Scoped styles.scss</h3><p>Host variables inherit. Put descendant overrides in the global stylesheet under the shown host class. Avoid disabling focus indicators; test contrast and keyboard states in both themes.</p>${code(advanced.css)}<h3>Available elements and classes</h3><p>${selectorList}</p>${tokenList ? '<h3>Component-specific CSS variables</h3><p>'+tokenList+'</p>' : ''}</section>`;
  const workflow = item.name === 'Email' ? '<section><h2>Submit and asynchronous validation workflow</h2><p>Try the interactive form above in the Studio. Classic forms reveal untouched errors on submit; Signal Forms submit marks fields touched. Use explicit submitted for app-managed submit-only state. Async checks report pending without blocking editing or appearing invalid. This example uses only a local simulation and focuses the invalid field on submit.</p>'+code(readFileSync('docs/form-workflow.ts','utf8'))+'</section>' : '';
  const body = `<h1>${esc(item.name)} · Angular ${itemKind(item)}</h1><p><code>${esc(item.tag)}</code>: ${esc(item.note)}</p><p><a href="${studio(item)}">Try ${esc(item.name)} in the interactive studio</a></p>
${install}<section><h2>Complete binding examples</h2>${examples}</section>${workflow}<section><h2>Usage and accessibility recipes</h2>${recipes}</section>${advancedSection}<section><h2>Inputs, models and outputs</h2><p>Declarations show the exact defaults and payload types. Models also emit Change events. Inputs without an initializer are undefined until supplied.</p><div class="table-scroll"><table><caption>Component API</caption><thead><tr><th scope="col">Binding</th><th scope="col">Kind</th><th scope="col">Type and default declaration</th></tr></thead><tbody>${list}</tbody></table></div></section>`;
  write(route(item), page({title:`${item.name} Angular ${itemKind(item)} | Velqora UI`,description:item.name + ': ' + item.note,path:route(item),body}));
}
write('/components/', page({title:'Angular component guides | Velqora UI',description:intro,path:'/components/',body:`<h1>Angular component guides</h1><p>${esc(intro)}</p><p><a href="#performance">Loading and performance</a></p><ul>${items.map(i=>`<li><a href="${route(i)}">${esc(i.name)}</a> · ${esc(i.note)}</li>`).join('')}</ul><section id="performance"><h2>Loading and performance</h2><p>Load only the standalone components your feature imports. For a deferred feature, import its standalone component into the parent but avoid eager references to it in that same template. Angular can then split its code; use an accessible placeholder and test the resulting interaction. Deferral belongs to the consuming application, not every field.</p>${code('@defer (on viewport) {\n  <app-example />\n} @placeholder {\n  <div>Loading your feature…</div>\n}')}<p>For more information, see <a href="https://angular.dev/guide/templates/defer">Angular deferred loading</a>.</p></section>` }));
// The registry history and immutable docs artifacts are intentionally distinct.
assert.equal(new Set(history.map(entry=>entry.version)).size, history.length);
assert.ok(history.some(entry=>entry.version===manifest.version), 'Add release notes for the current version');
assert.ok(history.some(entry=>entry.version===release.publishedVersion), 'Add notes for the verified published version');
const statusLabel = {candidate:'Release candidate · not published',published:'Published on npm',archive:'Archived candidate · not published on npm',placeholder:'Registry placeholder · not a library release'};
const shortStatus = {candidate:'Candidate',published:'Published',archive:'Archive',placeholder:'Placeholder'};
const stateFor = entry => entry.version===release.publishedVersion ? 'published' : entry.status;
const publicationDate = date => new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(date));
function renderChanges(entry){
  const groups = entry.groups ?? [{title:'Changes',changes:entry.changes}];
  assert.ok(groups.length,entry.version+' missing release groups');
  assert.ok(groups.every(group=>group.title&&group.changes?.length),entry.version+' missing grouped changes');
  return groups.map(group=>`<div class="release-changes"><h3>${esc(group.title)}</h3><ul>${group.changes.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>`).join('');
}
const releaseCards = history.map(entry => {
  // Update the recorded date and status only after verified npm approval.
  const status = stateFor(entry);
  assert.ok(statusLabel[status], entry.version+' release note incomplete');
  assert.ok(status!=='published'||entry.date, entry.version+' needs a verified publication date');
  const archive = entry.status!=='placeholder' ? `<a href="/velqora-ui-${esc(entry.version)}.tgz">Exact archive</a>`:'';
  const npm = status==='published'||status==='placeholder' ? `<a href="https://www.npmjs.com/package/velqora-ui/v/${esc(entry.version)}">npm version</a>`:'';
  const source = entry.source ? `<a href="${esc(entry.source)}">Change source</a>`:'';
  const links=[archive,npm,source].filter(Boolean).join('');
  return `<li><article class="release-card" id="v${esc(entry.version)}"><header class="release-card-header"><span class="release-status" data-status="${status}">${statusLabel[status]}</span>${entry.date?`<p class="release-meta">Registry publication: <time datetime="${esc(entry.date)}">${esc(publicationDate(entry.date))} UTC</time></p>`:''}</header><h2><code>v${esc(entry.version)}</code> ${esc(entry.title)}</h2>${renderChanges(entry)}${entry.migration?`<aside class="release-migration"><h3>Upgrade notes</h3><p>${esc(entry.migration)}</p></aside>`:''}${links?`<div class="release-links">${links}</div>`:''}</article></li>`;
}).join('');
const latestEntry = history.find(entry=>entry.version===release.publishedVersion);
const versions = history.map(entry=>`<li><a href="#v${esc(entry.version)}"><code>v${esc(entry.version)}</code><small>${shortStatus[stateFor(entry)]}</small></a></li>`).join('');
const releaseOverview = `<header class="release-hero"><p class="release-kicker">Changelog · Angular UI</p><h1>Release notes</h1><p>What changed, which versions are published, and what to check when upgrading Velqora UI.</p><dl class="release-summary"><div><dt>Latest verified npm release</dt><dd>v${esc(release.publishedVersion)}<small>${esc(publicationDate(latestEntry.date))} UTC${candidate?'':' · Docs correspond to this version'}</small></dd></div>${candidate?`<div><dt>Documentation preview</dt><dd>v${esc(manifest.version)}<small>Unreleased candidate · not on npm</small></dd></div>`:''}</dl><ul class="release-resources"><li><a href="https://registry.npmjs.org/velqora-ui">Registry metadata</a></li><li><a href="https://github.com/askarthemasss/velqora-ui/blob/main/releases/SHA256SUMS">Archive checksums</a></li></ul></header>`;
write('/release-notes/',page({title:'Release notes and version history | Velqora UI',description:'Verified npm releases, archived candidates, migration notes and current Velqora UI changes.',path:'/release-notes/',body:`${releaseOverview}<div class="release-layout"><aside class="release-index" aria-label="Jump to a version"><h2>Versions</h2><ol>${versions}</ol></aside><ol class="release-timeline" aria-label="Version history">${releaseCards}</ol></div>`}));
const paths=['/','/components/','/release-notes/',...items.map(route)];
mkdirSync(browser,{recursive:true});
writeFileSync(join(browser,'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: '+canonicalOrigin+'/sitemap.xml\n');
writeFileSync(join(browser,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+canonicalOrigin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated', items.length, 'component guides, directory, release notes, robots.txt and sitemap.xml.');
