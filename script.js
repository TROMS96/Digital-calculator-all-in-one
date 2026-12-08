const API_URL = "https://lexyacc-calculator.onrender.com";
const HISTORY_KEY = "lexyacc-calculator-history-v1";
const MEMORY_KEY = "lexyacc-calculator-memory-v1";

const expressionInput = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");
const historyList = document.getElementById("history-list");
const clearHistoryButton = document.getElementById("clear-history");
const exportHistoryButton = document.getElementById("export-history");
const degButton = document.getElementById("mode-deg");
const radButton = document.getElementById("mode-rad");

let calculationHistory = loadHistory();
let isCalculating = false;
let justCalculated = false;
let angleMode = "DEG";
let lastAnswer = null;
let memoryValue = loadMemory();

function loadHistory() {
    try {
        const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        return Array.isArray(saved) ? saved.slice(0, 50) : [];
    } catch {
        return [];
    }
}

function saveHistory() {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(calculationHistory));
    } catch (error) {
        console.warn("Could not persist calculator history:", error);
    }
}

function loadMemory() {
    try {
        const value = Number(localStorage.getItem(MEMORY_KEY));
        return Number.isFinite(value) ? value : 0;
    } catch {
        return 0;
    }
}

function saveMemory() {
    try {
        localStorage.setItem(MEMORY_KEY, String(memoryValue));
    } catch (error) {
        console.warn("Could not persist calculator memory:", error);
    }
}

function insertValue(value) {
    if (justCalculated) {
        if (/^[0-9.(a-z]/i.test(value)) expressionInput.value = "";
        justCalculated = false;
    }
    expressionInput.value += value;
}

function clearCalculator() {
    expressionInput.value = "";
    resultDisplay.textContent = "0.00";
    justCalculated = false;
}

function deleteLastCharacter() {
    expressionInput.value = expressionInput.value.slice(0, -1);
    justCalculated = false;
}

function setAngleMode(mode) {
    angleMode = mode;
    degButton.classList.toggle("active", mode === "DEG");
    radButton.classList.toggle("active", mode === "RAD");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function renderHistory() {
    if (!calculationHistory.length) {
        historyList.innerHTML = '<p class="empty-history">Your calculations will appear here.</p>';
        return;
    }
    historyList.innerHTML = calculationHistory.map(item => `
        <div class="history-item">
            <span>${escapeHTML(item.expression)}</span>
            <strong>${escapeHTML(item.result)}</strong>
            <small>${escapeHTML(item.timestamp || "")}</small>
        </div>
    `).join("");
}

function numericResult(value) {
    const match = String(value).match(/(?:Result:\s*)?([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/i);
    if (!match) return null;
    const number = Number(match[1]);
    return Number.isFinite(number) ? number : null;
}

function currentResultNumber() {
    return numericResult(resultDisplay.textContent);
}

function handleMemory(action) {
    if (action === "mc") {
        memoryValue = 0;
        saveMemory();
        resultDisplay.textContent = "Memory cleared";
        return;
    }
    if (action === "mr") {
        insertValue(String(memoryValue));
        return;
    }
    if (action === "ans") {
        if (lastAnswer === null) {
            resultDisplay.textContent = "No previous answer";
            return;
        }
        insertValue(String(lastAnswer));
        return;
    }

    const current = currentResultNumber();
    if (current === null) {
        resultDisplay.textContent = "Calculate a valid number first";
        return;
    }
    memoryValue = action === "m-plus" ? memoryValue + current : memoryValue - current;
    saveMemory();
    resultDisplay.textContent = `Memory: ${Number(memoryValue.toPrecision(12))}`;
}

function exportHistory() {
    if (!calculationHistory.length) {
        resultDisplay.textContent = "No history to export";
        return;
    }
    const quote = value => '"' + String(value ?? "").replace(/"/g, '""') + '"';
    const rows = [
        ["Expression", "Result", "Timestamp"],
        ...calculationHistory.map(item => [item.expression, item.result, item.timestamp])
    ];
    const csv = "\uFEFF" + rows.map(row => row.map(quote).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lexyacc-calculation-history.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

async function calculate() {
    const expression = expressionInput.value.trim();
    if (!expression) {
        resultDisplay.textContent = "Enter an expression";
        return;
    }
    if (isCalculating) return;

    isCalculating = true;
    resultDisplay.textContent = "Calculating...";
    try {
        const response = await fetch(`${API_URL}/calculate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expression: `${angleMode} ${expression}` })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Calculation request failed.");

        const output = data.output || "No result returned.";
        resultDisplay.textContent = output;
        if (output.startsWith("Result:")) {
            justCalculated = true;
            const result = output.replace("Result:", "").trim();
            const parsed = numericResult(result);
            if (parsed !== null) lastAnswer = parsed;
            calculationHistory.unshift({
                expression: `${expression} [${angleMode}]`,
                result,
                timestamp: new Date().toLocaleString()
            });
            calculationHistory = calculationHistory.slice(0, 50);
            saveHistory();
            renderHistory();
        } else {
            justCalculated = false;
        }
    } catch (error) {
        console.error("Calculator API Error:", error);
        resultDisplay.textContent = error.name === "TypeError"
            ? "API connection error"
            : error.message || "Calculation failed";
        justCalculated = false;
    } finally {
        isCalculating = false;
    }
}

keypad.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || isCalculating) return;
    // Tapping the on-screen keypad should not reopen the mobile OS keyboard.
    if (document.activeElement === expressionInput) expressionInput.blur();
    const value = button.dataset.value;
    const action = button.dataset.action;
    if (value !== undefined) insertValue(value);
    else if (action === "clear") clearCalculator();
    else if (action === "backspace") deleteLastCharacter();
    else if (action === "calculate") calculate();
});

document.querySelector(".memory-toolbar")?.addEventListener("click", event => {
    const button = event.target.closest("[data-memory]");
    if (button && !isCalculating) handleMemory(button.dataset.memory);
});

degButton.addEventListener("click", () => setAngleMode("DEG"));
radButton.addEventListener("click", () => setAngleMode("RAD"));

expressionInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        calculate();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (justCalculated && event.key.length === 1) {
        if (/[0-9.(a-z]/i.test(event.key)) expressionInput.value = "";
        justCalculated = false;
    }
});

clearHistoryButton.addEventListener("click", () => {
    calculationHistory = [];
    saveHistory();
    renderHistory();
});

exportHistoryButton.addEventListener("click", exportHistory);

setAngleMode("DEG");
renderHistory();
console.log("LexYacc Scientific Calculator initialized.");
