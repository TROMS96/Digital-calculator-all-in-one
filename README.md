# LexYacc Scientific Calculator

A browser-based scientific calculator built around a **C calculation engine using Flex (Lex) and Bison (Yacc)**, with a responsive dashboard and additional mathematics, engineering, unit-conversion and finance tools.

## Project highlights

- Lex tokenization and Yacc grammar for expression parsing.
- C-based calculation engine exposed through a Node.js HTTP API.
- Scientific operations, operator precedence, parentheses and angle modes.
- Persistent calculation history, answer memory and CSV export.
- 13 additional tools across Smart Tools, Advanced Tools and Engineering Lab.

## Scientific calculator

The Lex/Yacc engine supports:

- Addition, subtraction, multiplication, division and decimal values.
- Parentheses, operator precedence, unary minus and exponentiation.
- Factorial, square root, absolute value and constants `pi` and `e`.
- Trigonometric functions: `sin`, `cos`, `tan`.
- Inverse trigonometric functions, `log` and `ln`.
- DEG/RAD angle modes.
- Input validation, division-by-zero and mathematical-domain error handling.

The browser interface also provides **Ans**, memory controls (MC, MR, M+, M−), up to 50 saved history entries and CSV export.

## Additional tools

### Smart Tools
1. BMI calculator.
2. BMR and estimated daily energy calculator (Mifflin–St Jeor).
3. Unit converter: length, weight, temperature, area, volume, speed, time and digital storage.
4. Age/date calculator.
5. Discount calculator.
6. Loan EMI calculator.

### Advanced Tools
1. Statistics: count, sum, mean, median, mode, range, population/sample variance and standard deviation.
2. Linear and quadratic equation solver, including complex roots.
3. Integer base converter: binary, decimal, octal and hexadecimal.
4. Scientific constants reference with click-to-insert support.

### Engineering Lab
1. Matrix calculator: addition, subtraction, multiplication, determinant, inverse and transpose (up to 5×5).
2. Complex number calculator: addition, subtraction, multiplication, division, conjugate and modulus.
3. Polynomial solver for degree 1–3, including complex roots.

## Technology stack

- **Frontend:** HTML5, CSS3 and vanilla JavaScript.
- **Backend:** Node.js HTTP server.
- **Calculation engine:** C, Flex (Lex), Bison (Yacc), GCC and libm.
- **Hosting:** Vercel (frontend) and Render (backend).

## Repository structure

```text
.
├── backend/
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── tools.js
│   ├── advanced-tools.js
│   └── engineering-tools.js
├── src/
│   ├── calc.l
│   └── calc.y
├── tests/
├── Makefile
└── README.md
```

## Run the calculation engine locally

Requirements: GCC, Flex, Bison and Make.

```bash
make
./calculator
```

Clean generated build files:

```bash
make clean
```

## Run the web application locally

1. Build the C executable using the Makefile.
2. Start the backend in an environment where the compiled executable is available at `/app/calculator`, or adjust the executable path for your local environment.
3. Serve the `frontend/` directory with a static web server.
4. Configure `API_URL` in `frontend/script.js` to point to the backend origin.

The deployed frontend currently uses the hosted API endpoint configured in `frontend/script.js`.

## Validation performed

- Core scientific expressions previously tested against the deployed API, including precedence, unary minus, powers, factorial and DEG/RAD trigonometry.
- Browser checks by the project owner for the Statistics Calculator, Equation Solver, Number System Converter, Matrix Calculator, Complex Number Calculator and Polynomial Solver.
- JavaScript syntax and frontend element/script-reference checks.
- Additional polynomial edge-case checks for repeated roots, a triple zero root and complex roots.

## Important notes and limitations

- The BMI and BMR outputs are general estimates, not medical diagnoses or individualized medical advice. The BMR estimate is intended for adults.
- Cubic polynomial roots are calculated numerically/analytically with floating-point arithmetic; displayed values can contain small rounding differences.
- The integer base converter does not support fractional values.
- Matrix operations are limited to matrices up to 5×5.
- Scientific constants are inserted as numeric literals; very long values may be rounded by the C `double` calculation engine.
- A successful frontend deployment does not replace testing the live backend/API and the full application in the target browser.

## Deployment

- Frontend: [Vercel project](https://vercel.com/)
- Backend: [Render service](https://render.com/)

Update deployment environment settings in their respective dashboards. Never commit API secrets or credentials to this repository.
