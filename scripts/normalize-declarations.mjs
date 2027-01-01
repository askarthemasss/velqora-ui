// TypeScript/ng-packagr can emit equivalent literal unions in different orders
// across independent compilations. Normalize only comment-free, scalar literal
// union nodes; leave every other declaration and token unchanged.
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function normalizeLiteralUnions(source){
 const ast=ts.createSourceFile('velqora-ui.d.ts',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 const replacements=[];
 const scalar=node=>ts.isLiteralTypeNode(node)&&(
   ts.isStringLiteral(node.literal)||ts.isNumericLiteral(node.literal)||
   node.literal.kind===ts.SyntaxKind.TrueKeyword||node.literal.kind===ts.SyntaxKind.FalseKeyword||node.literal.kind===ts.SyntaxKind.NullKeyword
 )||node.kind===ts.SyntaxKind.UndefinedKeyword;
 function visit(node){
   if(ts.isUnionTypeNode(node)&&node.types.every(scalar)){
     const start=node.getStart(ast),end=node.getEnd(),old=source.slice(start,end);
     // Preserve comments/formatting with meaning rather than reinterpret them.
     const values=node.types.map(member=>member.getText(ast));
     if(old===values.join(' | ')){
       const replacement=[...values].sort().join(' | ');
       if(replacement!==old)replacements.push({start,end,replacement});
     }
   }
   ts.forEachChild(node,visit);
 }
 visit(ast);
 for(const {start,end,replacement} of replacements.sort((a,b)=>b.start-a.start))source=source.slice(0,start)+replacement+source.slice(end);
 return source;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=process.argv[2]||'dist/ui/types/velqora-ui.d.ts';
 const source=readFileSync(file,'utf8');const result=normalizeLiteralUnions(source);
 if(result!==source)writeFileSync(file,result);
 console.log('Normalized literal union declaration order for reproducible packaging.');
}
