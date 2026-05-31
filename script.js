let isDragging = false;
const cylinder = document.getElementById("cylinder");

const canvas = document.getElementById("pvGraph");
const ctx = canvas.getContext("2d");

const graphContainer =
    document.querySelector(".graphContainer");

const slider = document.getElementById("volumeSlider");

const piston = document.getElementById("piston");
const gas = document.getElementById("gas");

const pressureText = document.getElementById("pressure");
const temperatureText = document.getElementById("temperature");
const volumeText = document.getElementById("volumeValue");

function setVolumeFromPointer(clientY){

    const rect =
        cylinder.getBoundingClientRect();

    let y =
        clientY - rect.top;

    y = Math.max(
        50,
        Math.min(
            250,
            y
        )
    );

    const pistonY = y;

    let V = map(
        pistonY,
        250,
        50,
        2,
        10
    );

    V = Math.max(
        2,
        Math.min(
            10,
            V
        )
    );

    slider.value = V;

    updateSimulation();
}

cylinder.addEventListener("mousedown", (e) => {
    isDragging = true;
    setVolumeFromPointer(e.clientY);
});

window.addEventListener("mousemove", (e) => {
    if(!isDragging) return;
    setVolumeFromPointer(e.clientY);
});

window.addEventListener("mouseup", () => {
    isDragging = false;
});

cylinder.addEventListener("touchstart", (e) => {
    isDragging = true;
    setVolumeFromPointer(e.touches[0].clientY);
}, { passive: false });

window.addEventListener("touchmove", (e) => {
    if(!isDragging) return;
    setVolumeFromPointer(e.touches[0].clientY);
    e.preventDefault(); // stops page scrolling
}, { passive: false });

window.addEventListener("touchend", () => {
    isDragging = false;
});

/*
========================================
Initial State
========================================
*/

const V0 = 5;

/*
Reference isotherms

PV = constant

200 K line
500 K line
*/

const K200 = 14;
const K500 = 35;

const Tconstant = 500;

/*
Active process follows 500 K isotherm
*/

const Kisothermal = K500;

/*
========================================
Utilities
========================================
*/

function map(value, a, b, c, d) {
    return c + (value - a) * (d - c) / (b - a);
}

/*
========================================
Graph
========================================
*/

function resizeCanvas(){

    const width =
        graphContainer.clientWidth;

    canvas.width = width;

    canvas.height =
        width * 0.71;

    updateSimulation();
}

function drawGraph(volume) {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    const left =
        canvas.width * 0.10;

    const right =
        canvas.width * 0.95;

    const top =
        canvas.height * 0.10;

    const bottom =
        canvas.height * 0.86;

    const width =
        right - left;

    /*
    Axes
    */

    ctx.beginPath();

    ctx.moveTo(left, 50);
    ctx.lineTo(left, bottom);
    ctx.lineTo(left + width, bottom);

    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "black";
    ctx.font = "16px Arial";

    ctx.fillText(
        "Pressure",
        canvas.width * 0.02,
        canvas.height * 0.08
    );
    ctx.fillText(
        "Volume",
        canvas.width * 0.88,
        canvas.height * 0.94
    );

    /*
    ========================================
    200 K Isotherm (blue dashed)
    ========================================
    */

    ctx.beginPath();
    ctx.setLineDash([8, 6]);

    for (let V = 2; V <= 10; V += 0.05) {

        const P = K200 / V;

        const x = map(
            V,
            2,
            10,
            left,
            left + width
        );

        const y = map(
            P,
            1,
            18,
            bottom,
            top
        );

        if (V === 2)
            ctx.moveTo(x, y);
        else
            ctx.lineTo(x, y);
    }

    ctx.strokeStyle = "blue";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.setLineDash([]);

    /*
    ========================================
    500 K Isotherm (active process)
    ========================================
    */

    ctx.beginPath();

    for (let V = 2; V <= 10; V += 0.05) {

        const P = K500 / V;

        const x = map(
            V,
            2,
            10,
            left,
            left + width
        );

        const y = map(
            P,
            1,
            18,
            bottom,
            top
        );

        if (V === 2)
            ctx.moveTo(x, y);
        else
            ctx.lineTo(x, y);
    }

    ctx.strokeStyle = "red";
    ctx.lineWidth = 3;
    ctx.stroke();

    /*
    ========================================
    Moving State Point
    ========================================
    */

    const Pcurrent =
        Kisothermal / volume;

    const xDot = map(
        volume,
        2,
        10,
        left,
        left + width
    );

    const yDot = map(
        Pcurrent,
        1,
        18,
        bottom,
        top
    );

    ctx.beginPath();

    ctx.arc(
        xDot,
        yDot,
        8,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "black";
    ctx.fill();

    /*
    ========================================
    Rotated 500 K Label
    ========================================
    */

    {
        const Vlabel = 5.5;

        const P = K500 / Vlabel;

        const x = map(
            Vlabel,
            2,
            10,
            left,
            left + width
        );

        const y = map(
            P,
            1,
            18,
            bottom,
            top
        );

        const dPdV =
            -K500 /
            (Vlabel * Vlabel);

        const x2 = map(
            Vlabel + 0.1,
            2,
            10,
            left,
            left + width
        );

        const y2 = map(
            P + dPdV * 0.1,
            1,
            18,
            bottom,
            top
        );

        const angle =
            Math.atan2(
                y2 - y,
                x2 - x
            );

        ctx.save();

        ctx.translate(x, y);

        ctx.rotate(angle);

        ctx.fillStyle = "red";
        ctx.font = "18px Arial";

        ctx.fillText(
            "500 K",
            10,
            -5
        );

        ctx.restore();
    }

    /*
    ========================================
    Rotated 200 K Label
    ========================================
    */

    {
        const Vlabel = 7.5;

        const P = K200 / Vlabel;

        const x = map(
            Vlabel,
            2,
            10,
            left,
            left + width
        );

        const y = map(
            P,
            1,
            18,
            bottom,
            top
        );

        const dPdV =
            -K200 /
            (Vlabel * Vlabel);

        const x2 = map(
            Vlabel + 0.1,
            2,
            10,
            left,
            left + width
        );

        const y2 = map(
            P + dPdV * 0.1,
            1,
            18,
            bottom,
            top
        );

        const angle =
            Math.atan2(
                y2 - y,
                x2 - x
            );

        ctx.save();

        ctx.translate(x, y);

        ctx.rotate(angle);

        ctx.fillStyle = "blue";
        ctx.font = "18px Arial";

        ctx.fillText(
            "200 K",
            10,
            -5
        );

        ctx.restore();
    }
}

/*
========================================
Simulation Update
========================================
*/

function updateSimulation() {

    const V =
        parseFloat(
            slider.value
        );

    const P =
        Kisothermal / V;

    const T =
        Tconstant;

    volumeText.textContent =
        V.toFixed(1);

    pressureText.textContent =
        P.toFixed(2);

    temperatureText.textContent =
        T;

    drawGraph(V);

    /*
    Piston motion
    */

    const cylinderHeight =
        cylinder.getBoundingClientRect().height;

    const pistonHeight =
        piston.getBoundingClientRect().height;

/*
Minimum visible gas (prevents disappearing)
*/
    const minGasHeight = 25;

/*
Available movement space for piston
*/
    const maxPistonY = cylinderHeight - pistonHeight - minGasHeight;

/*
Map volume → piston position
(volume small = compressed = piston low)
*/
    const pistonY = map(
        V,
        2,
        10,
        maxPistonY,
        0
    );

/*
Clamp piston position
*/
    const safePistonY = Math.max(
        0,
        Math.min(maxPistonY, pistonY)
    );

/*
Apply smooth motion
*/
    piston.style.transform =
        `translateY(${safePistonY}px)`;

/*
Gas always keeps minimum visible height
*/
    const gasHeight =
        cylinderHeight -
        safePistonY -
        pistonHeight;

/*
Clamp gas height so it NEVER disappears
*/
    gas.style.height =
        Math.max(minGasHeight, gasHeight) + "px";

    /*
    Constant red gas
    */

    gas.style.background =
        "rgb(255,0,0)";
}

/*
========================================
Start
========================================
*/

slider.addEventListener(
    "input",
    updateSimulation
);

window.addEventListener(
    "resize",
    resizeCanvas
);

window.addEventListener(
    "orientationchange",
    resizeCanvas
);

resizeCanvas();