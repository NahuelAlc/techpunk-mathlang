"use strict";
const {parse, value, compile, normalize} = require("./mathlang.cjs");
const domains = {N: "ℕ", Z: "ℤ", Q: "ℚ", R: "ℝ", C: "ℂ"};
const [field, input, ...rest] = process.argv.slice(2);
try {
  if (!Object.hasOwn(domains, field) || !input || rest.length)
    throw Error('Uso: node src/cli.cjs Z "x^2+3x+2"');
  if (input.length > 512 || /[0-9]\s+[0-9]/u.test(input))
    throw Error("Revisa la longitud y la separación de los números.");
  const d = domains[field], expression = normalize(input);
  const tree = parse(expression, d), atFive = value(tree, 5);
  if (!Number.isFinite(atFive)) throw Error("Resultado fuera del intervalo numérico.");
  const {tex, lean, mathlib} = compile([{tree, d}], false);
  console.log(JSON.stringify({expression, domain:d, tree, atFive, tex, lean, mathlib}, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
