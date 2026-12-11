(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, calcMagneticForce, clearCanvas, drawArrow, drawBFieldRegion } = FluxLab.physics;

  FluxLab.createMission3 = function createMission3() {
    const stages = [
      {
        id: "m3-s1",
        mode: "horizontal",
        title: "Mission 3.1: Rail Launcher (F = B I L)",
        prompt:
          "A copper rod (m = 0.40 kg, L = 0.50 m) rests at x = 0 on frictionless horizontal rails in B = 0.80 T (into page ×). Choose current direction and magnitude I so a 2.0 s current pulse launches the rod into the target zone (x = 5.6 m to 6.4 m).",
        B: 0.8,
        L: 0.5,
        m: 0.4,
        theta: 90,
        tMax: 2.0,
        targetMin: 5.6,
        targetMax: 6.4,
        I: 2.0,
        dir: "down",
        solved: false,
        examTip:
          "Calculate step-by-step: F = B I L, acceleration a = F / m, and distance s = ½ a t². For B = 0.80 T, L = 0.50 m, m = 0.40 kg, t = 2.0 s, we get s = 2.0 × I, so I = 3.0 A hits 6.0 m!",
      },
      {
        id: "m3-s2",
        mode: "angled",
        title: "Mission 3.2: Tilted Field (F = B I L sin θ)",
        prompt:
          "Now the magnetic field B = 0.80 T makes an angle θ = 30° with the rod (sin 30° = 0.50). With m = 0.40 kg, L = 0.50 m, and a 2.0 s pulse, adjust I so the rod lands in the target zone (x = 4.6 m to 5.4 m).",
        B: 0.8,
        L: 0.5,
        m: 0.4,
        theta: 30,
        tMax: 2.0,
        targetMin: 4.6,
        targetMax: 5.4,
        I: 3.0,
        dir: "down",
        solved: false,
        examTip:
          "Only the B-field component perpendicular to the current produces force: F = B I L sin θ. At θ = 30°, the force is halved compared to 90°, so you need I = 5.0 A to reach 5.0 m!",
      },
      {
        id: "m3-s3",
        mode: "levitate",
        title: "Mission 3.3: Current Balance (B I L = m g)",
        prompt:
          "A horizontal rod (m = 0.12 kg, L = 0.50 m, g = 10 m/s²) hangs on vertical rails in B = 0.60 T (into page ×). Choose the current direction and magnitude I to levitate the rod in equilibrium!",
        B: 0.6,
        L: 0.5,
        m: 0.12,
        g: 10,
        theta: 90,
        tMax: 2.0,
        I: 2.5,
        dir: "right",
        solved: false,
        examTip:
          "For magnetic levitation, upward magnetic force equals weight: B I L = m g → 0.60 × I × 0.50 = 0.12 × 10 → I = 4.0 A, flowing Left → Right (by Fleming's Left-Hand Rule).",
      },
    ];

    let idx = 0;
    let running = false;
    let simTime = 0;
    let rodPos = 0;
    let rodVel = 0;

    function resetSim() {
      running = false;
      simTime = 0;
      rodPos = 0;
      rodVel = 0;
    }

    function update(dt, engine) {
      if (!running) return;
      const s = stages[idx];
      const step = Math.min(dt, 0.03);
      simTime += step;

      if (s.mode === "levitate") {
        const Fmag = calcMagneticForce(s.B, s.I, s.L, 90);
        const sign = s.dir === "right" ? 1 : -1;
        const Fnet = sign * Fmag - s.m * s.g;
        const a = Fnet / s.m;
        rodVel += a * step;
        rodPos += rodVel * step;

        if (simTime >= s.tMax || Math.abs(rodPos) > 1.8) {
          running = false;
          const ok = s.dir === "right" && Math.abs(Fnet) < 0.06;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? `Equilibrium achieved! F_mag = ${Fmag.toFixed(2)} N upward balances Weight = ${(s.m * s.g).toFixed(2)} N downward.`
              : s.dir !== "right"
              ? "Current Left ← Right pushes the rod DOWNWARD, adding to gravity! Reverse current to Left → Right."
              : `Net force = ${Fnet.toFixed(2)} N (${Fnet > 0 ? "too much upward force" : "gravity wins"}). Balance B I L = m g.`,
            s.examTip,
            hasNext()
          );
        }
      } else {
        const Fmag = calcMagneticForce(s.B, s.I, s.L, s.theta);
        const sign = s.dir === "down" ? 1 : -1;
        const a = (sign * Fmag) / s.m;
        rodVel += a * step;
        rodPos += rodVel * step;

        if (simTime >= s.tMax) {
          running = false;
          const ok = rodPos >= s.targetMin && rodPos <= s.targetMax;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? `Direct hit! Final position x = ${rodPos.toFixed(2)} m (F = ${Fmag.toFixed(2)} N, a = ${Math.abs(a).toFixed(2)} m/s²).`
              : rodPos < 0
              ? "The rod launched backward! By Fleming's Left-Hand Rule, current must flow Top → Bottom (↓) to push RIGHT."
              : `Rod reached x = ${rodPos.toFixed(2)} m, missing the target [${s.targetMin.toFixed(1)}–${s.targetMax.toFixed(1)} m].`,
            s.examTip,
            hasNext()
          );
        }
      }
    }

    function render(ctx) {
      const s = stages[idx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);
      if (s.mode === "levitate") {
        renderLevitation(ctx, s);
      } else {
        renderHorizontal(ctx, s);
      }
    }

    function renderHorizontal(ctx, s) {
      const railLeft = 110;
      const railRight = 770;
      const scale = 72;
      const x0 = railLeft + 45;
      const railTopY = 145;
      const railBotY = 305;

      drawBFieldRegion(ctx, railLeft, 85, railRight - railLeft, 280, "in", 54);

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(railLeft, railTopY);
      ctx.lineTo(railRight, railTopY);
      ctx.moveTo(railLeft, railBotY);
      ctx.lineTo(railRight, railBotY);
      ctx.stroke();

      ctx.fillStyle = COLORS.muted;
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      for (let m = 0; m <= 8; m++) {
        const px = x0 + m * scale;
        ctx.fillRect(px - 1, railBotY + 8, 2, 8);
        ctx.fillText(`${m}m`, px, railBotY + 30);
      }

      const tx1 = x0 + s.targetMin * scale;
      const tx2 = x0 + s.targetMax * scale;
      ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
      ctx.strokeStyle = COLORS.success;
      ctx.lineWidth = 2;
      ctx.fillRect(tx1, railTopY - 10, tx2 - tx1, railBotY - railTopY + 20);
      ctx.strokeRect(tx1, railTopY - 10, tx2 - tx1, railBotY - railTopY + 20);
      ctx.fillStyle = COLORS.success;
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillText("TARGET", (tx1 + tx2) / 2, railTopY - 20);

      const rodX = Math.max(railLeft + 10, Math.min(railRight - 10, x0 + rodPos * scale));
      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rodX, railTopY - 12);
      ctx.lineTo(rodX, railBotY + 12);
      ctx.stroke();

      if (s.dir === "down") {
        drawArrow(ctx, rodX, railTopY + 30, rodX, railBotY - 30, COLORS.I, 3.5, "I");
      } else {
        drawArrow(ctx, rodX, railBotY - 30, rodX, railTopY + 30, COLORS.I, 3.5, "I");
      }

      const Fmag = calcMagneticForce(s.B, s.I, s.L, s.theta);
      const fDir = s.dir === "down" ? 1 : -1;
      drawArrow(ctx, rodX, 225, rodX + fDir * (25 + Fmag * 24), 225, COLORS.F, 3.5, "F");

      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fillRect(20, 16, 440, 52);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(20, 16, 440, 52);
      ctx.fillStyle = COLORS.text;
      ctx.font = "13px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        `t = ${simTime.toFixed(2)}s / ${s.tMax.toFixed(1)}s | x = ${rodPos.toFixed(2)}m | F = ${Fmag.toFixed(2)}N`,
        32,
        47
      );

      if (s.theta !== 90) {
        ctx.fillStyle = "#fde68a";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.fillText(
          `Field tilt θ = ${s.theta}° (sin ${s.theta}° = ${Math.sin((s.theta * Math.PI) / 180).toFixed(2)})`,
          510,
          47
        );
      }
    }

    function renderLevitation(ctx, s) {
      const railX1 = 280;
      const railX2 = 560;
      const centerY = 235;
      const scaleY = 75;

      drawBFieldRegion(ctx, 220, 75, 400, 320, "in", 52);

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(railX1, 80);
      ctx.lineTo(railX1, 390);
      ctx.moveTo(railX2, 80);
      ctx.lineTo(railX2, 390);
      ctx.stroke();

      ctx.strokeStyle = "rgba(34, 197, 94, 0.65)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(railX1 - 25, centerY);
      ctx.lineTo(railX2 + 25, centerY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = COLORS.success;
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Equilibrium Level", railX2 + 32, centerY + 4);

      const rodY = Math.max(95, Math.min(375, centerY - rodPos * scaleY));
      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(railX1 - 14, rodY);
      ctx.lineTo(railX2 + 14, rodY);
      ctx.stroke();

      if (s.dir === "right") {
        drawArrow(ctx, railX1 + 40, rodY, railX2 - 40, rodY, COLORS.I, 3.5, "I");
      } else {
        drawArrow(ctx, railX2 - 40, rodY, railX1 + 40, rodY, COLORS.I, 3.5, "I");
      }

      const Fmag = calcMagneticForce(s.B, s.I, s.L, 90);
      const W = s.m * s.g;
      drawArrow(ctx, 405, rodY, 405, rodY + 48, "#94a3b8", 3, `mg=${W.toFixed(2)}N`);
      const fSign = s.dir === "right" ? -1 : 1;
      drawArrow(ctx, 435, rodY, 435, rodY + fSign * (20 + Fmag * 25), COLORS.F, 3.5, `F_mag=${Fmag.toFixed(2)}N`);
    }

    function buildControls(container, engine) {
      const s = stages[idx];
      container.innerHTML = "";

      const row1 = document.createElement("div");
      row1.className = "control-row";

      if (s.mode === "levitate") {
        row1.innerHTML = `
          <button class="btn ${s.dir === "right" ? "selected" : ""}" data-dir="right">Current: Left → Right</button>
          <button class="btn ${s.dir === "left" ? "selected" : ""}" data-dir="left">Current: Right → Left</button>
        `;
      } else {
        row1.innerHTML = `
          <button class="btn ${s.dir === "down" ? "selected" : ""}" data-dir="down">Current: Top → Bottom (↓)</button>
          <button class="btn ${s.dir === "up" ? "selected" : ""}" data-dir="up">Current: Bottom → Top (↑)</button>
        `;
      }

      row1.querySelectorAll("[data-dir]").forEach((btn) => {
        btn.onclick = () => {
          s.dir = btn.dataset.dir;
          resetSim();
          buildControls(container, engine);
          engine.redraw();
        };
      });

      const sliderGroup = document.createElement("div");
      sliderGroup.className = "control-group";
      sliderGroup.innerHTML = `
        <label>
          <span>Current I</span>
          <strong id="lbl-current">${s.I.toFixed(1)} A</strong>
        </label>
        <input type="range" id="rng-current" min="0.5" max="6.0" step="0.5" value="${s.I}" />
      `;
      sliderGroup.querySelector("#rng-current").oninput = (e) => {
        s.I = parseFloat(e.target.value);
        sliderGroup.querySelector("#lbl-current").textContent = `${s.I.toFixed(1)} A`;
        resetSim();
        engine.redraw();
      };
      row1.appendChild(sliderGroup);

      const launchBtn = document.createElement("button");
      launchBtn.type = "button";
      launchBtn.className = "btn btn-primary";
      launchBtn.textContent = s.mode === "levitate" ? "Test Levitation" : "Switch ON (2.0 s Pulse)";
      launchBtn.onclick = () => {
        resetSim();
        running = true;
      };
      row1.appendChild(launchBtn);

      container.appendChild(row1);
    }

    function hasNext() {
      return idx < stages.length - 1;
    }

    function nextStage() {
      if (hasNext()) {
        idx++;
        resetSim();
      }
    }

    function getStageMeta() {
      const s = stages[idx];
      return {
        badge: `Mission 3 (${idx + 1}/${stages.length})`,
        title: s.title,
        prompt: s.prompt,
        stars: stages.filter((st) => st.solved).length,
        maxStars: stages.length,
      };
    }

    return {
      id: "m3",
      navTag: "Mission 3",
      navTitle: "Rail Launcher & Balance",
      navMeta: "F = B I L sin θ & levitation",
      update,
      render,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        idx = 0;
        resetSim();
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
