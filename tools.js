(() => {
    "use strict";

    const $ = (id) => document.getElementById(id);
    const number = (id) => Number($(id).value);
    const validPositive = (value) => Number.isFinite(value) && value > 0;
    const format = (value, max = 6) => new Intl.NumberFormat("en-US", {
        maximumFractionDigits: max
    }).format(value);

    // Factors convert each unit into the category's base unit.
    const units = {
        length: { "Millimeter (mm)": 0.001, "Centimeter (cm)": 0.01, "Meter (m)": 1, "Kilometer (km)": 1000, "Inch (in)": 0.0254, "Foot (ft)": 0.3048, "Yard (yd)": 0.9144, "Mile (mi)": 1609.344 },
        weight: { "Milligram (mg)": 0.000001, "Gram (g)": 0.001, "Kilogram (kg)": 1, "Metric ton (t)": 1000, "Ounce (oz)": 0.028349523125, "Pound (lb)": 0.45359237 },
        area: { "Square meter (m²)": 1, "Square kilometer (km²)": 1000000, "Square foot (ft²)": 0.09290304, "Square yard (yd²)": 0.83612736, "Acre": 4046.8564224, "Hectare (ha)": 10000 },
        volume: { "Milliliter (mL)": 0.001, "Liter (L)": 1, "Cubic meter (m³)": 1000, "US gallon (gal)": 3.785411784, "US cup": 0.2365882365, "US fluid ounce (fl oz)": 0.0295735295625 },
        speed: { "Meters/second (m/s)": 1, "Kilometers/hour (km/h)": 1 / 3.6, "Miles/hour (mph)": 0.44704, "Feet/second (ft/s)": 0.3048, "Knot (kn)": 0.5144444444 },
        time: { "Second (s)": 1, "Minute (min)": 60, "Hour (h)": 3600, "Day (d)": 86400, "Week": 604800 },
        data: { "Byte (B)": 1, "Kilobyte (KB)": 1000, "Megabyte (MB)": 1000000, "Gigabyte (GB)": 1000000000, "Terabyte (TB)": 1000000000000, "Kibibyte (KiB)": 1024, "Mebibyte (MiB)": 1048576, "Gibibyte (GiB)": 1073741824 }
    };

    function setMessage(id, message, error = false) {
        const el = $(id);
        el.textContent = message;
        el.classList.toggle("is-error", error);
    }

    function populateUnits() {
        const category = $("convert-category").value;
        const names = category === "temperature"
            ? ["Celsius (°C)", "Fahrenheit (°F)", "Kelvin (K)"]
            : Object.keys(units[category]);
        ["convert-from", "convert-to"].forEach((id) => {
            const select = $(id);
            const previous = select.value;
            select.replaceChildren(...names.map((name) => {
                const option = document.createElement("option");
                option.value = name;
                option.textContent = name;
                return option;
            }));
            if (names.includes(previous)) select.value = previous;
        });
        if ($("convert-from").selectedIndex === $("convert-to").selectedIndex) {
            $("convert-to").selectedIndex = Math.min(1, names.length - 1);
        }
        convertUnits();
    }

    function temperatureToKelvin(value, unit) {
        if (unit.startsWith("Celsius")) return value + 273.15;
        if (unit.startsWith("Fahrenheit")) return (value - 32) * 5 / 9 + 273.15;
        return value;
    }

    function kelvinToTemperature(value, unit) {
        if (unit.startsWith("Celsius")) return value - 273.15;
        if (unit.startsWith("Fahrenheit")) return (value - 273.15) * 9 / 5 + 32;
        return value;
    }

    function convertUnits() {
        const raw = $("convert-value").value.trim();
        if (raw === "") {
            setMessage("convert-result", "Your converted value will appear here.");
            return;
        }
        const value = Number(raw);
        if (!Number.isFinite(value)) return setMessage("convert-result", "Enter a valid number.", true);
        const category = $("convert-category").value;
        const from = $("convert-from").value;
        const to = $("convert-to").value;
        let result;
        if (category === "temperature") {
            const kelvin = temperatureToKelvin(value, from);
            if (kelvin < 0) return setMessage("convert-result", "Temperature cannot be below absolute zero.", true);
            result = kelvinToTemperature(kelvin, to);
        } else {
            result = value * units[category][from] / units[category][to];
        }
        setMessage("convert-result", `${format(value)} ${from} = ${format(result, 8)} ${to}`);
    }

    function calculateBMI() {
        const weight = number("bmi-weight");
        const height = number("bmi-height");
        if (!validPositive(weight) || !validPositive(height) || height < 50 || height > 270 || weight > 500) {
            return setMessage("bmi-result", "Enter a valid weight (1–500 kg) and height (50–270 cm).", true);
        }
        const bmi = weight / ((height / 100) ** 2);
        let category;
        if (bmi < 18.5) category = "Underweight";
        else if (bmi < 25) category = "Normal weight";
        else if (bmi < 30) category = "Overweight";
        else category = "Obesity range";
        setMessage("bmi-result", `BMI: ${bmi.toFixed(1)} — ${category}`);
    }

    function parseDate(value) {
        if (!value) return null;
        const parts = value.split("-").map(Number);
        if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) return null;
        const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
        return date.getUTCFullYear() === parts[0] && date.getUTCMonth() === parts[1] - 1 && date.getUTCDate() === parts[2] ? date : null;
    }

    function calculateAge() {
        const birth = parseDate($("age-birth").value);
        const target = parseDate($("age-target").value);
        if (!birth || !target) return setMessage("age-result", "Please select both valid dates.", true);
        if (birth > target) return setMessage("age-result", "Date of birth cannot be after the calculation date.", true);

        let years = target.getUTCFullYear() - birth.getUTCFullYear();
        let months = target.getUTCMonth() - birth.getUTCMonth();
        let days = target.getUTCDate() - birth.getUTCDate();
        if (days < 0) {
            months -= 1;
            const daysInPreviousMonth = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0)).getUTCDate();
            days += daysInPreviousMonth;
        }
        if (months < 0) {
            years -= 1;
            months += 12;
        }
        const totalDays = Math.floor((target - birth) / 86400000);
        setMessage("age-result", `Age: ${years} years, ${months} months, ${days} days · Total: ${format(totalDays, 0)} days`);
    }

    function calculateDiscount() {
        const price = number("finance-price");
        const discount = number("finance-discount");
        if ($("finance-price").value.trim() === "" || $("finance-discount").value.trim() === "" || !Number.isFinite(price) || price < 0 || !Number.isFinite(discount) || discount < 0 || discount > 100) {
            return setMessage("finance-result", "Enter a price ≥ 0 and discount between 0% and 100%.", true);
        }
        const savings = price * discount / 100;
        const finalPrice = price - savings;
        const money = (amount) => "৳" + format(amount, 2);
        setMessage("finance-result", `You save ${money(savings)} · Final price: ${money(finalPrice)}`);
    }

    function calculateBMR() {
        const weight = Number($("bmr-weight").value);
        const height = Number($("bmr-height").value);
        const age = Number($("bmr-age").value);
        const activity = Number($("bmr-activity").value);
        if (!validPositive(weight) || !validPositive(height) || !Number.isInteger(age) || age < 18 || age > 100 || height < 50 || height > 270 || weight > 500) {
            return setMessage("bmr-result", "For this adult estimate, enter valid weight, height and age (18–100).", true);
        }
        // Mifflin–St Jeor resting energy estimate.
        const base = 10 * weight + 6.25 * height - 5 * age;
        const bmr = base + ($("bmr-sex").value === "male" ? 5 : -161);
        const maintenance = bmr * activity;
        setMessage("bmr-result", `BMR: ${format(bmr, 0)} kcal/day · Estimated maintenance: ${format(maintenance, 0)} kcal/day`);
    }

    function calculateEMI() {
        const principal = Number($("emi-principal").value);
        const annualRate = Number($("emi-rate").value);
        const years = Number($("emi-years").value);
        if ($("emi-principal").value.trim() === "" || $("emi-rate").value.trim() === "" || $("emi-years").value.trim() === "" || !validPositive(principal) || !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100 || !validPositive(years) || years > 100) {
            return setMessage("emi-result", "Enter a positive loan amount, rate from 0–100% and term up to 100 years.", true);
        }
        const months = Math.round(years * 12);
        const monthlyRate = annualRate / 1200;
        const emi = monthlyRate === 0
            ? principal / months
            : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
        const total = emi * months;
        const interest = total - principal;
        const money = (amount) => "৳" + format(amount, 2);
        setMessage("emi-result", `Monthly EMI: ${money(emi)} · Total interest: ${money(interest)} · Total repayment: ${money(total)}`);
    }

    $("bmi-calculate").addEventListener("click", calculateBMI);
    $("bmr-calculate").addEventListener("click", calculateBMR);
    $("emi-calculate").addEventListener("click", calculateEMI);
    $("convert-category").addEventListener("change", populateUnits);
    ["convert-from", "convert-to", "convert-value"].forEach((id) => $(id).addEventListener("input", convertUnits));
    $("age-calculate").addEventListener("click", calculateAge);
    $("finance-calculate").addEventListener("click", calculateDiscount);

    const today = new Date();
    const todayString = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
    $("age-target").value = todayString;
    $("age-target").max = todayString;
    $("age-birth").max = todayString;
    populateUnits();

    console.log("LexYacc Smart Tools initialized.");
})();