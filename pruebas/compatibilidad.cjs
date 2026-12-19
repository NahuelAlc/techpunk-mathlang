"use strict";
// Compara el núcleo independiente con una copia local de MathXR 0.1.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const core = require("../src/mathlang.cjs");
const source = path.resolve(__dirname, "../../techpunk-mathxr/motor.js");
if (!fs.existsSync(source)) {
  console.error("La prueba opcional requiere una copia de techpunk-mathxr junto a techpunk-mathlang.");
  process.exit(1);
}
const xr = {};
vm.runInNewContext(fs.readFileSync(source, "utf8"), xr, {filename: "motor.js"});

const valid = [
  ["ℤ", "x^2 + 3x + 2"], ["ℤ", "-x^2"], ["ℤ", "(-x)^2"],
  ["ℤ", "2×x−1"], ["ℤ", "x*-2"], ["ℤ", "(x-1)(x+1)"],
  ["ℕ", "(x+2)^2"], ["ℕ", "x^0"], ["ℕ", "0002x"], ["ℕ", "x³"],
  ["ℕ", "2(x+1)(x+2)"], ["ℕ", "0"], ["ℚ", "x² - 4"], ["ℚ", "3·x"],
  ["ℚ", "x(x+3)"], ["ℚ", "x^20"], ["ℚ", "(-1)^3"], ["ℚ", "x+004"],
  ["ℝ", "x"], ["ℝ", "(-x+3)(1+x)"], ["ℝ", "y=x^{2}"], ["ℝ", "x*x^2"],
  ["ℝ", String.raw`f(x)=3\cdot x`], ["ℝ", String.raw`\left(x+1\right)^{2}`],
  ["ℂ", "x^3-x"], ["ℂ", "x(2x - 3)"], ["ℂ", "-(x+1)"],
  ["ℂ", "x^2+x+1"], ["ℂ", "1-x^2"], ["ℂ", "(2x)^3"]
];
const invalid = [
  ["ℕ", "x-1"], ["ℕ", "-2"], ["ℕ", "(-x)^2"], ["ℤ", "x^21"], ["ℤ", "x^-1"],
  ["ℚ", "1/2"], ["ℚ", "."], ["ℝ", "x^x"], ["ℝ", "x+"], ["ℝ", "(x+1"],
  ["ℂ", "x)"], ["ℂ", "i"], ["ℤ", ""], ["ℤ", "1234567890123"], ["ℤ", "x".repeat(161)]
];
function outputs(engine, domain, input) {
  const tree = engine.parse(engine.normalize(input), domain);
  const samples = domain === "ℕ" ? [0,1,5] : [-2,0,1,5];
  return JSON.stringify({
    tree,
    values: samples.map(x => engine.value(tree, x)),
    mathml: engine.render(tree, domain),
    exports: engine.compile([{d:domain, tree}], false)
  });
}
for (const [d,s] of valid) assert.equal(outputs(core,d,s), outputs(xr,d,s), s);
for (const [d,s] of invalid) {
  for (const engine of [core,xr])
    assert.throws(() => engine.parse(engine.normalize(s),d), s);
}
console.log("Coinciden " + valid.length + " expresiones válidas y " + invalid.length + " rechazos.");
