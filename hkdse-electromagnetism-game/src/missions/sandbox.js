(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, calcMagneticForce, clearCanvas, drawArrow, drawBFieldRegion, drawIntoOutSymbol, drawMagnetPole } =
    FluxLab.physics;

  FluxLab.createSandboxMode = function createSandboxMode() {
    let lab = "force";
    const forceState = {
      B: 0.8,
      I: 3.0,
      L: 0.5,
      theta: 90,
      reversed: false,
    };
    const motorState = {
      B: 0.6,
      I: 3.0,
      N: 25,
      commutator: true,
      reversed: false,
      angle: 0.2,
      omega: 0,
    };

    function update(dt) {
      if (lab !== "motor") return;
      const sign = motorState.reversed ? -1 : 1;
      const speedFactor = 1.9 * motorState.B * motorState.I * (motorState.N / 25);
      const cosT = Math.cos(motorState.angle);

      if (motorState.commutator) {
        const torque = sign * speedFactor * Math.abs(cosT) * 6;
        motorState.omega += (torque - 2.2 * motorState.omega) * dt;
      } else {
        const torque = sign * speedFactor * cosT * 6;
        motorState.omega += (torque - 1.5 * motorState.omega) * dt;
      }
      motorState.angle += motorState.omega * dt;
    }

    function render(ctx) {
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);
      if (lab === "force") {
        renderForceLab(ctx);
      } else {
        renderMotorLab(ctx);
      }
    }

    function renderForceLab(ctx) {
      const s = forceState;
      drawBFieldRegion(ctx, 180, 75, 480, 290, "in", 52);

      const cx = 420;
      const cy = 220;
      const halfLen = 90 + s.L * 95;

      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - halfLen, cy);
      ctx.lineTo(cx + halfLen, cy);
      ctx.stroke();

      if (!s.reversed) {
        drawArrow(ctx, cx - 70, cy, cx + 70, cy, COLORS.I, 3.5, `I = ${s.I.toFixed(1)} A`);
      } else {
        drawArrow(ctx, cx + 70, cy, cx - 70, cy, COLORS.I, 3.5, `I = ${s.I.toFixed(1)} A`);
      }

      const F = calcMagneticForce(s.B, s.I, s.L, s.theta);
      const fDir = s.reversed ? 1 : -1;
      if (F > 0.01) {
        drawArrow(ctx, cx, cy, cx, cy + fDir * (25 + F * 28), COLORS.F, 4, `F = ${F.toFixed(2)} N`);
      }

      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 15px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        `F = B·I·L·sin θ = ${s.B.toFixed(2)} × ${s.I.toFixed(1)} × ${s.L.toFixed(2)} × sin(${s.theta}°) = ${F.toFixed(3)} N`,
        420,
        415
      );
    }

    function renderMotorLab(ctx) {
      const s = motorState;
      drawMagnetPole(ctx, 110, 145, 75, 170, "N");
      drawMagnetPole(ctx, 655, 145, 75, 170, "S");

      for (let y = 165; y <= 295; y += 43) {
        drawArrow(ctx, 200, y, 640, y, "rgba(56, 189, 248, 0.35)", 2);
      }

      const cx = 420;
      const cy = 230;
      const R = 125;
      const abX = cx - R * Math.cos(s.angle);
      const abY = cy + R * Math.sin(s.angle);
      const cdX = cx + R * Math.cos(s.angle);
      const cdY = cy - R * Math.sin(s.angle);

      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(abX, abY);
      ctx.lineTo(cdX, cdY);
      ctx.stroke();

      const flip = s.commutator && Math.cos(s.angle) < 0;
      const baseIn = s.reversed ? !flip : flip;
      const abDir = baseIn ? "out" : "in";
      const cdDir = baseIn ? "in" : "out";

      drawIntoOutSymbol(ctx, abX, abY, abDir, COLORS.I, 16);
      drawIntoOutSymbol(ctx, cdX, cdY, cdDir, COLORS.I, 16);

      const abForceDown = abDir === "in";
      const cdForceDown = cdDir === "in";
      const fScale = 30 + s.B * s.I * 12;
      drawArrow(ctx, abX, abY, abX, abY + (abForceDown ? fScale : -fScale), COLORS.F, 3.5, "F");
      drawArrow(ctx, cdX, cdY, cdX, cdY + (cdForceDown ? fScale : -fScale), COLORS.F, 3.5, "F");

      const rpm = Math.abs((s.omega * 60) / (Math.PI * 2));
      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 14px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        `Speed: ${rpm.toFixed(0)} RPM  |  Commutator: ${s.commutator ? "ON" : "OFF"}  |  Polarity: ${s.reversed ? "Reversed" : "Normal"}`,
        420,
        415
      );
    }

    function buildControls(container, engine) {
      container.innerHTML = "";
      const tabRow = document.createElement("div");
      tabRow.className = "control-row";
      tabRow.innerHTML = `
        <button class="btn ${lab === "force" ? "selected" : ""}" id="tab-force">F = B I L sin θ Lab</button>
        <button class="btn ${lab === "motor" ? "selected" : ""}" id="tab-motor">DC Motor Lab</button>
      `;
      tabRow.querySelector("#tab-force").onclick = () => {
        lab = "force";
        buildControls(container, engine);
        engine.redraw();
      };
      tabRow.querySelector("#tab-motor").onclick = () => {
        lab = "motor";
        buildControls(container, engine);
        engine.redraw();
      };
      container.appendChild(tabRow);

      const row = document.createElement("div");
      row.className = "control-row";

      if (lab === "force") {
        const s = forceState;
        row.innerHTML = `
          <div class="control-group"><label><span>Field B</span><strong id="sb-b">${s.B.toFixed(2)} T</strong></label>
            <input type="range" id="r-b" min="0.1" max="1.5" step="0.1" value="${s.B}"></div>
          <div class="control-group"><label><span>Current I</span><strong id="sb-i">${s.I.toFixed(1)} A</strong></label>
            <input type="range" id="r-i" min="0.5" max="8.0" step="0.5" value="${s.I}"></div>
          <div class="control-group"><label><span>Length L</span><strong id="sb-l">${s.L.toFixed(2)} m</strong></label>
            <input type="range" id="r-l" min="0.2" max="1.0" step="0.1" value="${s.L}"></div>
          <div class="control-group"><label><span>Angle θ</span><strong id="sb-t">${s.theta}°</strong></label>
            <input type="range" id="r-t" min="0" max="180" step="15" value="${s.theta}"></div>
          <button class="btn" id="btn-rev">Reverse Current</button>
        `;
        row.querySelector("#r-b").oninput = (e) => {
          s.B = +e.target.value;
          row.querySelector("#sb-b").textContent = `${s.B.toFixed(2)} T`;
        };
        row.querySelector("#r-i").oninput = (e) => {
          s.I = +e.target.value;
          row.querySelector("#sb-i").textContent = `${s.I.toFixed(1)} A`;
        };
        row.querySelector("#r-l").oninput = (e) => {
          s.L = +e.target.value;
          row.querySelector("#sb-l").textContent = `${s.L.toFixed(2)} m`;
        };
        row.querySelector("#r-t").oninput = (e) => {
          s.theta = +e.target.value;
          row.querySelector("#sb-t").textContent = `${s.theta}°`;
        };
        row.querySelector("#btn-rev").onclick = () => {
          s.reversed = !s.reversed;
        };
      } else {
        const s = motorState;
        row.innerHTML = `
          <div class="control-group"><label><span>Field B</span><strong id="mb-b">${s.B.toFixed(2)} T</strong></label>
            <input type="range" id="mr-b" min="0.2" max="1.2" step="0.1" value="${s.B}"></div>
          <div class="control-group"><label><span>Current I</span><strong id="mb-i">${s.I.toFixed(1)} A</strong></label>
            <input type="range" id="mr-i" min="0.5" max="6.0" step="0.5" value="${s.I}"></div>
          <div class="control-group"><label><span>Turns N</span><strong id="mb-n">${s.N}</strong></label>
            <input type="range" id="mr-n" min="10" max="50" step="5" value="${s.N}"></div>
          <button class="btn ${s.commutator ? "btn-success" : ""}" id="btn-comm">${s.commutator ? "Commutator: ON" : "Commutator: OFF"}</button>
          <button class="btn" id="btn-mrev">Reverse Battery</button>
        `;
        row.querySelector("#mr-b").oninput = (e) => {
          s.B = +e.target.value;
          row.querySelector("#mb-b").textContent = `${s.B.toFixed(2)} T`;
        };
        row.querySelector("#mr-i").oninput = (e) => {
          s.I = +e.target.value;
          row.querySelector("#mb-i").textContent = `${s.I.toFixed(1)} A`;
        };
        row.querySelector("#mr-n").oninput = (e) => {
          s.N = +e.target.value;
          row.querySelector("#mb-n").textContent = `${s.N}`;
        };
        row.querySelector("#btn-comm").onclick = () => {
          s.commutator = !s.commutator;
          buildControls(container, engine);
        };
        row.querySelector("#btn-mrev").onclick = () => {
          s.reversed = !s.reversed;
        };
      }
      container.appendChild(row);
    }

    return {
      id: "sandbox",
      update,
      render,
      buildControls,
      hasNext: () => false,
      nextStage: () => {},
      getStageMeta: () => ({
        badge: "Free Sandbox Lab",
        title: "Interactive HKDSE Electromagnetism Sandbox",
        prompt:
          "Experiment freely with magnetic force (F = B I L sin θ) and the DC motor (split-ring commutator, polarity, field strength, and turns).",
        stars: 0,
        maxStars: 0,
      }),
      resetStageIndex: () => {},
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
