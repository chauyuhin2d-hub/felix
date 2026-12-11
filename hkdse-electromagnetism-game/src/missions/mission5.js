(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, clearCanvas, drawArrow, drawIntoOutSymbol, drawMagnetPole } = FluxLab.physics;

  FluxLab.createMission5 = function createMission5() {
    const stages = [
      {
        id: "m5-s1",
        type: "predict-spin",
        title: "Mission 5.1: DC Motor — Direction of Rotation",
        prompt:
          "Look at the cross-section of coil ABCD between N (left) and S (right) poles. Side AB (left) carries current INTO the page (×), and side CD (right) carries current OUT of the page (•). Which way does the coil start turning?",
        answer: "ccw",
        solved: false,
        examTip:
          "B points N → S (Right). On left side AB, I is INTO page (×) → Fleming's Left-Hand Rule gives F DOWN. On right side CD, I is OUT (•) → F UP. So the coil turns ANTICLOCKWISE!",
      },
      {
        id: "m5-s2",
        type: "commutator",
        title: "Mission 5.2: Why Do We Need a Split-Ring Commutator?",
        prompt:
          "Run the motor WITHOUT a commutator first to see it stall/oscillate around the vertical position! Then install the Split-Ring Commutator and verify continuous rotation.",
        hasCommutator: false,
        solved: false,
        examTip:
          "The split-ring commutator reverses the current in the coil every half-turn (as it passes vertical), so the torque always acts in the same rotational direction!",
      },
      {
        id: "m5-s3",
        type: "rpm-tune",
        title: "Mission 5.3: Motor Torque & Speed Tuning",
        prompt:
          "Tune Current I (max 4.5 A to avoid overheating!), Magnetic Field B, and Coil Turns N so the DC motor spins stably between 120 and 150 RPM.",
        I: 2.0,
        B: 0.4,
        N: 20,
        hasCommutator: true,
        solved: false,
        examTip:
          "Turning effect on a DC motor coil increases with: (1) larger current I, (2) stronger magnetic field B, (3) more turns N, (4) larger coil area A, and (5) soft-iron core.",
      },
    ];

    let idx = 0;
    let angle = 0.25;
    let omega = 0;
    let revealedSpin = false;

    function calcRPM(s) {
      return 110 * s.B * s.I * (s.N / 20);
    }

    function update(dt) {
      const s = stages[idx];
      if (s.type === "predict-spin") {
        if (revealedSpin) {
          angle = Math.min(1.05, angle + dt * 1.4);
        }
        return;
      }

      if (s.type === "commutator") {
        const cosT = Math.cos(angle);
        if (s.hasCommutator) {
          const torque = 14 * Math.abs(cosT);
          omega += (torque - 2.6 * omega) * dt;
        } else {
          const torque = 14 * cosT;
          omega += (torque - 1.8 * omega) * dt;
        }
        angle += omega * dt;
      } else if (s.type === "rpm-tune") {
        const targetOmega = (calcRPM(s) * Math.PI * 2) / 60;
        omega += (targetOmega - omega) * Math.min(1, dt * 4);
        angle += omega * dt;
      }
    }

    function render(ctx) {
      const s = stages[idx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);

      drawMagnetPole(ctx, 110, 145, 75, 170, "N");
      drawMagnetPole(ctx, 655, 145, 75, 170, "S");

      for (let y = 165; y <= 295; y += 43) {
        drawArrow(ctx, 200, y, 640, y, "rgba(56, 189, 248, 0.38)", 2);
      }
      ctx.fillStyle = COLORS.B;
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("B (N → S)", 420, 130);

      const cx = 420;
      const cy = 230;
      const R = 125;

      const abX = cx - R * Math.cos(angle);
      const abY = cy + R * Math.sin(angle);
      const cdX = cx + R * Math.cos(angle);
      const cdY = cy - R * Math.sin(angle);

      ctx.strokeStyle = COLORS.copper;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(abX, abY);
      ctx.lineTo(cdX, cdY);
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();

      const flip = s.hasCommutator && Math.cos(angle) < 0;
      const abDir = flip ? "out" : "in";
      const cdDir = flip ? "in" : "out";

      drawIntoOutSymbol(ctx, abX, abY, abDir, COLORS.I, 16);
      drawIntoOutSymbol(ctx, cdX, cdY, cdDir, COLORS.I, 16);

      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.fillText("AB", abX, abY - 24);
      ctx.fillText("CD", cdX, cdY - 24);

      if (s.type !== "predict-spin" || revealedSpin) {
        const abForceDown = abDir === "in";
        const cdForceDown = cdDir === "in";
        drawArrow(ctx, abX, abY, abX, abY + (abForceDown ? 68 : -68), COLORS.F, 3.5, "F");
        drawArrow(ctx, cdX, cdY, cdX, cdY + (cdForceDown ? 68 : -68), COLORS.F, 3.5, "F");
      }

      if (s.type === "commutator" || s.type === "rpm-tune") {
        drawCommutatorInset(ctx, 730, 385, angle, s.hasCommutator);
      }

      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      if (s.type === "commutator") {
        ctx.fillText(
          s.hasCommutator
            ? "Split-Ring Commutator ON → Current flips every half-turn → Continuous CCW spin!"
            : "NO Commutator → Coil oscillates around vertical (90°) and stalls!",
          cx,
          410
        );
      } else if (s.type === "rpm-tune") {
        const rpm = calcRPM(s);
        const inRange = rpm >= 120 && rpm <= 150 && s.I <= 4.5;
        ctx.fillStyle = inRange ? COLORS.success : s.I > 4.5 ? COLORS.danger : COLORS.I;
        ctx.fillText(`Speed: ${rpm.toFixed(0)} RPM  |  Target: 120–150 RPM  |  I ≤ 4.5 A`, cx, 410);
      }
    }

    function drawCommutatorInset(ctx, cx, cy, theta, hasComm) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = "#334155";
      ctx.fillRect(cx - 95, cy - 60, 190, 115);
      ctx.strokeRect(cx - 95, cy - 60, 190, 115);

      ctx.fillStyle = COLORS.muted;
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hasComm ? "Split-Ring Commutator" : "No Commutator", cx, cy - 42);

      if (hasComm) {
        ctx.strokeStyle = COLORS.copper;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy + 8, 22, -theta + 0.22, -theta + Math.PI - 0.22);
        ctx.stroke();
        ctx.strokeStyle = "#fb923c";
        ctx.beginPath();
        ctx.arc(cx, cy + 8, 22, -theta + Math.PI + 0.22, -theta + Math.PI * 2 - 0.22);
        ctx.stroke();
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(cx - 34, cy + 2, 10, 12);
        ctx.fillRect(cx + 24, cy + 2, 10, 12);
      } else {
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy + 8, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fca5a5";
        ctx.font = "11px Segoe UI, sans-serif";
        ctx.fillText("Wires twist!", cx, cy + 44);
      }
      ctx.restore();
    }

    function buildControls(container, engine) {
      const s = stages[idx];
      container.innerHTML = "";

      if (s.type === "predict-spin") {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn" data-ans="cw">Clockwise (↻)</button>
          <button class="btn" data-ans="ccw">Anticlockwise (↺)</button>
          <button class="btn" data-ans="none">No rotation (balanced)</button>
        `;
        row.querySelectorAll("[data-ans]").forEach((btn) => {
          btn.onclick = () => {
            angle = 0.25;
            revealedSpin = true;
            const ok = btn.dataset.ans === s.answer;
            s.solved = s.solved || ok;
            engine.reportAttempt(
              ok,
              ok
                ? "Correct! Side AB is pushed DOWN and side CD is pushed UP, creating an anticlockwise couple."
                : "Use Fleming's Left-Hand Rule on each side: B points Right, AB (×) goes DOWN, CD (•) goes UP → Anticlockwise!",
              s.examTip,
              hasNext()
            );
          };
        });
        container.appendChild(row);
      } else if (s.type === "commutator") {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn ${!s.hasCommutator ? "selected" : ""}" id="btn-no-comm">No Commutator</button>
          <button class="btn ${s.hasCommutator ? "btn-success" : ""}" id="btn-yes-comm">Install Split-Ring Commutator</button>
          <button class="btn btn-primary" id="btn-verify">Verify Continuous Spin</button>
        `;
        row.querySelector("#btn-no-comm").onclick = () => {
          s.hasCommutator = false;
          angle = 0.25;
          omega = 0;
          buildControls(container, engine);
        };
        row.querySelector("#btn-yes-comm").onclick = () => {
          s.hasCommutator = true;
          angle = 0.25;
          omega = 1.5;
          buildControls(container, engine);
        };
        row.querySelector("#btn-verify").onclick = () => {
          const ok = s.hasCommutator;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? "Awesome! With the split-ring commutator reversing coil current every half-turn, the motor rotates continuously in one direction."
              : "Look at the coil without a commutator — it gets stuck oscillating back and forth around vertical! Install the split-ring commutator first.",
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      } else {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <div class="control-group">
            <label><span>Current I (≤ 4.5 A)</span><strong id="v-i">${s.I.toFixed(1)} A</strong></label>
            <input type="range" id="r-i" min="0.5" max="6.0" step="0.5" value="${s.I}" />
          </div>
          <div class="control-group">
            <label><span>Magnetic Field B</span><strong id="v-b">${s.B.toFixed(2)} T</strong></label>
            <input type="range" id="r-b" min="0.2" max="1.0" step="0.1" value="${s.B}" />
          </div>
          <div class="control-group">
            <label><span>Coil Turns N</span><strong id="v-n">${s.N}</strong></label>
            <input type="range" id="r-n" min="10" max="50" step="5" value="${s.N}" />
          </div>
          <button class="btn btn-primary" id="btn-lock">Lock Motor Settings</button>
        `;
        row.querySelector("#r-i").oninput = (e) => {
          s.I = parseFloat(e.target.value);
          row.querySelector("#v-i").textContent = `${s.I.toFixed(1)} A`;
        };
        row.querySelector("#r-b").oninput = (e) => {
          s.B = parseFloat(e.target.value);
          row.querySelector("#v-b").textContent = `${s.B.toFixed(2)} T`;
        };
        row.querySelector("#r-n").oninput = (e) => {
          s.N = parseInt(e.target.value, 10);
          row.querySelector("#v-n").textContent = `${s.N}`;
        };
        row.querySelector("#btn-lock").onclick = () => {
          const rpm = calcRPM(s);
          const ok = rpm >= 120 && rpm <= 150 && s.I <= 4.5;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? `Motor calibrated at ${rpm.toFixed(0)} RPM with safe current ${s.I.toFixed(1)} A!`
              : s.I > 4.5
              ? `Current ${s.I.toFixed(1)} A exceeds the 4.5 A thermal limit! Increase B or N instead of overheating with excessive I.`
              : `Speed is ${rpm.toFixed(0)} RPM — adjust B, I, or N to land inside 120–150 RPM.`,
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      }
    }

    function hasNext() {
      return idx < stages.length - 1;
    }

    function nextStage() {
      if (hasNext()) {
        idx++;
        angle = 0.25;
        omega = 0;
        revealedSpin = false;
      }
    }

    function getStageMeta() {
      const s = stages[idx];
      return {
        badge: `Mission 5 (${idx + 1}/${stages.length})`,
        title: s.title,
        prompt: s.prompt,
        stars: stages.filter((st) => st.solved).length,
        maxStars: stages.length,
      };
    }

    return {
      id: "m5",
      navTag: "Mission 5",
      navTitle: "DC Motor & Commutator",
      navMeta: "Torque, split-ring & speed",
      update,
      render,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        idx = 0;
        angle = 0.25;
        omega = 0;
        revealedSpin = false;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
