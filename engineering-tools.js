(() => {
    "use strict";
    const $ = (id) => document.getElementById(id);
    const show = (id, message, error = false) => {
        const node = $(id);
        node.textContent = message;
        node.classList.toggle("is-error", error);
    };
    const fmt = (n) => {
        if (!Number.isFinite(n)) return String(n);
        const clean = Math.abs(n) < 1e-12 ? 0 : n;
        return Number(clean.toPrecision(10)).toString();
    };

    function parseMatrix(id) {
        const raw = $(id).value.trim();
        if (!raw) throw new Error("Matrix " + id.slice(-1).toUpperCase() + " is empty.");
        const rows = raw.split(/[\n;]+/).map(row => row.trim()).filter(Boolean)
            .map(row => row.split(/[\s,]+/).filter(Boolean).map(Number));
        if (!rows.length || rows.length > 5 || rows.some(row => row.length < 1 || row.length > 5)) {
            throw new Error("Each matrix must contain between 1 and 5 rows and columns.");
        }
        const cols = rows[0].length;
        if (rows.some(row => row.length !== cols)) throw new Error("Matrix rows must all have the same number of columns.");
        if (rows.some(row => row.some(value => !Number.isFinite(value)))) throw new Error("Matrix entries must be valid finite numbers.");
        return rows;
    }

    function determinant(matrix) {
        const n = matrix.length;
        const a = matrix.map(row => row.slice());
        let det = 1;
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let row = col + 1; row < n; row++) {
                if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
            }
            if (Math.abs(a[pivot][col]) < 1e-12) return 0;
            if (pivot !== col) {
                [a[pivot], a[col]] = [a[col], a[pivot]];
                det *= -1;
            }
            const p = a[col][col];
            det *= p;
            for (let row = col + 1; row < n; row++) {
                const factor = a[row][col] / p;
                for (let k = col + 1; k < n; k++) a[row][k] -= factor * a[col][k];
            }
        }
        return det;
    }

    function inverse(matrix) {
        const n = matrix.length;
        const a = matrix.map((row, i) => [...row, ...row.map((_, j) => i === j ? 1 : 0)]);
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let row = col + 1; row < n; row++) {
                if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
            }
            if (Math.abs(a[pivot][col]) < 1e-12) throw new Error("This matrix is singular and has no inverse.");
            [a[pivot], a[col]] = [a[col], a[pivot]];
            const divisor = a[col][col];
            for (let k = 0; k < 2 * n; k++) a[col][k] /= divisor;
            for (let row = 0; row < n; row++) {
                if (row === col) continue;
                const factor = a[row][col];
                for (let k = 0; k < 2 * n; k++) a[row][k] -= factor * a[col][k];
            }
        }
        return a.map(row => row.slice(n));
    }

    function calculateMatrix() {
        try {
            const op = $("matrix-operation").value;
            const A = parseMatrix("matrix-a");
            let result;
            if (op === "determinant" || op === "inverse" || op === "transpose") {
                if (A.length !== A[0].length) throw new Error("This operation requires a square matrix.");
                if (op === "determinant") result = "det(A) = " + fmt(determinant(A));
                if (op === "inverse") result = inverse(A);
                if (op === "transpose") result = A[0].map((_, col) => A.map(row => row[col]));
            } else {
                const B = parseMatrix("matrix-b");
                if (op === "add" || op === "subtract") {
                    if (A.length !== B.length || A[0].length !== B[0].length) throw new Error("Addition and subtraction require matrices of equal dimensions.");
                    result = A.map((row, i) => row.map((v, j) => op === "add" ? v + B[i][j] : v - B[i][j]));
                } else {
                    if (A[0].length !== B.length) throw new Error("For multiplication, columns in A must equal rows in B.");
                    result = A.map(row => B[0].map((_, col) => row.reduce((sum, value, k) => sum + value * B[k][col], 0)));
                }
            }
            const output = Array.isArray(result) ? result.map(row => "[ " + row.map(fmt).join("   ") + " ]").join("\n") : result;
            show("matrix-result", output);
        } catch (error) {
            show("matrix-result", error.message || "Unable to calculate this matrix.", true);
        }
    }

    function readComplex(id) {
        const node = $(id);
        if (node.value.trim() === "") throw new Error("Please complete all complex-number fields.");
        const value = Number(node.value);
        if (!Number.isFinite(value)) throw new Error("Complex-number fields must be finite numbers.");
        return value;
    }
    function formatComplex(re, im) {
        const real = fmt(re), imaginary = fmt(Math.abs(im));
        if (Math.abs(im) < 1e-12) return real;
        if (Math.abs(re) < 1e-12) return (im < 0 ? "-" : "") + imaginary + "i";
        return real + (im < 0 ? " − " : " + ") + imaginary + "i";
    }
    function calculateComplex() {
        try {
            const ar = readComplex("complex-ar"), ai = readComplex("complex-ai");
            const br = readComplex("complex-br"), bi = readComplex("complex-bi");
            const op = $("complex-operation").value;
            let re, im, label = "";
            if (op === "add") { re = ar + br; im = ai + bi; }
            if (op === "subtract") { re = ar - br; im = ai - bi; }
            if (op === "multiply") { re = ar * br - ai * bi; im = ar * bi + ai * br; }
            if (op === "divide") {
                const denominator = br * br + bi * bi;
                if (denominator === 0) throw new Error("Cannot divide by zero complex number.");
                re = (ar * br + ai * bi) / denominator;
                im = (ai * br - ar * bi) / denominator;
            }
            if (op === "conjugate") { re = ar; im = -ai; label = "Conjugate of A"; }
            if (op === "modulus") { re = Math.hypot(ar, ai); im = 0; label = "Modulus |A|"; }
            show("complex-result", (label ? label + " = " : "Result = ") + formatComplex(re, im) +
                (op === "modulus" ? "" : "   (real: " + fmt(re) + ", imaginary: " + fmt(im) + ")"));
        } catch (error) {
            show("complex-result", error.message || "Unable to calculate.", true);
        }
    }

    const C = (re, im = 0) => ({ re, im });
    const add = (x, y) => C(x.re + y.re, x.im + y.im);
    const sub = (x, y) => C(x.re - y.re, x.im - y.im);
    const mul = (x, y) => C(x.re * y.re - x.im * y.im, x.re * y.im + x.im * y.re);
    const div = (x, y) => {
        const d = y.re * y.re + y.im * y.im;
        if (d < 1e-28) throw new Error("Numerical root calculation encountered a zero divisor.");
        return C((x.re * y.re + x.im * y.im) / d, (x.im * y.re - x.re * y.im) / d);
    };
    const magnitude = z => Math.hypot(z.re, z.im);
    const complexSqrt = z => {
        const r = magnitude(z);
        return C(Math.sqrt(Math.max(0, (r + z.re) / 2)), Math.sign(z.im || 1) * Math.sqrt(Math.max(0, (r - z.re) / 2)));
    };
    const complexCbrt = z => {
        const r = magnitude(z);
        if (r < 1e-28) return C(0);
        const angle = Math.atan2(z.im, z.re) / 3;
        const root = Math.cbrt(r);
        return C(root * Math.cos(angle), root * Math.sin(angle));
    };
    function polynomialRoots(coefficients) {
        const degree = coefficients.length - 1;
        if (degree === 1) return [C(-coefficients[1] / coefficients[0])];
        if (degree === 2) {
            const [a, b, c] = coefficients;
            const d = b * b - 4 * a * c;
            if (d >= 0) return [C((-b + Math.sqrt(d)) / (2 * a)), C((-b - Math.sqrt(d)) / (2 * a))];
            return [C(-b / (2 * a), Math.sqrt(-d) / (2 * a)), C(-b / (2 * a), -Math.sqrt(-d) / (2 * a))];
        }

        // Cardano's closed-form cubic solution, including repeated and complex roots.
        const [, A, B, constant] = coefficients.map(value => value / coefficients[0]);
        const p = B - A * A / 3;
        const q = 2 * A * A * A / 27 - A * B / 3 + constant;
        const delta = C(q * q / 4 + p * p * p / 27);
        const sqrtDelta = complexSqrt(delta);
        const minusHalfQ = C(-q / 2);
        let u = complexCbrt(add(minusHalfQ, sqrtDelta));
        if (magnitude(u) < 1e-14) u = complexCbrt(sub(minusHalfQ, sqrtDelta));
        if (magnitude(u) < 1e-14) {
            const root = C(-A / 3);
            return [root, root, root];
        }
        const v = div(C(-p / 3), u);
        const omega = C(-0.5, Math.sqrt(3) / 2);
        const omegaSquared = C(-0.5, -Math.sqrt(3) / 2);
        const shift = C(-A / 3);
        return [
            add(add(u, v), shift),
            add(add(mul(omega, u), mul(omegaSquared, v)), shift),
            add(add(mul(omegaSquared, u), mul(omega, v)), shift)
        ];
    }
    function solvePolynomial() {
        try {
            const ids = ["poly-a", "poly-b", "poly-c", "poly-d"];
            if (ids.some(id => $(id).value.trim() === "")) throw new Error("Enter all four polynomial coefficients.");
            const values = ids.map(id => Number($(id).value));
            if (values.some(value => !Number.isFinite(value))) throw new Error("Coefficients must be finite numbers.");
            let first = values.findIndex(value => value !== 0);
            if (first === -1) {
                show("polynomial-result", "Infinite solutions: this is the zero polynomial.");
                return;
            }
            const coefficients = values.slice(first);
            if (coefficients.length === 1) {
                show("polynomial-result", "No roots: a non-zero constant polynomial cannot equal zero.", true);
                return;
            }
            const roots = polynomialRoots(coefficients);
            const degree = coefficients.length - 1;
            const lines = roots.map((root, i) => {
                const re = Math.abs(root.re) < 1e-9 ? 0 : root.re;
                const im = Math.abs(root.im) < 1e-9 ? 0 : root.im;
                return "x" + (i + 1) + " = " + formatComplex(re, im);
            });
            show("polynomial-result", "Degree " + degree + " polynomial · " + lines.join(" · "));
        } catch (error) {
            show("polynomial-result", error.message || "Unable to solve this polynomial.", true);
        }
    }

    $("matrix-calculate").addEventListener("click", calculateMatrix);
    $("complex-calculate").addEventListener("click", calculateComplex);
    $("polynomial-solve").addEventListener("click", solvePolynomial);
    console.log("LexYacc Engineering Lab initialized.");
})();
