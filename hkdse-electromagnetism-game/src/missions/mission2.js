(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, DIR_LABELS, clearCanvas, drawArrow, drawBFieldRegion, drawIntoOutSymbol, flemingForceDir } =
    FluxLab.physics;

  FluxLab.createMission2 = function createMission2() {
    const challenges = [
      {
        id: "m2-1",
        title: "Mission 2.1: Conductor in a Uniform B-Field",
        prompt:
          "A horizontal wire carries conventional current I to the RIGHT (→) inside a magnetic field directed INTO the page (×). Which way does the magnetic force F push the wire?",
        bDir: "in",
        flowDir: "right",
        isElectron: false,
        examTip:
          "Left hand: First finger (B) INTO page, Second finger (I) RIGHT → Thumb (F) points UP.",
      },
      {
        id: "m2-2",
        title: "Mission 2.2: Wire Between Magnet Poles",
        prompt:
          "A magnetic field points RIGHT (→, from N to S). A wire carries conventional current I INTO the page (×). Predict the direction of magnetic force F.",
        bDir: "right",
        flowDir: "in",
        isElectron: false,
        examTip:
          "First finger (B) RIGHT, Second finger (I) INTO page → Thumb (F) points DOWN.",
      },
      {
        id: "m2-3",
        title: "Mission 2.3: HKDSE Electron Beam Trap!",
        prompt:
          "An ELECTRON beam travels RIGHT (→) into a magnetic field directed OUT of the page (•). Careful! Predict the initial deflecting force F on the electrons.",
        bDir: "out",
        flowDir: "right",
        isElectron: true,
        examTip:
          "Classic HKDSE trap! Electrons are negatively charged, so if electrons move RIGHT, conventional current I points LEFT (←). Then B OUT (•) + I LEFT (←) → F points UP!",
      },
      {
        id: "m2-4",
        title: "Mission 2.4: Parallel Current & Field",
        prompt:
          "A wire carries conventional current I UPWARD (↑) in a magnetic field pointing DOWNWARD (↓). What is the magnetic force F on the wire?",
        bDir: "down",
        flowDir: "up",
        isElectron: false,
        examTip:
          "Since F = B I L sin θ and θ = 180° (anti-parallel), sin 180° = 0, so the magnetic force is ZERO!",
      },
      {
        id: "m2-5",
        title: "Mission 2.5: Moving Proton Beam",
        prompt:
          "A beam of positively charged PROTONS moves DOWNWARD (↓) through a magnetic field directed LEFT (←). Which way are the protons deflected?",
        bDir: "left",
        flowDir: "down",
        isElectron: false,
        examTip:
          "Protons carry positive charge (+), so conventional current I is in the SAME direction as proton velocity (DOWN). First finger LEFT, Second finger DOWN → Thumb points INTO page (×)!",
      },
    ];

    let idx = 0;
    let animProgress = 0;
    let animating = false;
    let lastGuess = null;
    const solvedSet = new Set();

    function getCorrectDir(c) {
      return flemingForceDir(c.flowDir, c.bDir, c.isElectron);
    }

    function update(dt) {
      if (animating) {
        animProgress = Math.min(1, animProgress + dt * 1.4);
        if (animProgress >= 1) animating = false;
      }
    }

    function render(ctx) {
      const c = challenges[idx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);

      drawBFieldRegion(ctx, 180, 65, 480, 320, c.bDir, 56);

      const cx = 420;
      const cy = 225;
      const actualF = getCorrectDir(c);

      let dx = 0;
      let dy = 0;
      if (animProgress > 0 && actualF !== "zero") {
        const dist = 55 * animProgress;
        if (actualF === "up") dy = -dist;
        if (actualF === "down") dy = dist;
        if (actualF === "right") dx = dist;
        if (actualF === "left") dx = -dist;
      }

      ctx.save();
      if (c.flowDir === "right" || c.flowDir === "left") {
        const xStart = c.flowDir === "right" ? 210 : 630;
        const xEnd = c.flowDir === "right" ? 630 : 210;
        ctx.strokeStyle = c.isElectron ? "#a855f7" : COLORS.copper;
        ctx.lineWidth = c.isElectron ? 4 : 10;
        if (c.isElectron) ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(xStart, cy + dy);
        ctx.lineTo(xEnd, cy + dy);
        ctx.stroke();
        ctx.setLineDash([]);

        drawArrow(
          ctx,
          cx - (c.flowDir === "right" ? 55 : -55),
          cy + dy,
          cx + (c.flowDir === "right" ? 55 : -55),
          cy + dy,
          c.isElectron ? "#e879f9" : COLORS.I,
          3.5,
          c.isElectron ? "e⁻ velocity" : "I"
        );
        if (c.isElectron) {
          drawArrow(ctx, cx + 45, cy + dy - 26, cx - 45, cy + dy - 26, COLORS.I, 2.5, "Conventional I");
        }
      } else if (c.flowDir === "up" || c.flowDir === "down") {
        const yStart = c.flowDir === "up" ? 360 : 90;
        const yEnd = c.flowDir === "up" ? 90 : 360;
        ctx.strokeStyle = c.title.includes("Proton") ? "#f97316" : COLORS.copper;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx + dx, yStart);
        ctx.lineTo(cx + dx, yEnd);
        ctx.stroke();
        drawArrow(
          ctx,
          cx + dx,
          cy + (c.flowDir === "up" ? 55 : -55),
          cx + dx,
          cy + (c.flowDir === "up" ? -55 : 55),
          COLORS.I,
          3.5,
          "I"
        );
      } else {
        drawIntoOutSymbol(ctx, cx + dx, cy + dy, c.flowDir, COLORS.I, 20, `I (${c.flowDir === "in" ? "×" : "•"})`);
      }
      ctx.restore();

      if (lastGuess !== null) {
        if (actualF === "zero") {
          ctx.fillStyle = COLORS.F;
          ctx.font = "bold 16px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Actual Force F = 0 N (I ∥ B)", cx, 420);
        } else if (actualF === "in" || actualF === "out") {
          drawIntoOutSymbol(ctx, cx + 90, cy, actualF, COLORS.F, 16, `Actual F: ${DIR_LABELS[actualF]}`);
        } else {
          const fx = actualF === "right" ? 90 : actualF === "left" ? -90 : 0;
          const fy = actualF === "down" ? 90 : actualF === "up" ? -90 : 0;
          drawArrow(ctx, cx + dx, cy + dy, cx + dx + fx, cy + dy + fy, COLORS.F, 4, "F");
        }
      }
    }

    function buildControls(container, engine) {
      const c = challenges[idx];
      const actualF = getCorrectDir(c);
      container.innerHTML = "";

      const grid = document.createElement("div");
      grid.className = "choice-grid";
      const options = ["up", "down", "left", "right", "in", "out", "zero"];

      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = DIR_LABELS[opt];
        btn.onclick = () => {
          lastGuess = opt;
          animProgress = 0;
          animating = true;
          const ok = opt === actualF;
          if (ok) solvedSet.add(c.id);

          engine.reportAttempt(
            ok,
            ok
              ? `Correct! The magnetic force is ${DIR_LABELS[actualF]}.`
              : `Not quite — you picked ${DIR_LABELS[opt]}, but the actual force is ${DIR_LABELS[actualF]}. Watch the red F vector on the simulation!`,
            c.examTip,
            hasNext()
          );
        };
        grid.appendChild(btn);
      });

      container.appendChild(grid);
    }

    function hasNext() {
      return idx < challenges.length - 1;
    }

    function nextStage() {
      if (hasNext()) {
        idx++;
        animProgress = 0;
        animating = false;
        lastGuess = null;
      }
    }

    function getStageMeta() {
      const c = challenges[idx];
      const earned = Math.min(3, Math.floor((solvedSet.size / challenges.length) * 3));
      return {
        badge: `Mission 2 (${idx + 1}/${challenges.length})`,
        title: c.title,
        prompt: c.prompt,
        stars: earned,
        maxStars: 3,
      };
    }

    return {
      id: "m2",
      navTag: "Mission 2",
      navTitle: "Fleming's Left-Hand Arena",
      navMeta: "Force direction & electron traps",
      update,
      render,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        idx = 0;
        animProgress = 0;
        animating = false;
        lastGuess = null;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
