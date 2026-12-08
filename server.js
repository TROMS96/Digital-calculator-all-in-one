
const http = require("http");
const { spawn } = require("child_process");

const PORT = process.env.PORT || 10000;

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200);
        return res.end(JSON.stringify({
            status: "ok",
            engine: "Lex & Yacc C Calculator"
        }));
    }

    if (req.method !== "POST" || req.url !== "/calculate") {
        res.writeHead(404);
        return res.end(JSON.stringify({ error: "Route not found" }));
    }

    let body = "";

    req.on("data", chunk => {
        body += chunk;

        if (body.length > 10000) {
            req.destroy();
        }
    });

    req.on("end", () => {
        try {
            const { expression } = JSON.parse(body);

            if (typeof expression !== "string" ||
                !expression.trim() ||
                expression.length > 200) {
                res.writeHead(400);
                return res.end(JSON.stringify({
                    error: "Enter a valid expression (maximum 200 characters)."
                }));
            }

            const calculator = spawn("/app/calculator");
            let stdout = "";
            let stderr = "";
            let finished = false;

            const timeout = setTimeout(() => {
                calculator.kill();
            }, 3000);

            calculator.stdout.on("data", data => stdout += data);
            calculator.stderr.on("data", data => stderr += data);

            calculator.on("error", () => {
                if (finished) return;
                finished = true;
                clearTimeout(timeout);
                res.writeHead(500);
                res.end(JSON.stringify({
                    error: "Calculator engine could not start."
                }));
            });

            calculator.on("close", () => {
                if (finished) return;
                finished = true;
                clearTimeout(timeout);

                const output = stdout
                    .split("\n")
                    .filter(line =>
                        line.startsWith("Result:") ||
                        line.startsWith("Error:")
                    )
                    .join("\n");

                res.writeHead(200);
                res.end(JSON.stringify({
                    output: output || stderr.trim() || "Invalid expression."
                }));
            });

            calculator.stdin.end(expression + "\n");

        } catch {
            res.writeHead(400);
            res.end(JSON.stringify({ error: "Invalid JSON request." }));
        }
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Calculator API running on port ${PORT}`);
});
