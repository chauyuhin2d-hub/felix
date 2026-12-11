(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, clearCanvas, drawArrow, drawCompass, drawIntoOutSymbol, drawMagnetPole } =
    FluxLab.physics;

  FluxLab.createMission1 = function createMission1() {
    const stages = [
      {
        id: "m1-s1",
        type: "wire-compass",
        title: "Mission 1.1: Right-Hand Grip — Straight Wire",
        prompt:
          "A long straight vertical wire passes through a horizontal card. Look at the target compass (green ring) at the top: it must point RIGHT (→). Choose the current direction in the wire!",
        wireDir: "out",
        solved: false,
        examTip:
          "Use your RIGHT hand for magnetic fields! Point your right thumb along conventional current I; your curled fingers give the B-field direction.",
      },
      {
        id: "m1-s2",
        type: "solenoid",
        title: "Mission 1.2: Solenoid Polarity & Soft-Iron Core",
        prompt:
          "We need the RIGHT end of this solenoid to be a NORTH (N) pole to repel the test magnet, and we need a strong field (core inserted). Set the current direction on the front coils and insert the soft-iron core.",
        frontCurrent: "up",
        hasCore: false,
        solved: false,
        examTip:
          "Curl your right-hand fingers along the current in the front coils. Your thumb points to the North pole of the solenoid. A soft-iron core concentrates magnetic flux strongly.",
      },
      {
        id: "m1-s3",
        type: "two-wires",
        title: "Mission 1.3: Superposition of Two Wires",
        prompt:
          "Wires A and B are equidistant from point P. Wire A carries current INTO the page (×) and cannot be changed. Set Wire B's current so the net B-field at P points DOWN (↓) with double strength!",
        wireADir: "in",
        wireBDir: "in",
        solved: false,
        examTip:
          "At the midpoint between two wires, opposite currents produce B-fields in the SAME direction (they add up!), while same-direction currents produce opposing B-fields (they cancel!).",
      },
    ];

    let stageIdx = 0;

    function renderStage(ctx) {
      const s = stages[stageIdx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);

      if (s.type === "wire-compass") {
        drawWireCompassScene(ctx, s);
      } else if (s.type === "solenoid") {
        drawSolenoidScene(ctx, s);
      } else {
        drawTwoWiresScene(ctx, s);
      }
    }

    function drawWireCompassScene(ctx, s) {
      const cx = 420;
      const cy = 230;
      const isOut = s.wireDir === "out";

      [70, 125, 180].forEach((r, idx) => {
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const dirSign = isOut ? -1 : 1;
        drawArrow(ctx, cx + r, cy - dirSign * 14, cx + r, cy + dirSign * 18, COLORS.B, 2.5);
        if (idx === 1) {
          const topSign = isOut ? -1 : 1;
          drawArrow(ctx, cx - topSign * 18, cy - r, cx + topSign * 18, cy - r, COLORS.B, 2.5);
        }
        ctx.restore();
      });

      drawIntoOutSymbol(ctx, cx, cy, s.wireDir, COLORS.I, 20);
      ctx.fillStyle = COLORS.I;
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        s.wireDir === "out" ? "I: Out of page (•)" : "I: Into page (×)",
        cx,
        cy + 38
      );

      const topAngle = isOut ? Math.PI : 0;
      const rightAngle = isOut ? -Math.PI / 2 : Math.PI / 2;
      const bottomAngle = isOut ? 0 : Math.PI;
      const leftAngle = isOut ? Math.PI / 2 : -Math.PI / 2;

      drawCompass(ctx, cx, cy - 125, topAngle, 24, true);
      drawCompass(ctx, cx + 125, cy, rightAngle, 22, false);
      drawCompass(ctx, cx, cy + 125, bottomAngle, 22, false);
      drawCompass(ctx, cx - 125, cy, leftAngle, 22, false);

      ctx.fillStyle = COLORS.success;
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TARGET: Red N-tip must point RIGHT (→)", cx, cy - 166);
    }

    function drawSolenoidScene(ctx, s) {
      const x0 = 230;
      const y0 = 165;
      const w = 320;
      const h = 130;
      const rightIsNorth = s.frontCurrent === "down";

      if (s.hasCore) {
        ctx.save();
        ctx.fillStyle = "#475569";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.fillRect(x0 - 25, y0 + 28, w + 50, h - 56);
        ctx.strokeRect(x0 - 25, y0 + 28, w + 50, h - 56);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "bold 13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Soft-Iron Core (Strong B)", x0 + w / 2, y0 + h / 2 + 4);
        ctx.restore();
      } else {
        ctx.save();
        ctx.strokeStyle = "#334155";
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x0 - 15, y0 + 28, w + 30, h - 56);
        ctx.restore();
      }

      ctx.save();
      const turns = 7;
      const dx = w / turns;
      for (let i = 0; i < turns; i++) {
        const cx = x0 + i * dx + dx * 0.5;
        ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(cx + 8, y0 + h / 2, 14, h / 2, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();

        ctx.strokeStyle = COLORS.I;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(cx, y0 + h / 2, 14, h / 2, 0, Math.PI / 2, (3 * Math.PI) / 2);
        ctx.stroke();

        if (s.frontCurrent === "up") {
          drawArrow(ctx, cx - 14, y0 + h * 0.68, cx - 14, y0 + h * 0.32, COLORS.I, 3);
        } else {
          drawArrow(ctx, cx - 14, y0 + h * 0.32, cx - 14, y0 + h * 0.68, COLORS.I, 3);
        }
      }
      ctx.restore();

      const leftPole = rightIsNorth ? "S" : "N";
      const rightPole = rightIsNorth ? "N" : "S";
      drawMagnetPole(ctx, x0 - 75, y0 + h / 2 - 24, 42, 48, leftPole);
      drawMagnetPole(ctx, x0 + w + 33, y0 + h / 2 - 24, 42, 48, rightPole);

      drawMagnetPole(ctx, 680, y0 + h / 2 - 24, 52, 48, "N");
      drawMagnetPole(ctx, 732, y0 + h / 2 - 24, 52, 48, "S");
      ctx.fillStyle = COLORS.muted;
      ctx.font = "13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Test Magnet", 732, y0 + h / 2 - 36);

      const statusMsg =
        rightPole === "N" && s.hasCore
          ? "Strong repulsion! Right pole = N"
          : rightPole === "N"
          ? "Right pole = N, but weak without core!"
          : "Attracting instead of repelling (Right pole = S)";
      ctx.fillStyle = rightPole === "N" && s.hasCore ? COLORS.success : COLORS.F;
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.fillText(statusMsg, 420, 360);
    }

    function drawTwoWiresScene(ctx, s) {
      const ax = 260;
      const bx = 580;
      const py = 230;
      const px = 420;

      drawIntoOutSymbol(ctx, ax, py, s.wireADir, COLORS.I, 18);
      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Wire A (Fixed: ×)", ax, py + 42);

      drawIntoOutSymbol(ctx, bx, py, s.wireBDir, COLORS.I, 18);
      ctx.fillText(`Wire B (${s.wireBDir === "in" ? "× Into" : "• Out"})`, bx, py + 42);

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText("Point P", px, py + 28);

      drawArrow(ctx, px - 14, py, px - 14, py + 65, COLORS.B, 3, "B_A");

      const bBUp = s.wireBDir === "in";
      if (bBUp) {
        drawArrow(ctx, px + 14, py, px + 14, py - 65, "#a78bfa", 3, "B_B");
      } else {
        drawArrow(ctx, px + 14, py, px + 14, py + 65, "#a78bfa", 3, "B_B");
      }

      ctx.fillStyle = s.wireBDir === "out" ? COLORS.success : COLORS.muted;
      ctx.font = "bold 15px Segoe UI, sans-serif";
      ctx.fillText(
        s.wireBDir === "in"
          ? "Net B at P = 0 T (B_A down cancels B_B up!)"
          : "Net B at P = 2B DOWN (↓) — fields add up!",
        px,
        90
      );
    }

    function buildControls(container, engine) {
      const s = stages[stageIdx];
      container.innerHTML = "";

      if (s.type === "wire-compass") {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn ${s.wireDir === "in" ? "selected" : ""}" data-dir="in">Current Into Page (×)</button>
          <button class="btn ${s.wireDir === "out" ? "selected" : ""}" data-dir="out">Current Out of Page (•)</button>
          <button class="btn btn-primary" id="btn-check">Check Alignment</button>
        `;
        row.querySelectorAll("[data-dir]").forEach((btn) => {
          btn.onclick = () => {
            s.wireDir = btn.dataset.dir;
            buildControls(container, engine);
            engine.redraw();
          };
        });
        row.querySelector("#btn-check").onclick = () => {
          const ok = s.wireDir === "in";
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? "Spot on! With current INTO the page (×), the right-hand grip rule gives clockwise field lines — so at the top, the compass needle points RIGHT (→)."
              : "Not quite! Current OUT of the page (•) gives anticlockwise field lines, pointing the top compass LEFT (←). Try reversing the current.",
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      } else if (s.type === "solenoid") {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn ${s.frontCurrent === "up" ? "selected" : ""}" data-c="up">Front Coil Current: UP (↑)</button>
          <button class="btn ${s.frontCurrent === "down" ? "selected" : ""}" data-c="down">Front Coil Current: DOWN (↓)</button>
          <button class="btn ${s.hasCore ? "btn-success" : ""}" id="btn-core">${s.hasCore ? "Soft-Iron Core: IN" : "Insert Soft-Iron Core"}</button>
          <button class="btn btn-primary" id="btn-check">Test Electromagnet</button>
        `;
        row.querySelectorAll("[data-c]").forEach((btn) => {
          btn.onclick = () => {
            s.frontCurrent = btn.dataset.c;
            buildControls(container, engine);
            engine.redraw();
          };
        });
        row.querySelector("#btn-core").onclick = () => {
          s.hasCore = !s.hasCore;
          buildControls(container, engine);
          engine.redraw();
        };
        row.querySelector("#btn-check").onclick = () => {
          const ok = s.frontCurrent === "down" && s.hasCore;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? "Excellent! Curling right-hand fingers DOWN along the front coils makes your thumb point RIGHT — creating a strong North pole on the right with the soft-iron core."
              : s.frontCurrent !== "down"
              ? "Check the polarity with the Right-Hand Grip Rule: when front current flows UP, your right thumb points LEFT (making the right end South)."
              : "The polarity is right, but don't forget to insert the soft-iron core for a strong magnetic field!",
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      } else {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn ${s.wireBDir === "in" ? "selected" : ""}" data-b="in">Wire B: Into Page (×)</button>
          <button class="btn ${s.wireBDir === "out" ? "selected" : ""}" data-b="out">Wire B: Out of Page (•)</button>
          <button class="btn btn-primary" id="btn-check">Verify Net B at P</button>
        `;
        row.querySelectorAll("[data-b]").forEach((btn) => {
          btn.onclick = () => {
            s.wireBDir = btn.dataset.b;
            buildControls(container, engine);
            engine.redraw();
          };
        });
        row.querySelector("#btn-check").onclick = () => {
          const ok = s.wireBDir === "out";
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? "Correct! Wire A (×) gives B_A DOWN at P. Wire B (•) creates an anticlockwise loop, so on its left side (point P), B_B ALSO points DOWN! The fields add up to 2B downwards."
              : "When both wires carry current INTO the page (×), Wire B's clockwise field points UP at P, cancelling B_A to zero!",
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      }
    }

    function hasNext() {
      return stageIdx < stages.length - 1;
    }

    function nextStage() {
      if (hasNext()) stageIdx++;
    }

    function getStageMeta() {
      const s = stages[stageIdx];
      return {
        badge: `Mission 1 (${stageIdx + 1}/${stages.length})`,
        title: s.title,
        prompt: s.prompt,
        stars: stages.filter((st) => st.solved).length,
        maxStars: stages.length,
      };
    }

    return {
      id: "m1",
      navTag: "Mission 1",
      navTitle: "Right-Hand Grip & Fields",
      navMeta: "Wires, solenoids & B-field addition",
      render: renderStage,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        stageIdx = 0;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
