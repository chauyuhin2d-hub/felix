// Core HKDSE Electromagnetism Physics & Canvas Drawing Utilities
// Right-handed physics coordinate system:
// +x = Right, +y = Up (screen -y), +z = Out of page (•), -z = Into page (×)

(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});

  const DIR_VECTORS = {
    right: [1, 0, 0],
    left: [-1, 0, 0],
    up: [0, 1, 0],
    down: [0, -1, 0],
    out: [0, 0, 1],
    in: [0, 0, -1],
  };

  const DIR_LABELS = {
    right: "Right (→)",
    left: "Left (←)",
    up: "Up (↑)",
    down: "Down (↓)",
    out: "Out of page (•)",
    in: "Into page (×)",
    zero: "Zero force (0 N)",
  };

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  function vectorToDirKey(v) {
    const [x, y, z] = v;
    const mag = Math.hypot(x, y, z);
    if (mag < 1e-6) return "zero";
    if (Math.abs(x) >= Math.abs(y) && Math.abs(x) >= Math.abs(z)) {
      return x > 0 ? "right" : "left";
    }
    if (Math.abs(y) >= Math.abs(x) && Math.abs(y) >= Math.abs(z)) {
      return y > 0 ? "up" : "down";
    }
    return z > 0 ? "out" : "in";
  }

  function flemingForceDir(currentOrElectronDir, bDir, isElectronFlow = false) {
    let iVec = [...DIR_VECTORS[currentOrElectronDir]];
    if (isElectronFlow) {
      iVec = [-iVec[0], -iVec[1], -iVec[2]];
    }
    const bVec = DIR_VECTORS[bDir];
    return vectorToDirKey(cross(iVec, bVec));
  }

  function calcMagneticForce(B, I, L, thetaDeg = 90) {
    const rad = (thetaDeg * Math.PI) / 180;
    return B * I * L * Math.sin(rad);
  }

  const COLORS = {
    bg: "#070c18",
    grid: "#111c33",
    B: "#38bdf8",
    I: "#facc15",
    F: "#fb7185",
    text: "#f1f5f9",
    muted: "#94a3b8",
    north: "#ef4444",
    south: "#3b82f6",
    copper: "#f59e0b",
    rail: "#64748b",
    success: "#22c55e",
    danger: "#ef4444",
  };

  function clearCanvas(ctx, width, height) {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    const step = 30;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 3, label = "") {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 10 + width;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lx = x2 + 16 * Math.cos(angle);
      const ly = y2 + 16 * Math.sin(angle);
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }

  function drawIntoOutSymbol(ctx, x, y, type, color, radius = 11, label = "") {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    if (type === "in") {
      const d = radius * 0.56;
      ctx.beginPath();
      ctx.moveTo(x - d, y - d);
      ctx.lineTo(x + d, y + d);
      ctx.moveTo(x + d, y - d);
      ctx.lineTo(x - d, y + d);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    if (label) {
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + radius + 6, y);
    }
    ctx.restore();
  }

  function drawBFieldRegion(ctx, x, y, w, h, bDir, density = 52) {
    ctx.save();
    ctx.fillStyle = "rgba(56, 189, 248, 0.05)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    if (bDir === "in" || bDir === "out") {
      for (let px = x + density * 0.6; px < x + w - 12; px += density) {
        for (let py = y + density * 0.6; py < y + h - 12; py += density) {
          drawIntoOutSymbol(ctx, px, py, bDir, "rgba(56, 189, 248, 0.65)", 9);
        }
      }
    } else {
      const vec = DIR_VECTORS[bDir];
      const step = density;
      if (vec[0] !== 0) {
        for (let py = y + 36; py < y + h - 20; py += step) {
          const xStart = vec[0] > 0 ? x + 28 : x + w - 28;
          const xEnd = vec[0] > 0 ? x + w - 28 : x + 28;
          drawArrow(ctx, xStart, py, xEnd, py, "rgba(56, 189, 248, 0.55)", 2);
        }
      } else if (vec[1] !== 0) {
        for (let px = x + 44; px < x + w - 20; px += step + 12) {
          const yStart = vec[1] > 0 ? y + h - 24 : y + 24;
          const yEnd = vec[1] > 0 ? y + 24 : y + h - 24;
          drawArrow(ctx, px, yStart, px, yEnd, "rgba(56, 189, 248, 0.55)", 2);
        }
      }
    }

    ctx.fillStyle = COLORS.B;
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.fillText(`B-field: ${DIR_LABELS[bDir]}`, x + 10, y + 18);
    ctx.restore();
  }

  function drawCompass(ctx, x, y, angleRad, radius = 20, highlight = false) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = highlight ? COLORS.success : "#475569";
    ctx.lineWidth = highlight ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.rotate(angleRad);
    ctx.fillStyle = COLORS.north;
    ctx.beginPath();
    ctx.moveTo(radius - 4, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(-(radius - 4), 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMagnetPole(ctx, x, y, w, h, pole) {
    ctx.save();
    ctx.fillStyle = pole === "N" ? "rgba(239, 68, 68, 0.85)" : "rgba(59, 130, 246, 0.85)";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pole, x + w / 2, y + h / 2);
    ctx.restore();
  }

  FluxLab.physics = {
    DIR_VECTORS,
    DIR_LABELS,
    COLORS,
    cross,
    vectorToDirKey,
    flemingForceDir,
    calcMagneticForce,
    clearCanvas,
    drawArrow,
    drawIntoOutSymbol,
    drawBFieldRegion,
    drawCompass,
    drawMagnetPole,
  };
})(typeof window !== "undefined" ? window : globalThis);
