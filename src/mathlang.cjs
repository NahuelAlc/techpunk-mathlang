"use strict";
// Núcleo extraído de MathXR 0.1. El árbol de la expresión es común a ambos exportadores.
function parse(s, d) {
  if (s.length > 160) throw Error("Máximo de 160 caracteres.");
  const ts =
    s
      .replaceAll("−", "-")
      .replaceAll("²", "^2")
      .replaceAll("³", "^3")
      .replace(/[·×]/g, "*")
      .match(/[0-9]+|[^\s]/g) || [];
  if (ts.some((t) => /^\d{13,}$/.test(t))) throw Error("Usa coeficientes de hasta 12 cifras.");
  let i = 0;
  const peek = () => ts[i] || "",
    take = () => ts[i++],
    num = (t) => /^\d+$/.test(t);
  function fail(m) {
    throw Error(m);
  }
  function atom() {
    let t = take(),
      a;
    if (t === "(") {
      a = sum();
      if (take() !== ")") fail("Falta cerrar un paréntesis.");
      a = ["()", a];
    } else if (t === "x" || num(t)) a = [num(t) ? t.replace(/^0+(?=\d)/, "") : t];
    else fail("Se esperaba un número, x o un paréntesis.");
    if (peek() === "^") {
      take();
      let k = take();
      if (!num(k) || Number(k) > 20) fail("El exponente debe ser un número natural hasta 20.");
      a = ["^", a, [k.replace(/^0+(?=\d)/, "")]];
    }
    return a;
  }
  function minus() {
    if (peek() !== "-") return atom();
    if (d === "ℕ") fail("Para usar signos negativos, cambia a ℤ u otro dominio.");
    take();
    return ["neg", atom()];
  }
  function product() {
    let a = minus();
    while (["*", "x", "("].includes(peek())) {
      if (peek() === "*") take();
      a = ["*", a, minus()];
    }
    return a;
  }
  function sum() {
    let a = product();
    while (["+", "-"].includes(peek())) {
      if (peek() === "-" && d === "ℕ") fail("La resta en ℕ se trunca. Elige ℤ para restar.");
      a = [take(), a, product()];
    }
    return a;
  }
  let root = sum();
  if (peek()) fail("Revisa la expresión a partir de «" + peek() + "».");
  return root;
}
function fmt([op, a, b], mode) {
  const m = mode === "math",
    l = mode === "lean",
    sym = (t) => (m ? "<mo>" + t + "</mo>" : t);
  if (!a) return m ? (op === "x" ? "<mi>x</mi>" : "<mn>" + op + "</mn>") : op;
  let u = fmt(a, mode),
    v = b ? fmt(b, mode) : "";
  if (op === "()") return sym("(") + u + sym(")");
  if (l && op === "^") return "(" + u + " ^ (" + v + " : Nat))";
  if (l) return op === "neg" ? "(-" + u + ")" : "(" + u + " " + op + " " + v + ")";
  if (op === "neg") return sym("-") + u;
  if (op === "^") return m ? "<msup><mrow>" + u + "</mrow>" + v + "</msup>" : u + "^{" + v + "}";
  return u + (op === "*" ? (m ? sym("·") : "\\cdot ") : sym(op)) + v;
}
function value([op, a, b], x) {
  if (!a) return op === "x" ? x : Number(op);
  const u = value(a, x),
    v = b ? value(b, x) : 0;
  switch (op) {
    case "()":
      return u;
    case "neg":
      return -u;
    case "+":
      return u + v;
    case "-":
      return u - v;
    case "*":
      return u * v;
    case "^":
      return u ** v;
  }
}
const domains = { ℤ: ["Int", "Z"], ℕ: ["Nat", "N"], ℝ: ["ℝ", "R"], ℂ: ["ℂ", "C"], ℚ: ["ℚ", "Q"] };
function render(tree, d, index = "") {
  const f = index ? "<msub><mi>f</mi><mn>" + index + "</mn></msub>" : "<mi>f</mi>";
  return (
    '<math display="block">' +
    f +
    "<mo>:</mo><mi>" +
    d +
    "</mi><mo>→</mo><mi>" +
    d +
    '</mi></math><math display="block">' +
    f +
    "<mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo>" +
    fmt(tree, "math") +
    "</math>"
  );
}
function compile(entries, numbered) {
  const mathlib = entries.some((e) => domains[e.d][0].length === 1);
  let lean = mathlib ? "import Mathlib\n\n" : "";
  let tex = String.raw`\documentclass{article}
\usepackage{amsmath,amssymb}
\begin{document}
`;
  entries.forEach(({ tree, d }, i) => {
    const [T, r] = domains[d],
      R = "\\mathbb{" + r + "}",
      name = numbered ? "f" + (i + 1) : "f",
      label = numbered ? "f_{" + (i + 1) + "}" : "f";
    tex += String.raw`\[ ${label} : ${R} \to ${R}, \qquad ${label}(x)=${fmt(tree, "tex")} \]` + "\n";
    lean +=
      "def " +
      name +
      " (x : " +
      T +
      ") : " +
      T +
      " := " +
      fmt(tree, "lean") +
      "\n#check " +
      name +
      "\n" +
      (T.length > 1 ? "#eval " + name + " 5\n" : "") +
      "\n";
  });
  return { tex: tex + "\\end{document}\n", lean, mathlib };
}
// Normaliza notación gráfica, sin ejecutar ni interpretar comandos arbitrarios.
function normalize(s) {
  return s
    .replace(/\\(left|right|textstyle|displaystyle|,|;|!|quad|:)/g, "")
    .replace(/\s/g, "")
    .replace(/^(f\(x\)|y)=/, "")
    .replace(/\^\{(\d+)\}/g, "^$1")
    .replace(/\\(times|cdot)/g, "*");
}

module.exports = {parse, value, compile, normalize, render};
