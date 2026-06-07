const Quiz = (() => {
  function buildQuestionPool(count, modeId) {
    const source = getModeData(modeId).slice();
    for (let i = source.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [source[i], source[j]] = [source[j], source[i]];
    }
    return source.slice(0, count);
  }

  function scoreFromKm(km) {
    return GAME_CONFIG.maxScorePerQ * Math.exp(-km / GAME_CONFIG.scoreDecayKm);
  }

  return { buildQuestionPool, scoreFromKm };
})();
