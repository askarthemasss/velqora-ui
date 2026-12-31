/* Generate crawlable documentation from the maintained studio's literal data.
   No Angular runtime, generated source or external fetch is needed. */
import ts from 'typescript';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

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
assert.equal(items.length, 40);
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
.release-card{border:1px solid GrayText;border-radius:.8rem;padding:clamp(.9rem,3vw,1.5rem);margin:1.1rem 0}.release-card h2{margin:.4rem 0}.release-status{font-weight:700;font-size:.8rem;color:var(--accent);letter-spacing:.04em}.release-meta{font-size:.9rem}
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
<style>${css}</style></head><body><nav aria-label="Primary"><a class="doc-brand" href="/">Velqora Home</a>${navLink('/#Select','Component studio',path)}${navLink('/components/','Component guides',path)}${navLink('/release-notes/','Release notes',path)}</nav><main>${body}</main><footer><span>Velqora UI · Angular components · MIT license</span><a href="https://www.npmjs.com/package/velqora-ui">npm</a><a href="https://github.com/askarthemasss/velqora-ui">Repository</a></footer></body></html>`;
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
  const body = `<h1>${esc(item.name)} · Angular ${itemKind(item)}</h1><p><code>${esc(item.tag)}</code>: ${esc(item.note)}</p><p><a href="${studio(item)}">Try ${esc(item.name)} in the interactive studio</a></p>
${install}<section><h2>Complete binding examples</h2>${examples}</section><section><h2>Usage and accessibility recipes</h2>${recipes}</section>${advancedSection}<section><h2>Inputs, models and outputs</h2><p>Declarations show the exact defaults and payload types. Models also emit Change events. Inputs without an initializer are undefined until supplied.</p><div class="table-scroll"><table><caption>Component API</caption><thead><tr><th scope="col">Binding</th><th scope="col">Kind</th><th scope="col">Type and default declaration</th></tr></thead><tbody>${list}</tbody></table></div></section>`;
  write(route(item), page({title:`${item.name} Angular ${itemKind(item)} | Velqora UI`,description:item.name + ': ' + item.note,path:route(item),body}));
}
write('/components/', page({title:'Angular component guides | Velqora UI',description:intro,path:'/components/',body:`<h1>Angular component guides</h1><p>${esc(intro)}</p><p><a href="#performance">Loading and performance</a></p><ul>${items.map(i=>`<li><a href="${route(i)}">${esc(i.name)}</a> · ${esc(i.note)}</li>`).join('')}</ul><section id="performance"><h2>Loading and performance</h2><p>Load only the standalone components your feature imports. For a deferred feature, import its standalone component into the parent but avoid eager references to it in that same template. Angular can then split its code; use an accessible placeholder and test the resulting interaction. Deferral belongs to the consuming application, not every field.</p>${code('@defer (on viewport) {\n  <app-example />\n} @placeholder {\n  <div>Loading your feature…</div>\n}')}<p>For more information, see <a href="https://angular.dev/guide/templates/defer">Angular deferred loading</a>.</p></section>` }));
// The registry history and immutable docs artifacts are intentionally distinct.
assert.equal(new Set(history.map(entry=>entry.version)).size, history.length);
assert.ok(history.some(entry=>entry.version===manifest.version), 'Add release notes for the current version');
assert.ok(history.some(entry=>entry.version===release.publishedVersion), 'Add notes for the verified published version');
const statusLabel = {candidate:'Release candidate · not published',published:'Published on npm',archive:'Archived candidate · not published on npm',placeholder:'Registry placeholder · not a library release'};
const releaseCards = history.map(entry => {
  // Update the entry's recorded date in release-history.json after npm approval.
  const status = entry.version===release.publishedVersion ? 'published' : entry.status;
  assert.ok(statusLabel[status] && entry.changes.length, entry.version+' release note incomplete');
  assert.ok(status!=='published'||entry.date, entry.version+' needs a verified publication date');
  const archive = entry.status!=='placeholder' ? `<a href="/velqora-ui-${esc(entry.version)}.tgz">Exact archive</a>`:'';
  const npm = status==='published'||status==='placeholder' ? `<a href="https://www.npmjs.com/package/velqora-ui/v/${esc(entry.version)}">npm version</a>`:'';
  const source = entry.source ? `<a href="${esc(entry.source)}">Change source</a>`:'';
  const links=[archive,npm,source].filter(Boolean).join(' · ');
  return `<article class="release-card" id="v${esc(entry.version)}"><div class="release-status">${statusLabel[status]}</div><h2><code>${esc(entry.version)}</code> — ${esc(entry.title)}</h2>${entry.date?`<p class="release-meta">Registry publication: <time datetime="${esc(entry.date)}">${esc(entry.date.slice(0,10))} UTC</time></p>`:''}<ul>${entry.changes.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>${entry.migration?`<p><strong>Migration:</strong> ${esc(entry.migration)}</p>`:''}${links?`<p>${links}</p>`:''}</article>`;
}).join('');
write('/release-notes/',page({title:'Release notes and version history | Velqora UI',description:'Verified npm releases, archived candidates, migration notes and current Velqora UI changes.',path:'/release-notes/',body:`<h1>Release notes</h1><p>Track published features, archived candidates and changes that have not shipped to npm yet. The npm registry currently recorded in this repository is <strong>${esc(release.publishedVersion)}</strong>; this documentation is built from <strong>${esc(manifest.version)}</strong>${candidate?' (unreleased candidate)':''}.</p><p><a href="https://registry.npmjs.org/velqora-ui">Registry metadata</a> · <a href="https://github.com/askarthemasss/velqora-ui/blob/main/releases/SHA256SUMS">Archive checksums</a> · <a href="/components/">Component guides</a></p>${releaseCards}`}));
const paths=['/','/components/','/release-notes/',...items.map(route)];
mkdirSync(browser,{recursive:true});
writeFileSync(join(browser,'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: '+canonicalOrigin+'/sitemap.xml\n');
writeFileSync(join(browser,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+canonicalOrigin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated', items.length, 'component guides, directory, release notes, robots.txt and sitemap.xml.');
