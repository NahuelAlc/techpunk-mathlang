const assert = require("node:assert/strict");
const {spawnSync} = require("node:child_process");
const cli = require("node:path").resolve(__dirname, "../src/cli.cjs");
const run = (...args) => spawnSync(process.execPath,[cli, ...args], {encoding:"utf8"});
const result = run("Z", String.raw`f(x)=x^{2}+3x+2`);
assert.equal(result.status,0);
const {atFive, mathlib, lean, tex} = JSON.parse(result.stdout);
assert.equal(atFive,42);
assert.equal(mathlib,false);
assert.ok(lean.includes("def f (x : Int)"));
assert.ok(tex.includes("\\mathbb{Z}"));
for(const args of [["N","x-2"],["X","x"],["Z","23 4"],["Z","x/(x-1)"],["R","process.exit()"]])
  assert.equal(run(...args).status,1);
console.log("Interfaz de línea de comandos correcta.");
