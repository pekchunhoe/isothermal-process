let previousVolume = 5;
let isDragging = false;

const cylinder = document.getElementById("cylinder");

const canvas = document.getElementById("pvGraph");
const ctx = canvas.getContext("2d");

const slider = document.getElementById("volumeSlider");

const piston = document.getElementById("piston");
const gas = document.getElementById("gas");

const pressureText = document.getElementById("pressure");
const temperatureText = document.getElementById("temperature");
const volumeText = document.getElementById("volumeValue");

const heatArrow = document.getElementById("heatArrow");
const workArrow = document.getElementById("workArrow");

/* =========================
   CONSTANTS
========================= */

const K300 = 21;
const K500 = 35;

const Tconstant = 500;

/* =========================
   UTILITY
========================= */

function map(value, a, b, c, d) {
    return c + (value - a) * (d - c) / (b - a);
}

/* =========================
   DRAG CONTROL (FIXED)
========================= */

function setVolumeFromPointer(clientY) {

    const rect = cylinder.getBoundingClientRect();

    let y = clientY - rect.top;

    const height = rect.height;

    let V = map(y, height, 0, 2, 10);

    V = Math.max(2, Math.min(10, V));

    slider.value = V;

    updateSimulation();
}

cylinder.addEventListener("mousedown", (e) => {
    isDragging = true;
    setVolumeFromPointer(e.clientY);
});

window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    setVolumeFromPointer(e.clientY);
});

window.addEventListener("mouseup", () => isDragging = false);

cylinder.addEventListener("touchstart", (e) => {
    isDragging = true;
    setVolumeFromPointer(e.touches[0].clientY);
}, { passive: false });

window.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    setVolumeFromPointer(e.touches[0].clientY);
    e.preventDefault();
}, { passive: false });

window.addEventListener("touchend", () => isDragging = false);

/* =========================
   RESPONSIVE CANVAS
========================= */

const graphContainer = document.querySelector(".graphContainer");

function resizeCanvas() {
    const w = graphContainer.clientWidth;
    canvas.width = w;
    canvas.height = w * 0.7;
    drawGraph(parseFloat(slider.value));
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", resizeCanvas);

/* =========================
   GRAPH
========================= */

function drawGraph(volume) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const left = canvas.width * 0.1;
    const right = canvas.width * 0.95;
    const top = canvas.height * 0.1;
    const bottom = canvas.height * 0.85;

    const width = right - left;

    /* axes */
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();

    /* labels */
    ctx.fillStyle = "black";
    ctx.font = "16px Arial";
    ctx.fillText("Pressure", 10, 20);
    ctx.fillText("Volume", canvas.width - 70, canvas.height - 10);

    /* 300K */
    ctx.beginPath();
    ctx.setLineDash([6, 6]);

    for (let V = 2; V <= 10; V += 0.05) {
        const P = K300 / V;
        const x = map(V, 2, 10, left, right);
        const y = map(P, 1, 18, bottom, top);

        if (V === 2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = "blue";
    ctx.stroke();
    ctx.setLineDash([]);

    /* 500K */
    ctx.beginPath();

    for (let V = 2; V <= 10; V += 0.05) {
        const P = K500 / V;
        const x = map(V, 2, 10, left, right);
        const y = map(P, 1, 18, bottom, top);

        if (V === 2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = "red";
    ctx.stroke();

    /* state point */
    const P = K500 / volume;

    const x = map(volume, 2, 10, left, right);
    const y = map(P, 1, 18, bottom, top);

    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "black";
    ctx.fill();

    /* labels on curves */
    drawLabel("300K", K300, "blue", 6);
    drawLabel("500K", K500, "red", 4);

    function drawLabel(text, K, color, Vpos) {

        const V = Vpos;
        const P = K / V;

        const x = map(V, 2, 10, left, right);
        const y = map(P, 1, 18, bottom, top);

        const dx = 0.1;
        const slope = -K / (V * V);

        const x2 = map(V + dx, 2, 10, left, right);
        const y2 = map(P + slope * dx, 1, 18, bottom, top);

        const angle = Math.atan2(y2 - y, x2 - x);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);

        ctx.fillStyle = color;
        ctx.font = "16px Arial";
        ctx.fillText(text, 10, -5);

        ctx.restore();
    }
}

/* =========================
   SIMULATION CORE
========================= */

function updateSimulation() {

    const V = parseFloat(slider.value);

    const P = K500 / V;

    volumeText.textContent = V.toFixed(1);
    pressureText.textContent = P.toFixed(2);
    temperatureText.textContent = Tconstant;

    drawGraph(V);

    /* piston movement */
    const h = cylinder.clientHeight;
    const pistonH = piston.clientHeight;

    const minGas = 25;
    const maxY = h - pistonH - minGas;

    const y = map(V, 2, 10, maxY, 0);
    const safeY = Math.max(0, Math.min(maxY, y));

    piston.style.transform = `translateY(${safeY}px)`;

    gas.style.height = Math.max(minGas, h - safeY) + "px";

    /* work arrow follows piston */
    workArrow.style.top = (safeY - 40) + "px";

    /* arrow direction */
    if (V > previousVolume) {
        heatArrow.innerHTML = "➜ Q";
        workArrow.innerHTML = "W ↑";
    } else if (V < previousVolume) {
        heatArrow.innerHTML = "Q ⬅";
        workArrow.innerHTML = "W ↓";
    }

    previousVolume = V;
}

/* =========================
   START
========================= */

slider.addEventListener("input", updateSimulation);

resizeCanvas();
updateSimulation();