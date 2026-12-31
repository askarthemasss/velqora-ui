// Compile the code users copy, independently of the live preview templates.
import ts from "typescript";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const source = ts.createSourceFile(
  "main.ts",
  readFileSync("docs/main.ts", "utf8"),
  ts.ScriptTarget.Latest,
);
const dir = mkdtempSync(".example-check-");
const files = [];
function collect(node) {
  if (
    ts.isPropertyAssignment(node) &&
    (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
    node.name.text === "examples"
  ) {
    assert(ts.isArrayLiteralExpression(node.initializer));
    for (const snippet of node.initializer.elements) {
      assert(ts.isStringLiteralLike(snippet));
      const name = "example-" + files.length + ".ts";
      writeFileSync(dir + "/" + name, snippet.text);
      files.push(name);
    }
  }
  ts.forEachChild(node, collect);
}
try {
  collect(source);
  const advanced = JSON.parse(readFileSync("docs/customization.json", "utf8"));
  assert.equal(Object.keys(advanced).length, 40);
  for (const [component, { example, css, note }] of Object.entries(advanced)) {
    assert.ok(example && css && note, component + " missing customization");
    const name = "advanced-" + component + ".ts";
    writeFileSync(dir + "/" + name, example);
    files.push(name);
  }
  const workflow = readFileSync("docs/form-workflow.ts", "utf8");
  writeFileSync(dir + "/form-workflow.ts", workflow);
  files.push("form-workflow.ts");
  assert.equal(files.length, 157, "All binding modes, 40 standalone customizations and real form workflow must compile");
  writeFileSync(
    dir + "/tsconfig.json",
    JSON.stringify({
      extends: "../tsconfig.json",
      compilerOptions: { noEmit: true },
      files,
    }),
  );
  execFileSync("node_modules/.bin/ngc", ["-p", dir + "/tsconfig.json"], {
    stdio: "inherit",
  });
  console.log(files.length, "copyable Angular examples compiled");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
