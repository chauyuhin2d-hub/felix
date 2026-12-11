(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});
  const { COLORS, clearCanvas, drawArrow, drawBFieldRegion, drawIntoOutSymbol, drawMagnetPole } =
    FluxLab.physics;

  FluxLab.createSprintMode = function createSprintMode() {
    const questions = [
      {
        title: "DSE Trap 1: Reversing Both I and B",
        prompt:
          "In a simple DC motor, BOTH the battery polarity AND the magnet poles (N ↔ S) are reversed at the same time. What happens to the direction of rotation?",
        draw: (ctx) => {
          drawMagnetPole(ctx, 130, 145, 70, 160, "S");
          drawMagnetPole(ctx, 640, 145, 70, 160, "N");
          drawArrow(ctx, 620, 225, 220, 225, COLORS.B, 3, "B (reversed)");
          drawIntoOutSymbol(ctx, 320, 225, "out", COLORS.I, 18, "I reversed (•)");
          drawIntoOutSymbol(ctx, 520, 225, "in", COLORS.I, 18, "I reversed (×)");
        },
        options: [
          "Rotates in the opposite direction",
          "Rotates in the SAME direction",
          "Oscillates and stops immediately",
          "Doubles its speed",
        ],
        answerIdx: 1,
        explain:
          "Reversing B flips F once; reversing I flips F a second time. Two flips cancel out, so the force and rotation stay in the SAME direction!",
        tip: "To reverse a DC motor's spin, reverse EITHER the current OR the magnetic field — never both!",
      },
      {
        title: "DSE Trap 2: Torque at Vertical Position",
        prompt:
          "When the coil of a DC motor passes the VERTICAL plane (perpendicular to B), what is the magnetic turning moment on the coil at that instant?",
        draw: (ctx) => {
          drawMagnetPole(ctx, 130, 145, 70, 160, "N");
          drawMagnetPole(ctx, 640, 145, 70, 160, "S");
          drawArrow(ctx, 210, 225, 630, 225, COLORS.B, 2.5, "B");
          ctx.strokeStyle = COLORS.copper;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(420, 120);
          ctx.lineTo(420, 330);
          ctx.stroke();
          drawArrow(ctx, 420, 120, 420, 60, COLORS.F, 3.5, "F");
          drawArrow(ctx, 420, 330, 420, 390, COLORS.F, 3.5, "F");
        },
        options: [
          "Maximum turning moment",
          "Half of maximum turning moment",
          "Zero turning moment (passes due to inertia)",
          "Infinite turning moment",
        ],
        answerIdx: 2,
        explain:
          "At the vertical position, the two forces pass straight through the axle (perpendicular distance = 0) and the commutator gap breaks contact momentarily — the coil keeps moving by inertia!",
        tip: "Maximum torque occurs when the coil is HORIZONTAL (parallel to B), and zero torque occurs when VERTICAL.",
      },
      {
        title: "DSE Trap 3: Effective Length in B-Field",
        prompt:
          "A 1.2 m long straight wire carries 5.0 A perpendicular to a 0.40 T magnetic field, but only 0.30 m of the wire lies inside the magnet poles. What is the magnetic force?",
        draw: (ctx) => {
          drawBFieldRegion(ctx, 320, 110, 200, 240, "in", 48);
          ctx.strokeStyle = COLORS.copper;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(100, 230);
          ctx.lineTo(740, 230);
          ctx.stroke();
          drawArrow(ctx, 180, 230, 280, 230, COLORS.I, 3, "I = 5.0 A");
          ctx.fillStyle = COLORS.text;
          ctx.font = "14px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Total wire = 1.2 m | Inside B-field = 0.30 m", 420, 395);
        },
        options: ["2.40 N", "0.60 N", "1.80 N", "0.15 N"],
        answerIdx: 1,
        explain:
          "Only the portion of the wire INSIDE the magnetic field experiences magnetic force: F = B I L = 0.40 × 5.0 × 0.30 = 0.60 N.",
        tip: "In F = B I L, L is always the length of wire INSIDE the magnetic field, not the total wire length!",
      },
      {
        title: "DSE Trap 4: Electron Beam in Uniform B-Field",
        prompt:
          "Electrons move DOWNWARD (↓) into a magnetic field directed INTO the page (×). Which way do the electrons initially deflect?",
        draw: (ctx) => {
          drawBFieldRegion(ctx, 220, 80, 400, 300, "in", 52);
          drawArrow(ctx, 420, 120, 420, 290, "#e879f9", 4, "e⁻ velocity (↓)");
        },
        options: ["Right (→)", "Left (←)", "Into page (×)", "No deflection"],
        answerIdx: 1,
        explain:
          "Electrons move DOWN (↓), so conventional current I points UP (↑). With B INTO page (×) and I UP (↑), Fleming's Left-Hand Rule gives F to the LEFT (←)!",
        tip: "Always flip velocity to conventional current I FIRST for negatively charged electrons (or alpha vs beta particles).",
      },
      {
        title: "DSE Trap 5: Why Curved Pole Pieces in a DC Motor?",
        prompt:
          "Practical DC motors often use curved (concave) N and S pole pieces and a cylindrical soft-iron core. Why?",
        draw: (ctx) => {
          ctx.strokeStyle = COLORS.B;
          ctx.lineWidth = 2;
          for (let a = -0.6; a <= 0.6; a += 0.3) {
            drawArrow(
              ctx,
              420 - 150 * Math.cos(a),
              230 - 150 * Math.sin(a),
              420 + 150 * Math.cos(a),
              230 + 150 * Math.sin(a),
              COLORS.B,
              2
            );
          }
          ctx.fillStyle = "#475569";
          ctx.beginPath();
          ctx.arc(420, 230, 52, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = COLORS.text;
          ctx.font = "bold 12px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Radial B-field + Iron Core", 420, 325);
        },
        options: [
          "To create a radial field so torque stays constant over more angles",
          "To eliminate the need for a split-ring commutator",
          "To convert DC into AC inside the battery",
          "To reduce the resistance of the copper coil",
        ],
        answerIdx: 0,
        explain:
          "Curved pole pieces + cylindrical soft-iron core create a RADIAL magnetic field, keeping the coil sides perpendicular to B over a wide angle for steadier, stronger torque.",
        tip: "Radial field = coil stays perpendicular to field lines over most of each rotation → smoother, larger average torque!",
      },
      {
        title: "DSE Trap 6: Current Balance Calculation",
        prompt:
          "A horizontal 0.25 m wire of mass 20 g (0.020 kg) floats in equilibrium in a horizontal B-field of 0.40 T perpendicular to it (g = 10 m/s²). What current I is needed?",
        draw: (ctx) => {
          drawBFieldRegion(ctx, 220, 100, 400, 240, "in", 52);
          ctx.strokeStyle = COLORS.copper;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(280, 220);
          ctx.lineTo(560, 220);
          ctx.stroke();
          drawArrow(ctx, 420, 220, 420, 145, COLORS.F, 3.5, "F = BIL");
          drawArrow(ctx, 420, 220, 420, 295, "#94a3b8", 3.5, "mg = 0.20 N");
        },
        options: ["0.50 A", "1.0 A", "2.0 A", "4.0 A"],
        answerIdx: 2,
        explain:
          "Convert mass to kg first: m = 0.020 kg, so mg = 0.20 N. Set BIL = mg → 0.40 × I × 0.25 = 0.20 → 0.10 I = 0.20 → I = 2.0 A.",
        tip: "Never forget to convert grams (g) to kilograms (kg) and cm to meters (m) in F = BIL = mg!",
      },
    ];

    let idx = 0;
    let correctCount = 0;
    let answered = false;

    function render(ctx) {
      const q = questions[idx];
      clearCanvas(ctx, ctx.canvas.width, ctx.canvas.height);
      q.draw(ctx);

      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(16, 16, 265, 36);
      ctx.strokeStyle = "#334155";
      ctx.strokeRect(16, 16, 265, 36);
      ctx.fillStyle = COLORS.text;
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`Question ${idx + 1}/${questions.length}  |  Correct: ${correctCount}`, 28, 39);
    }

    function buildControls(container, engine) {
      const q = questions[idx];
      container.innerHTML = "";
      const grid = document.createElement("div");
      grid.className = "choice-grid";

      q.options.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn";
        btn.textContent = opt;
        btn.disabled = answered;
        btn.onclick = () => {
          if (answered) return;
          answered = true;
          const ok = i === q.answerIdx;
          if (ok) correctCount++;
          buildControls(container, engine);
          engine.reportAttempt(
            ok,
            ok ? `Correct! ${q.explain}` : `Incorrect — Answer: "${q.options[q.answerIdx]}". ${q.explain}`,
            q.tip,
            hasNext()
          );
        };
        grid.appendChild(btn);
      });

      container.appendChild(grid);
    }

    function hasNext() {
      return idx < questions.length - 1;
    }

    function nextStage() {
      if (hasNext()) {
        idx++;
        answered = false;
      }
    }

    function getStageMeta() {
      const q = questions[idx];
      return {
        badge: `HKDSE Trap Sprint (${idx + 1}/${questions.length})`,
        title: q.title,
        prompt: q.prompt,
        stars: Math.min(3, Math.floor((correctCount / questions.length) * 3)),
        maxStars: 3,
      };
    }

    return {
      id: "sprint",
      render,
      buildControls,
      nextStage,
      hasNext,
      getStageMeta,
      resetStageIndex: () => {
        idx = 0;
        correctCount = 0;
        answered = false;
      },
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
