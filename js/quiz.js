const Quiz = (() => {
  function buildQuestionPool(count) {
    const source = LANDMARKS.slice();
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [source[i], source[j]] = [source[j], source[i]];
    }
    return source.slice(0, count);
  }

  function scoreFromKm(km) {
    const max = GAME_CONFIG.maxScorePerQ;
    const decay = GAME_CONFIG.scoreDecayKm;
    return Math.max(0, Math.round(max * Math.exp(-km / decay)));
  }

  return { buildQuestionPool, scoreFromKm };
})();
