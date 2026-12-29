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
const slug = item => item.tag.replace(/^vq-/, '');
const route = item => '/components/' + slug(item) + '/';
assert.equal(items.length, 36);
assert.equal(new Set(items.map(route)).size, items.length);
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const code = x => '<pre><code>' + esc(x) + '</code></pre>';
const studio = item => '/#' + encodeURIComponent(item.name);
const css = `
:root{color-scheme:light dark;font:16px/1.6 system-ui;--accent:light-dark(#4735b4,#c2b7ff)}
*{box-sizing:border-box}body{margin:auto;max-width:64rem;padding:clamp(1rem,4vw,3rem);color:CanvasText;background:Canvas}
a{color:var(--accent);text-underline-offset:.2em}nav{display:flex;flex-wrap:wrap;gap:1rem;border-bottom:1px solid GrayText;padding:.6rem 0}
h1,h2,h3{line-height:1.25}h1{font-size:clamp(1.8rem,5vw,2.7rem)}h2{margin-top:2rem}
pre{padding:1rem;border:1px solid GrayText;border-radius:.5rem;max-width:100%;overflow:auto}
code{font-family:ui-monospace,monospace}li{margin-block:.4rem}section{margin-block:1.5rem}footer{border-top:1px solid GrayText;margin-top:3rem;padding:1rem 0}
a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
`;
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
<style>${css}</style></head><body><nav aria-label="Primary"><a href="/">Velqora Studio</a><a href="/components/">Component guides</a><a href="https://github.com/askarthemasss/velqora-ui">Repository</a></nav><main>${body}</main><footer>Velqora UI · Angular components · MIT license</footer></body></html>`;
const intro = 'Standalone Angular components with examples, binding modes, accessibility and API reference. Interactive previews open in the existing studio.';
const install = `<section><h2>Install and import</h2><p>Install the published package from npm:</p>${code('npm install velqora-ui')}<p>The examples below are generated from the current ${esc(manifest.version)} studio candidate. If the registry release is earlier, use the exact <a href="/velqora-ui-${esc(manifest.version)}.tgz">candidate archive</a> in an Angular consumer instead.</p>${code('npm install ' + canonicalOrigin + '/velqora-ui-' + manifest.version + '.tgz')}</section>`;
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
  assert.ok(item.examples.length && variants.length && api.length, item.name + ' data incomplete');
  const examples = item.examples.map((example,i) => '<h3>' + esc(item.examples.length===1?'Standalone Angular example':modes[i]??'Example '+(i+1)) + '</h3>' + code(example)).join('');
  const recipes = variants.map(v => '<h3>'+esc(v.title)+'</h3><p>'+esc(v.desc)+'</p>'+code(v.example)).join('');
  const list = api.map(row => '<li><code>'+esc(row)+'</code></li>').join('');
  const body = `<h1>${esc(item.name)} · Angular component</h1><p><code>${esc(item.tag)}</code>: ${esc(item.note)}</p><p><a href="${studio(item)}">Try ${esc(item.name)} in the interactive studio</a></p>
${install}<section><h2>Complete binding examples</h2>${examples}</section><section><h2>Usage and accessibility recipes</h2>${recipes}</section><section><h2>Inputs, models and outputs</h2><ul>${list}</ul></section><p><a href="/components/">Browse all 36 components</a></p>`;
  write(route(item), page({title:`${item.name} Angular component | Velqora UI`,description:item.name + ': ' + item.note,path:route(item),body}));
}
write('/components/', page({title:'Angular component guides | Velqora UI',description:intro,path:'/components/',body:`<h1>Angular component guides</h1><p>${esc(intro)}</p><ul>${items.map(i=>`<li><a href="${route(i)}">${esc(i.name)}</a> · ${esc(i.note)}</li>`).join('')}</ul>`}));
const paths=['/','/components/',...items.map(route)];
mkdirSync(browser,{recursive:true});
writeFileSync(join(browser,'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: '+canonicalOrigin+'/sitemap.xml\n');
writeFileSync(join(browser,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>'  <url><loc>'+canonicalOrigin+p+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated', items.length, 'component guides, directory, robots.txt and sitemap.xml.');
