#!/usr/bin/env bash
# Optional existing-toolchain integration smoke. Never install dependencies.
set -euo pipefail
repo=$(cd "$(dirname "$0")/.." && pwd)
: "${SSR_NODE_MODULES:?Set SSR_NODE_MODULES to an existing compatible Angular SSR node_modules directory}"
primary=$(cd "$repo/node_modules" && pwd -P)
secondary=$(cd "$SSR_NODE_MODULES" && pwd -P)
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
cp -R "$repo/tests/ssr-optional/." "$fixture/"
cp -R "$repo/lib" "$fixture/lib"
mkdir "$fixture/node_modules"
PRIMARY_MODULES="$primary" SSR_MODULES="$secondary" FIXTURE_MODULES="$fixture/node_modules" node --input-type=module <<'JS'
import {readdirSync, existsSync, mkdirSync, symlinkSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const dest=process.env.FIXTURE_MODULES;
for(const source of [process.env.PRIMARY_MODULES,process.env.SSR_MODULES])for(const name of readdirSync(source)) {
 if(name.startsWith('.')||name==='node_modules')continue;
 const from=join(source,name),to=join(dest,name);
 if(name.startsWith('@')){if(!existsSync(to))mkdirSync(to);for(const entry of readdirSync(from)){const target=join(to,entry);if(!existsSync(target))symlinkSync(join(from,entry),target,'dir');}}
 else if(!existsSync(to))symlinkSync(from,to,'dir');
}
const version=name=>JSON.parse(readFileSync(join(dest,name,'package.json'),'utf8')).version;
const expected=version('@angular/core');for(const name of ['common','compiler','forms','platform-browser','platform-server','compiler-cli'])if(version('@angular/'+name)!==expected)throw Error('Incompatible Angular SSR dependency: '+name+' must match '+expected);
const ssr=version('@angular/ssr');if(ssr.split('.').slice(0,2).join('.')!==expected.split('.').slice(0,2).join('.'))throw Error('Incompatible @angular/ssr '+ssr);
console.log('Optional SSR fixture dependencies verified:',expected,ssr);
JS
cd "$fixture"
NG_BUILD_MAX_WORKERS=${NG_BUILD_MAX_WORKERS:-2} node node_modules/@angular/cli/bin/ng.js build ssr-check
node audit.mjs
