# TechPunk MathLang

**Motor de expresiones matemáticas para aplicaciones educativas**

MathLang convierte una fórmula escrita en texto o en un subconjunto de LaTeX en un árbol sintáctico. A partir de ese árbol se puede evaluar la expresión, representarla con MathML y generar documentos LaTeX y definiciones de Lean. El motor procede del cuaderno [MathXR](https://github.com/NahuelAlc/techpunk-mathxr) y se puede usar sin navegador, cámara ni visor.

## Primera conversión

Con Node.js 20 o posterior, ejecuta desde la raíz del proyecto. No se necesitan paquetes adicionales.

```sh
node src/cli.cjs Z "f(x)=x^{2}+3x+2"
```

El resultado incluye `expression`, `domain`, `tree`, `atFive`, `tex`, `lean` y `mathlib`. Para este polinomio, $f(5)=42$. Puedes consultar el [JSON de referencia](ejemplos/polinomio.json).

## Integración en JavaScript

Guarda el siguiente ejemplo en un archivo `.cjs` en la raíz y ejecútalo con Node.js.

```js
const { normalize, parse, value, compile } = require("./src/mathlang.cjs");
const d = "ℤ";
const tree = parse(normalize("f(x)=x^{2}+3x+2"), d);

console.log(value(tree, 5)); // 42
const { tex, lean } = compile([{ tree, d }], false);
console.log(tex);
console.log(lean);
```

## Sintaxis y límites

| Entrada | Interpretación |
| --- | --- |
| `3x`, `3*x`, `3·x` | Producto |
| `(x-1)(x+1)` | Producto de dos factores |
| `-x^2` | Primero la potencia, después el signo |
| `(-x)^2` | El signo forma parte de la base |
| `x^21`, `x^-1`, `1/x` | Expresiones fuera del subconjunto admitido |

Elige N, Z, Q, R o C en la consola. La biblioteca recibe los símbolos ℕ, ℤ, ℚ, ℝ o ℂ. El dominio y el codominio coinciden. En ℕ se rechazan la resta y los signos negativos. Los tipos de Lean para ℚ, ℝ y ℂ requieren Mathlib.

El analizador admite una variable, coeficientes enteros y exponentes naturales de 0 a 20. La expresión normalizada tiene un máximo de 160 caracteres y cada literal admite hasta 12 cifras. La evaluación numérica usa coma flotante de JavaScript. En el caso complejo solo se muestrean entradas reales. Exportar a Lean genera definiciones que se pueden comprobar por separado.

## Pruebas

```sh
node pruebas/motor.cjs
node pruebas/cli.cjs
```

Para comparar las versiones del motor, coloca una copia de MathXR 0.1 en una carpeta llamada `techpunk-mathxr` junto a `techpunk-mathlang` y ejecuta `node pruebas/compatibilidad.cjs`. Esta prueba opcional compara 30 expresiones válidas y 15 rechazos. Cubre árboles, valores numéricos de muestra, MathML, LaTeX y Lean. Verifica la concordancia entre implementaciones. Los casos con resultados conocidos se comprueban en las pruebas del motor.

## Próximo paso

Distinguir los errores de sintaxis de las restricciones de dominio y devolver la posición del símbolo conflictivo para que un editor pueda señalarlo en la fórmula original.
