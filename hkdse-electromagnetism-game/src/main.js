(function (global) {
  const FluxLab = (global.FluxLab = global.FluxLab || {});

  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");

  const hudScore = document.getElementById("hud-score");
  const hudStars = document.getElementById("hud-stars");
  const hudStreak = document.getElementById("hud-streak");
  const levelNav = document.getElementById("level-nav");

  const stageBadge = document.getElementById("stage-badge");
  const stageTitle = document.getElementById("stage-title");
  const stagePrompt = document.getElementById("stage-prompt");
  const stageStars = document.getElementById("stage-stars");
  const controlsPanel = document.getElementById("controls-panel");

  const feedbackBox = document.getElementById("feedback-box");
  const feedbackStatus = document.getElementById("feedback-status");
  const feedbackText = document.getElementById("feedback-text");
  const examTipBox = document.getElementById("exam-tip");
  const examTipText = document.getElementById("exam-tip-text");
  const btnNextStage = document.getElementById("btn-next-stage");

  const modal = document.getElementById("cheatsheet-modal");
  document.getElementById("btn-cheatsheet").onclick = () => modal.classList.remove("hidden");
  document.getElementById("btn-close-modal").onclick = () => modal.classList.add("hidden");
  modal.onclick = (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  };

  const missions = [
    FluxLab.createMission1(),
    FluxLab.createMission2(),
    FluxLab.createMission3(),
    FluxLab.createMission4(),
    FluxLab.createMission5(),
  ];
  const sprintMode = FluxLab.createSprintMode();
  const sandboxMode = FluxLab.createSandboxMode();

  let activeModule = missions[0];
  let score = 0;
  let streak = 0;
  const awardedStages = new Set();

  const engine = {
    redraw() {
      activeModule.render(ctx);
    },
    reportAttempt(ok, message, tip, canAdvance) {
      feedbackBox.classList.remove("hidden", "ok", "bad");
      feedbackBox.classList.add(ok ? "ok" : "bad");
      feedbackStatus.textContent = ok ? "✓ Correct!" : "✗ Try Again";
      feedbackText.textContent = message;

      if (tip) {
        examTipBox.classList.remove("hidden");
        examTipText.textContent = tip;
      } else {
        examTipBox.classList.add("hidden");
      }

      if (ok) {
        const meta = activeModule.getStageMeta();
        const awardKey = `${activeModule.id}-${meta.badge}`;
        if (!awardedStages.has(awardKey)) {
          awardedStages.add(awardKey);
          streak++;
          score += 100 + streak * 20;
        }
        btnNextStage.classList.toggle("hidden", !canAdvance);
      } else {
        streak = 0;
        btnNextStage.classList.add("hidden");
      }

      updateHUD();
      renderNav();
      updateStageHeader();
    },
  };

  function renderStars(count, max) {
    if (!max) return "";
    return "★".repeat(count) + "☆".repeat(Math.max(0, max - count));
  }

  function updateHUD() {
    hudScore.textContent = String(score);
    hudStreak.textContent = String(streak);
    const totalStars = missions.reduce((sum, m) => sum + m.getStageMeta().stars, 0);
    hudStars.textContent = `${totalStars} / 15`;
  }

  function updateStageHeader() {
    const meta = activeModule.getStageMeta();
    stageBadge.textContent = meta.badge;
    stageTitle.textContent = meta.title;
    stagePrompt.textContent = meta.prompt;
    stageStars.textContent = renderStars(meta.stars, meta.maxStars);
  }

  function renderNav() {
    levelNav.innerHTML = "";
    missions.forEach((m) => {
      const meta = m.getStageMeta();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `nav-btn ${activeModule === m ? "active" : ""}`;
      btn.innerHTML = `
        <div class="nav-top">
          <span class="nav-tag">${m.navTag}</span>
          <span class="nav-stars">${renderStars(meta.stars, meta.maxStars)}</span>
        </div>
        <span class="nav-title">${m.navTitle}</span>
        <span class="nav-meta">${m.navMeta}</span>
      `;
      btn.onclick = () => selectModule(m);
      levelNav.appendChild(btn);
    });

    document.getElementById("btn-sprint").classList.toggle("active", activeModule === sprintMode);
    document.getElementById("btn-sandbox").classList.toggle("active", activeModule === sandboxMode);
  }

  function selectModule(mod) {
    activeModule = mod;
    feedbackBox.classList.add("hidden");
    btnNextStage.classList.add("hidden");
    renderNav();
    updateStageHeader();
    activeModule.buildControls(controlsPanel, engine);
    activeModule.render(ctx);
  }

  btnNextStage.onclick = () => {
    activeModule.nextStage();
    feedbackBox.classList.add("hidden");
    btnNextStage.classList.add("hidden");
    updateStageHeader();
    activeModule.buildControls(controlsPanel, engine);
    activeModule.render(ctx);
  };

  document.getElementById("btn-sprint").onclick = () => {
    sprintMode.resetStageIndex();
    selectModule(sprintMode);
  };

  document.getElementById("btn-sandbox").onclick = () => {
    selectModule(sandboxMode);
  };

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (activeModule.update) {
      activeModule.update(dt, engine);
    }
    activeModule.render(ctx);
    requestAnimationFrame(loop);
  }

  updateHUD();
  selectModule(missions[0]);
  requestAnimationFrame(loop);
})(typeof window !== "undefined" ? window : globalThis);
