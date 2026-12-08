(() => {
    "use strict";

    const $ = (id) => document.getElementById(id);
    const show = (id, message, error = false) => {
        const node = $(id);
        node.textContent = message;
        node.classList.toggle("is-error", error);
    };
    const fmt = (n) => new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 10
    }).format(n);

    function calculateStatistics() {
        const raw = $("stats-values").value.trim();
        if (!raw) return show("stats-result", "Enter a data set first.", true);

        const tokens = raw.split(/[\s,;]+/).filter(Boolean);
        if (tokens.length > 5000) return show("stats-result", "Please enter no more than 5,000 values.", true);
        const values = tokens.map(Number);
        if (values.some((v) => !Number.isFinite(v))) {
            return show("stats-result", "Invalid data: use numbers separated by commas, spaces or new lines.", true);
        }

        const sorted = [...values].sort((a, b) => a - b);
        const count = sorted.length;
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = sum / count;
        const mid = Math.floor(count / 2);
        const median = count % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
        const frequencies = new Map();
        values.forEach((v) => frequencies.set(v, (frequencies.get(v) || 0) + 1));
        const highestFrequency = Math.max(...frequencies.values());
        const modes = highestFrequency > 1
            ? [...frequencies].filter(([, f]) => f === highestFrequency).map(([v]) => v).sort((a, b) => a - b)
            : [];
        const squared = values.reduce((total, v) => total + (v - mean) ** 2, 0);
        const populationVariance = squared / count;
        const sampleVariance = count > 1 ? squared / (count - 1) : null;
        const modeText = modes.length ? modes.map(fmt).join(", ") : "No repeated mode";
        show("stats-result",
            `Count: ${count} · Sum: ${fmt(sum)} · Mean: ${fmt(mean)} · Median: ${fmt(median)} · Mode: ${modeText} · Min: ${fmt(sorted[0])} · Max: ${fmt(sorted[count - 1])} · Range: ${fmt(sorted[count - 1] - sorted[0])} · Population variance: ${fmt(populationVariance)} · Population SD: ${fmt(Math.sqrt(populationVariance))}${sampleVariance === null ? "" : ` · Sample variance: ${fmt(sampleVariance)} · Sample SD: ${fmt(Math.sqrt(sampleVariance))}`}`
        );
    }

    function solveEquation() {
        const fields = ["equation-a", "equation-b", "equation-c"];
        if (fields.some((id) => $(id).value.trim() === "")) {
            return show("equation-result", "Enter all three coefficients.", true);
        }
        const [a, b, c] = fields.map((id) => Number($(id).value));
        if ([a, b, c].some((v) => !Number.isFinite(v))) {
            return show("equation-result", "Coefficients must be finite numbers.", true);
        }

        if (a === 0) {
            if (b === 0) {
                return show("equation-result", c === 0
                    ? "Infinite solutions: every real number satisfies the equation."
                    : "No solution: the equation is inconsistent.", c !== 0);
            }
            return show("equation-result", `Linear equation · x = ${fmt(-c / b)}`);
        }

        const discriminant = b * b - 4 * a * c;
        if (discriminant > 0) {
            const root = Math.sqrt(discriminant);
            const x1 = (-b + root) / (2 * a);
            const x2 = (-b - root) / (2 * a);
            return show("equation-result", `Two distinct real roots · x₁ = ${fmt(x1)} · x₂ = ${fmt(x2)} · Discriminant = ${fmt(discriminant)}`);
        }
        if (discriminant === 0) {
            return show("equation-result", `One repeated real root · x = ${fmt(-b / (2 * a))} · Discriminant = 0`);
        }
        const real = -b / (2 * a);
        const imaginary = Math.sqrt(-discriminant) / Math.abs(2 * a);
        return show("equation-result", `Two complex roots · x₁ = ${fmt(real)} + ${fmt(imaginary)}i · x₂ = ${fmt(real)} − ${fmt(imaginary)}i · Discriminant = ${fmt(discriminant)}`);
    }

    function convertBase() {
        const raw = $("base-value").value.trim().replace(/\s+/g, "");
        const from = Number($("base-from").value);
        const to = Number($("base-to").value);
        if (!raw) return show("base-result", "Enter an integer to convert.", true);

        const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
        const allowed = digits.slice(0, from);
        const unsigned = raw.replace(/^[+-]/, "").toLowerCase();
        if (!unsigned || [...unsigned].some((ch) => !allowed.includes(ch))) {
            return show("base-result", `Invalid base-${from} integer. Allowed digits: ${allowed.toUpperCase()}`, true);
        }

        try {
            const sign = raw.startsWith("-") ? -1n : 1n;
            let value = 0n;
            for (const ch of unsigned) value = value * BigInt(from) + BigInt(digits.indexOf(ch));
            value *= sign;
            const converted = value.toString(to).toUpperCase();
            show("base-result", `Base-${from} value: ${raw} · Base-${to} result: ${converted}`);
        } catch {
            show("base-result", "Could not convert this value. Check the input.", true);
        }
    }

    $("stats-calculate").addEventListener("click", calculateStatistics);
    $("equation-solve").addEventListener("click", solveEquation);
    $("base-convert").addEventListener("click", convertBase);

    document.querySelector(".constant-list").addEventListener("click", (event) => {
        const button = event.target.closest("[data-constant]");
        if (!button) return;
        const input = $("expression");
        const value = button.dataset.constant;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0, start) + value + input.value.slice(end);
        input.focus();
        const caret = start + value.length;
        input.setSelectionRange(caret, caret);
    });

    console.log("LexYacc Advanced Tools initialized.");
})();
