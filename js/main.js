const Game = (() => {
  const els = {
    userChip: document.getElementById("user-chip"),
    userChipAvatar: document.getElementById("user-chip-avatar"),
    userChipName: document.getElementById("user-chip-name"),
    userMenu: document.getElementById("user-menu"),
    viewHistoryBtn: document.getElementById("view-history-btn"),
    editProfileBtn: document.getElementById("edit-profile-btn"),
    bestScore: document.getElementById("best-score"),

    hud: document.getElementById("hud"),
    questionImage: document.getElementById("question-image"),
    questionText: document.getElementById("question-text"),
    qIndex: document.getElementById("q-index"),
    qTotal: document.getElementById("q-total"),
    score: document.getElementById("score"),

    feedback: document.getElementById("feedback"),
    feedbackDistance: document.getElementById("feedback-distance"),
    feedbackScore: document.getElementById("feedback-score"),
    nextBtn: document.getElementById("next-btn"),

    openingOverlay: document.getElementById("opening-overlay"),
    profileOverlay: document.getElementById("profile-overlay"),
    profileTitle: document.getElementById("profile-overlay-title"),
    profileNameInput: document.getElementById("profile-name-input"),
    avatarGrid: document.getElementById("avatar-grid"),
    profileSaveBtn: document.getElementById("profile-save-btn"),
    profileCancelBtn: document.getElementById("profile-cancel-btn"),

    startOverlay: document.getElementById("start-overlay"),
    modeSelect: document.getElementById("mode-select"),
    questionCountSelect: document.getElementById("question-count-select"),
    startBtn: document.getElementById("start-btn"),

    resultOverlay: document.getElementById("result-overlay"),
    rankLetter: document.getElementById("rank-letter"),
    rankLabel: document.getElementById("rank-label"),
    finalScore: document.getElementById("final-score"),
    finalDistance: document.getElementById("final-distance"),
    finalMode: document.getElementById("final-mode"),
    finalCount: document.getElementById("final-count"),
    bestMessage: document.getElementById("best-message"),
    restartBtn: document.getElementById("restart-btn"),
    changeCountBtn: document.getElementById("change-count-btn"),

    historyOverlay: document.getElementById("history-overlay"),
    historyEmptyMsg: document.getElementById("history-empty-msg"),
    historyTbody: document.getElementById("history-tbody"),
    historyTable: document.querySelector(".history-table"),
    historyCloseBtn: document.getElementById("history-close-btn"),
  };

  const state = {
    profile: null,
    modeId: GAME_CONFIG.defaultModeId,
    questionCount: GAME_CONFIG.defaultCount,
    pool: [],
    index: 0,
    totalScoreInternal: 0,
    questionsAnswered: 0,
    totalDistanceKm: 0,
    answer: null,
    mapReady: false,
    pendingStart: false,
    hintTimerIds: [],
    scoreFactor: 1.0,
    selectedAvatarId: null,
    imageFetchToken: 0,
    startOverlayWasHidden: false,
  };

  function modeLabel(modeId) {
    const m = MODES.find((x) => x.id === modeId);
    return m ? m.label : modeId;
  }

  function populateSelects() {
    els.modeSelect.innerHTML = "";
    MODES.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.label;
      if (m.id === GAME_CONFIG.defaultModeId) opt.selected = true;
      els.modeSelect.appendChild(opt);
    });
    els.questionCountSelect.innerHTML = "";
    GAME_CONFIG.questionCounts.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = String(c);
      opt.textContent = `${c}問`;
      if (c === GAME_CONFIG.defaultCount) opt.selected = true;
      els.questionCountSelect.appendChild(opt);
    });
  }

  function findAvatar(id) {
    return AVATARS.find((a) => a.id === id) || AVATARS[0];
  }

  function renderUserChip() {
    if (!state.profile) {
      els.userChipName.textContent = "ゲスト";
      els.userChipAvatar.innerHTML = renderAvatarSvg(AVATARS[0], 30);
      return;
    }
    els.userChipName.textContent = state.profile.name;
    els.userChipAvatar.innerHTML = renderAvatarSvg(findAvatar(state.profile.avatarId), 30);
  }

  function renderAvatarGrid() {
    els.avatarGrid.innerHTML = "";
    AVATARS.forEach((a) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "avatar-cell";
      btn.dataset.avatarId = a.id;
      btn.innerHTML = renderAvatarSvg(a, 44);
      if (state.selectedAvatarId === a.id) btn.classList.add("selected");
      btn.addEventListener("click", () => {
        state.selectedAvatarId = a.id;
        Array.from(els.avatarGrid.children).forEach((c) => c.classList.toggle("selected", c.dataset.avatarId === a.id));
      });
      els.avatarGrid.appendChild(btn);
    });
  }

  function refreshBestScoreDisplay() {
    els.bestScore.textContent = String(Storage.getBestScore(state.modeId, state.questionCount));
  }

  function openUserMenu() { els.userMenu.classList.remove("hidden"); }
  function closeUserMenu() { els.userMenu.classList.add("hidden"); }
  function toggleUserMenu() { els.userMenu.classList.toggle("hidden"); }

  function showProfileOverlay({ initial }) {
    state.selectedAvatarId = (state.profile && state.profile.avatarId) || AVATARS[0].id;
    els.profileNameInput.value = state.profile ? state.profile.name : "";
    els.profileTitle.textContent = initial ? "プロフィール作成" : "プロフィールを編集";
    els.profileCancelBtn.classList.toggle("hidden", !!initial);
    renderAvatarGrid();
    els.profileOverlay.classList.remove("hidden");
    setTimeout(() => els.profileNameInput.focus(), 50);
  }

  function saveProfileFromForm() {
    const name = (els.profileNameInput.value || "").trim();
    if (!name) {
      els.profileNameInput.focus();
      return;
    }
    const avatarId = state.selectedAvatarId || AVATARS[0].id;
    Storage.saveProfile({ name, avatarId });
    state.profile = Storage.getProfile();
    renderUserChip();
    els.profileOverlay.classList.add("hidden");
    if (!state.startOverlayWasHidden) {
      els.startOverlay.classList.remove("hidden");
    }
    state.startOverlayWasHidden = false;
  }

  function showHistoryOverlay() {
    const items = Storage.getHistory().slice().reverse();
    els.historyTbody.innerHTML = "";
    if (items.length === 0) {
      els.historyEmptyMsg.classList.remove("hidden");
      els.historyTable.classList.add("hidden");
    } else {
      els.historyEmptyMsg.classList.add("hidden");
      els.historyTable.classList.remove("hidden");
      items.forEach((it) => {
        const tr = document.createElement("tr");
        const d = new Date(it.at);
        const date = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        const modeName = modeLabel(it.modeId || "landmarks");
        tr.innerHTML = `<td class="date-cell">${date}</td><td>${modeName}</td><td>${it.count}</td><td class="score-cell">${it.score}</td><td>${it.rank || "-"}</td>`;
        els.historyTbody.appendChild(tr);
      });
    }
    els.historyOverlay.classList.remove("hidden");
  }

  function dismissOpening() {
    els.openingOverlay.classList.add("fade-out");
    setTimeout(() => {
      els.openingOverlay.classList.add("hidden");
      if (!state.profile) {
        showProfileOverlay({ initial: true });
      } else {
        els.startOverlay.classList.remove("hidden");
      }
    }, 600);
  }

  function onMapReady() {
    state.mapReady = true;
    MapView.initMap();
    MapView.setClickHandler(handleMapClick);
    if (state.pendingStart) {
      state.pendingStart = false;
      beginGame();
    }
  }

  function requestStart() {
    state.modeId = els.modeSelect.value || GAME_CONFIG.defaultModeId;
    state.questionCount = Number(els.questionCountSelect.value) || GAME_CONFIG.defaultCount;
    refreshBestScoreDisplay();
    if (!state.mapReady) {
      state.pendingStart = true;
      els.startBtn.disabled = true;
      els.startBtn.textContent = "地図読み込み中...";
      return;
    }
    beginGame();
  }

  function beginGame() {
    state.pool = Quiz.buildQuestionPool(state.questionCount, state.modeId);
    state.index = 0;
    state.totalScoreInternal = 0;
    state.questionsAnswered = 0;
    state.totalDistanceKm = 0;

    els.startOverlay.classList.add("hidden");
    els.resultOverlay.classList.add("hidden");
    els.feedback.classList.add("hidden");
    els.hud.classList.remove("hidden");
    els.score.textContent = "0";
    els.qTotal.textContent = String(state.questionCount);
    els.startBtn.disabled = false;
    els.startBtn.textContent = "スタート";

    MapView.clearResult();
    MapView.recenterWorld();
    nextQuestion();
  }

  function clearHintTimers() {
    state.hintTimerIds.forEach((id) => clearTimeout(id));
    state.hintTimerIds = [];
  }

  function scheduleHintStages() {
    GAME_CONFIG.hintStages.forEach((stage) => {
      const showId = setTimeout(() => {
        state.scoreFactor = stage.scoreFactor;
        const circleRef = MapView.showWarningCircle(state.answer, stage.radiusKm, stage.color);
        if (stage.slowZoomRadiusKm) {
          const visibleMs = stage.circleVisibleMs || 2000;
          const zoomId = setTimeout(() => {
            MapView.removeWarningCircle(circleRef);
            MapView.slowZoomToRadius(state.answer, stage.slowZoomRadiusKm, stage.slowZoomDurationMs || 4500);
          }, visibleMs);
          state.hintTimerIds.push(zoomId);
        }
      }, stage.atMs);
      state.hintTimerIds.push(showId);
    });
  }

  function loadQuestionImage(answer) {
    state.imageFetchToken += 1;
    const myToken = state.imageFetchToken;
    els.questionImage.classList.add("hidden");
    els.questionImage.removeAttribute("src");
    if (!answer.wiki) return;
    Wiki.fetchThumbnail(answer.wiki).then((url) => {
      if (myToken !== state.imageFetchToken) return;
      if (!url) return;
      els.questionImage.src = url;
      els.questionImage.alt = answer.name;
      els.questionImage.classList.remove("hidden");
    });
  }

  function nextQuestion() {
    clearHintTimers();
    if (state.index >= state.pool.length) {
      endGame();
      return;
    }
    state.answer = state.pool[state.index];
    state.scoreFactor = 1.0;
    els.questionText.textContent = state.answer.name;
    els.qIndex.textContent = String(state.index + 1);
    els.feedback.classList.add("hidden");
    loadQuestionImage(state.answer);
    MapView.clearResult();
    MapView.zoomToHint(state.answer, 1000);
    MapView.enableClicks(true);
    scheduleHintStages();
  }

  function handleMapClick(latlng) {
    if (state.index >= state.pool.length) return;
    clearHintTimers();
    MapView.enableClicks(false);

    const km = MapView.distanceKm(latlng, state.answer);
    const rawScore = Quiz.scoreFromKm(km);
    const qScore = rawScore * state.scoreFactor;
    state.totalScoreInternal += qScore;
    state.questionsAnswered += 1;
    state.totalDistanceKm += km;

    const runningAvg = state.totalScoreInternal / state.questionCount;
    els.score.textContent = String(Math.round(runningAvg));

    MapView.showResult(latlng, state.answer);
    showFeedback(km, qScore, state.scoreFactor);
  }

  function showFeedback(km, qScore, factor) {
    const kmDisplay = km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString();
    els.feedbackDistance.textContent = `${state.answer.name} まで ${kmDisplay} km`;
    const scoreDisplay = Math.round(qScore);
    let label = `+${scoreDisplay} / 100`;
    if (factor < 1) {
      const pct = Math.round(factor * 100);
      label = `+${scoreDisplay} / 100（${pct}% 倍率）`;
    }
    els.feedbackScore.textContent = label;
    els.feedbackScore.classList.toggle("halved", factor < 1);
    els.feedback.classList.remove("hidden");
    els.nextBtn.textContent = state.index + 1 >= state.pool.length ? "結果を見る" : "次へ";
  }

  function advance() {
    els.feedback.classList.add("hidden");
    state.index += 1;
    nextQuestion();
  }

  function endGame() {
    clearHintTimers();
    els.hud.classList.add("hidden");
    MapView.enableClicks(false);
    MapView.clearResult();
    MapView.recenterWorld();

    const finalScore = Math.round(state.totalScoreInternal / state.questionCount);
    const rank = getRank(finalScore);

    const updated = Storage.saveBestScore(state.modeId, state.questionCount, finalScore);
    Storage.appendHistory({
      name: state.profile ? state.profile.name : "ゲスト",
      modeId: state.modeId,
      count: state.questionCount,
      score: finalScore,
      rank: rank.rank,
      totalKm: state.totalDistanceKm,
    });
    refreshBestScoreDisplay();

    els.rankLetter.textContent = rank.rank;
    els.rankLetter.className = `rank-letter ${rank.className}`;
    els.rankLabel.textContent = rank.label;
    els.finalScore.textContent = String(finalScore);
    els.finalDistance.textContent = `${Math.round(state.totalDistanceKm).toLocaleString()} km`;
    els.finalMode.textContent = modeLabel(state.modeId);
    els.finalCount.textContent = `${state.questionCount}問`;
    els.bestMessage.textContent = updated ? "ベストスコア更新！" : "";
    els.resultOverlay.classList.remove("hidden");
  }

  // init
  populateSelects();
  state.profile = Storage.getProfile();
  renderUserChip();
  refreshBestScoreDisplay();
  setTimeout(dismissOpening, 3000);

  // event wiring
  els.userChip.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleUserMenu();
  });
  document.addEventListener("click", (e) => {
    if (!els.userMenu.contains(e.target) && e.target !== els.userChip) {
      closeUserMenu();
    }
  });
  els.viewHistoryBtn.addEventListener("click", () => {
    closeUserMenu();
    showHistoryOverlay();
  });
  els.editProfileBtn.addEventListener("click", () => {
    closeUserMenu();
    state.startOverlayWasHidden = els.startOverlay.classList.contains("hidden");
    els.startOverlay.classList.add("hidden");
    showProfileOverlay({ initial: false });
  });
  els.profileSaveBtn.addEventListener("click", saveProfileFromForm);
  els.profileNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveProfileFromForm();
  });
  els.profileCancelBtn.addEventListener("click", () => {
    els.profileOverlay.classList.add("hidden");
    if (!state.startOverlayWasHidden) {
      els.startOverlay.classList.remove("hidden");
    }
    state.startOverlayWasHidden = false;
  });
  els.historyCloseBtn.addEventListener("click", () => {
    els.historyOverlay.classList.add("hidden");
  });

  els.modeSelect.addEventListener("change", () => {
    state.modeId = els.modeSelect.value || GAME_CONFIG.defaultModeId;
    refreshBestScoreDisplay();
  });
  els.questionCountSelect.addEventListener("change", () => {
    state.questionCount = Number(els.questionCountSelect.value) || GAME_CONFIG.defaultCount;
    refreshBestScoreDisplay();
  });
  els.startBtn.addEventListener("click", requestStart);
  els.nextBtn.addEventListener("click", advance);
  els.restartBtn.addEventListener("click", () => {
    els.resultOverlay.classList.add("hidden");
    beginGame();
  });
  els.changeCountBtn.addEventListener("click", () => {
    els.resultOverlay.classList.add("hidden");
    els.startOverlay.classList.remove("hidden");
  });

  return { onMapReady };
})();
