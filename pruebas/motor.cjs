const assert = require('node:assert/strict');
const {parse, value, compile, normalize} = require('../src/mathlang.cjs');
const tests=[
 ['x² + 3x + 2',5,42],['(x+2)^2',5,49],['-x^2',2,-4],['(-x)^2',2,4],
 ['(x-1)(x+1)',4,15],['x^0',0,1],['x*x^2',-3,-27], ['2×x−1',4,7]
];
for(const [expression,x,expected] of tests){
 const ast = parse(expression, 'ℝ');
 assert.equal(value(ast,x), expected);
}
for (const s of ['','x/0','x;process.exit()','(x+2','x^21','a','f(x)=x','x^-2','x^x'])
 assert.throws(()=>parse(s,'ℝ'));
assert.throws(()=>parse('x-1','ℕ'));
const raw=String.raw`\,\!f(x)=x^{2}+3x+2`;
assert.equal(normalize(raw),'x^2+3x+2');
assert.equal(normalize(String.raw`\textstyle x^{2}-4`),'x^2-4');
const doc=compile(['ℕ','ℤ','ℚ','ℝ','ℂ'].map(d=>({d,tree:parse('x^2',d)})),true);
assert.equal((doc.lean.match(/import Mathlib/g)||[]).length,1);
assert.ok(doc.lean.includes('def f5 (x : ℂ) : ℂ'));
assert.ok(doc.tex.includes('f_{5}'));
console.log('Operaciones, errores, normalización OCR y tipos correctos.');
