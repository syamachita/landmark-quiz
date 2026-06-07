const Game = (() => {
  const HINT_DELAY_MS = 10000;
  const HINT_RADIUS_KM = 200;

  const els = {
    bestScore: document.getElementById("best-score"),
    hud: document.getElementById("hud"),
    questionText: document.getElementById("question-text"),
    qIndex: document.getElementById("q-index"),
    qTotal: document.getElementById("q-total"),
    score: document.getElementById("score"),
    feedback: document.getElementById("feedback"),
    feedbackDistance: document.getElementById("feedback-distance"),
    feedbackScore: document.getElementById("feedback-score"),
    nextBtn: document.getElementById("next-btn"),
    openingOverlay: document.getElementById("opening-overlay"),
    startOverlay: document.getElementById("start-overlay"),
    questionCountSelect: document.getElementById("question-count-select"),
    startBtn: document.getElementById("start-btn"),
    resultOverlay: document.getElementById("result-overlay"),
    finalScore: document.getElementById("final-score"),
    finalDistance: document.getElementById("final-distance"),
    finalCount: document.getElementById("final-count"),
    bestMessage: document.getElementById("best-message"),
    restartBtn: document.getElementById("restart-btn"),
    changeCountBtn: document.getElementById("change-count-btn"),
  };

  const state = {
    questionCount: GAME_CONFIG.defaultCount,
    pool: [],
    index: 0,
    score: 0,
    totalDistanceKm: 0,
    answer: null,
    mapReady: false,
    pendingStart: false,
    hintTimerId: null,
    scoreHalved: false,
  };

  function populateCountSelect() {
    els.questionCountSelect.innerHTML = "";
    GAME_CONFIG.questionCounts.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = String(c);
      opt.textContent = `${c}問`;
      if (c === GAME_CONFIG.defaultCount) opt.selected = true;
      els.questionCountSelect.appendChild(opt);
    });
  }

  function refreshBestScoreDisplay() {
    els.bestScore.textContent = String(Storage.getBestScore(state.questionCount));
  }

  function dismissOpening() {
    els.openingOverlay.classList.add("fade-out");
    setTimeout(() => {
      els.openingOverlay.classList.add("hidden");
      els.startOverlay.classList.remove("hidden");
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
    state.pool = Quiz.buildQuestionPool(state.questionCount);
    state.index = 0;
    state.score = 0;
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

  function nextQuestion() {
    clearHintTimer();
    if (state.index >= state.pool.length) {
      endGame();
      return;
    }
    state.answer = state.pool[state.index];
    state.scoreHalved = false;
    els.questionText.textContent = state.answer.name;
    els.qIndex.textContent = String(state.index + 1);
    els.feedback.classList.add("hidden");
    MapView.clearResult();
    MapView.zoomToHint(state.answer, 1000);
    MapView.enableClicks(true);
    state.hintTimerId = setTimeout(() => {
      state.scoreHalved = true;
      MapView.showWarningCircle(state.answer, HINT_RADIUS_KM);
    }, HINT_DELAY_MS);
  }

  function clearHintTimer() {
    if (state.hintTimerId !== null) {
      clearTimeout(state.hintTimerId);
      state.hintTimerId = null;
    }
  }

  function handleMapClick(latlng) {
    if (state.index >= state.pool.length) return;
    clearHintTimer();
    MapView.enableClicks(false);

    const km = MapView.distanceKm(latlng, state.answer);
    let score = Quiz.scoreFromKm(km);
    if (state.scoreHalved) score = Math.floor(score / 2);
    state.score += score;
    state.totalDistanceKm += km;
    els.score.textContent = String(state.score);

    MapView.showResult(latlng, state.answer);
    showFeedback(km, score, state.scoreHalved);
  }

  function showFeedback(km, score, halved) {
    const kmDisplay = km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString();
    els.feedbackDistance.textContent = `${state.answer.name} まで ${kmDisplay} km`;
    els.feedbackScore.textContent = halved ? `+${score} 点（10秒超過で半減）` : `+${score} 点`;
    els.feedbackScore.classList.toggle("halved", halved);
    els.feedback.classList.remove("hidden");
    els.nextBtn.textContent = state.index + 1 >= state.pool.length ? "結果を見る" : "次へ";
  }

  function advance() {
    els.feedback.classList.add("hidden");
    state.index += 1;
    nextQuestion();
  }

  function endGame() {
    clearHintTimer();
    els.hud.classList.add("hidden");
    MapView.enableClicks(false);
    MapView.clearResult();
    MapView.recenterWorld();

    const updated = Storage.saveBestScore(state.questionCount, state.score);
    refreshBestScoreDisplay();

    els.finalScore.textContent = String(state.score);
    els.finalDistance.textContent = `${Math.round(state.totalDistanceKm).toLocaleString()} km`;
    els.finalCount.textContent = `${state.questionCount}問`;
    els.bestMessage.textContent = updated ? "ベストスコア更新！" : "";
    els.resultOverlay.classList.remove("hidden");
  }

  populateCountSelect();
  refreshBestScoreDisplay();
  setTimeout(dismissOpening, 3000);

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
