(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, clearCanvas, drawArrow, drawIntoOutSymbol } = FluxLab.physics;

  FluxLab.createMission4 = function createMission4() {
    const stages = [
      {
        id: "m4-s1",
        type: "steer",
        title: "Mission 4.1: Parallel Wires — Attraction",
        prompt:
          "Wire X is fixed on the left and carries current INTO the page (×). Wire Y is free to slide horizontally. Set Wire Y's current direction so Wire Y is ATTRACTED into the LEFT green sensor!",
        wireXDir: "in",
        wireYDir: "out",
        targetAction: "attract",
        solved: false,
        examTip:
          "Parallel currents in the SAME direction ATTRACT each other (try verifying with Right-Hand Grip + Fleming's Left-Hand Rule!).",
      },
      {
        id: "m4-s2",
        type: "steer",
        title: "Mission 4.2: Parallel Wires — Repulsion",
        prompt:
          "Now Wire X carries current OUT of the page (•). Set Wire Y's current direction so Wire Y is REPELLED into the RIGHT green sensor!",
        wireXDir: "out",
        wireYDir: "out",
        targetAction: "repel",
        solved: false,
        examTip: "Parallel currents in OPPOSITE directions REPEL each other.",
      },
      {
        id: "m4-s3",
        type: "ratio",
        title: "Mission 4.3: Unequal Currents Trap (HKDSE Classic!)",
        prompt:
          "Wire X carries I₁ = 2.0 A (×) and Wire Y carries I₂ = 6.0 A (•). What is the ratio of magnetic force magnitude on Wire X to that on Wire Y (F_X : F_Y)?",
        wireXDir: "in",
        wireYDir: "out",
        I1: 2.0,
        I2: 6.0,
        answer: "1:1",
        solved: false,
        examTip:
          "By Newton's Third Law, the forces between two parallel current-carrying wires are ALWAYS equal in magnitude and opposite in direction (1 : 1), even when I₁ ≠ I₂!",
      },
    ];

    let idx = 0;
    let offsetY = 0;
    let animTarget = 0;

    function update(dt) {
      offsetY += (animTarget - offsetY) * Math.min(1, dt * 6);
    }

    function render(ctx) {
      const s = stages[idx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);

      const wx = 290;
      const wyBase = 480;
      const cy = 230;
      const sameDir = s.wireXDir === s.wireYDir;

      if (s.type === "steer") {
        const targetX = s.targetAction === "attract" ? 375 : 595;
        ctx.fillStyle = "rgba(34, 197, 94, 0.16)";
        ctx.strokeStyle = COLORS.success;
        ctx.lineWidth = 2;
        ctx.fillRect(targetX - 35, cy - 60, 70, 120);
        ctx.strokeRect(targetX - 35, cy - 60, 70, 120);
        ctx.fillStyle = COLORS.success;
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TARGET", targetX, cy - 72);
      }

      drawIntoOutSymbol(ctx, wx, cy, s.wireXDir, COLORS.I, 22);
      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        s.I1
          ? `Wire X (I₁ = ${s.I1} A, ${s.wireXDir === "in" ? "×" : "•"})`
          : `Wire X (Fixed: ${s.wireXDir === "in" ? "×" : "•"})`,
        wx,
        cy + 48
      );

      const wy = wyBase + offsetY;
      drawIntoOutSymbol(ctx, wy, cy, s.wireYDir, COLORS.I, 22);
      ctx.fillStyle = COLORS.text;
      ctx.fillText(
        s.I2
          ? `Wire Y (I₂ = ${s.I2} A, ${s.wireYDir === "in" ? "×" : "•"})`
          : `Wire Y (${s.wireYDir === "in" ? "×" : "•"})`,
        wy,
        cy + 48
      );

      if (s.type === "ratio" || animTarget !== 0) {
        const fLen = 68;
        if (sameDir) {
          drawArrow(ctx, wx, cy, wx + fLen, cy, COLORS.F, 4, "F_X");
          drawArrow(ctx, wy, cy, wy - fLen, cy, COLORS.F, 4, "F_Y");
        } else {
          drawArrow(ctx, wx, cy, wx - fLen, cy, COLORS.F, 4, "F_X");
          drawArrow(ctx, wy, cy, wy + fLen, cy, COLORS.F, 4, "F_Y");
        }
        ctx.fillStyle = COLORS.F;
        ctx.font = "bold 15px Segoe UI, sans-serif";
        ctx.fillText(
          sameDir ? "Same direction currents → ATTRACT" : "Opposite direction currents → REPEL (|F_X| = |F_Y|)",
          420,
          95
        );
      }
    }

    function buildControls(container, engine) {
      const s = stages[idx];
      container.innerHTML = "";

      if (s.type === "steer") {
        const row = document.createElement("div");
        row.className = "control-row";
        row.innerHTML = `
          <button class="btn ${s.wireYDir === "in" ? "selected" : ""}" data-y="in">Wire Y: Into Page (×)</button>
          <button class="btn ${s.wireYDir === "out" ? "selected" : ""}" data-y="out">Wire Y: Out of Page (•)</button>
          <button class="btn btn-primary" id="btn-test">Energize Wires</button>
        `;
        row.querySelectorAll("[data-y]").forEach((btn) => {
          btn.onclick = () => {
            s.wireYDir = btn.dataset.y;
            animTarget = 0;
            buildControls(container, engine);
            engine.redraw();
          };
        });
        row.querySelector("#btn-test").onclick = () => {
          const same = s.wireXDir === s.wireYDir;
          animTarget = same ? -105 : 115;
          const ok = s.targetAction === "attract" ? same : !same;
          s.solved = s.solved || ok;
          engine.reportAttempt(
            ok,
            ok
              ? same
                ? "Nice! Currents flow in the SAME direction, so Wire Y is attracted into the left sensor."
                : "Nice! Currents flow in OPPOSITE directions, so Wire Y is repelled into the right sensor."
              : same
              ? "Same direction currents attract — Wire Y moved left instead of right!"
              : "Opposite direction currents repel — Wire Y moved right instead of left!",
            s.examTip,
            hasNext()
          );
        };
        container.appendChild(row);
      } else {
        const grid = document.createElement("div");
        grid.className = "choice-grid";
        ["1:3", "3:1", "1:1", "1:9"].forEach((ratio) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn";
          btn.textContent = `F_X : F_Y = ${ratio}`;
          btn.onclick = () => {
            const ok = ratio === s.answer;
            s.solved = s.solved || ok;
            engine.reportAttempt(
              ok,
              ok
                ? "Exactly right! |F_X| = |F_Y| (1 : 1) by Newton's Third Law (and the formula F/L = μ₀I₁I₂ / 2πd is symmetric in I₁ and I₂)."
                : `Not ${ratio}! Many students think the 6 A wire pulls harder, but magnetic interaction is an action–reaction pair: F_X and F_Y always have equal magnitude (1 : 1)!`,
              s.examTip,
              hasNext()
            );
          };
          grid.appendChild(btn);
        });
        container.appendChild(grid);
      }
    }

    function hasNext() {
      return idx < stages.length - 1;
    }

    function nextStage() {
      if (hasNext()) {
        idx++;
        offsetY = 0;
        animTarget = 0;
      }
    }

    function getStageMeta() {
      const s = stages[idx];
      return {
        badge: `Mission 4 (${idx + 1}/${stages.length})`,
        title: s.title,
        prompt: s.prompt,
        stars: stages.filter((st) => st.solved).length,
        maxStars: stages.length,
      };
    }

    return {
      id: "m4",
      navTag: "Mission 4",
      navTitle: "Parallel Wires & 3rd Law",
      navMeta: "Attraction, repulsion & equal forces",
      update,
      render,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        idx = 0;
        offsetY = 0;
        animTarget = 0;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
