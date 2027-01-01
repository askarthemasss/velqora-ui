import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLiteralUnions} from './normalize-declarations.mjs';
test('normalizes only simple equivalent literal unions and is idempotent',()=>{
 const a='type X = "z" | "a" | undefined;\ntype N = 4 | 1 | 2;\ntype Complex = Foo | Bar;\ntype Comment = "z" /* keep */ | "a";\nconst text: "literal | text";';
 const b='type X = "a" | "z" | undefined;\ntype N = 1 | 2 | 4;\ntype Complex = Foo | Bar;\ntype Comment = "z" /* keep */ | "a";\nconst text: "literal | text";';
 assert.equal(normalizeLiteralUnions(a),b);assert.equal(normalizeLiteralUnions(b),b);
});
