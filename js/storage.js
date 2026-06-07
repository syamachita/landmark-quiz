const Storage = (() => {
  const keyOf = (count) => `landmark-quiz:bestScore:${count}`;

  function getBestScore(count) {
    const raw = localStorage.getItem(keyOf(count));
    const n = raw === null ? 0 : Number(raw);
    return Number.isFinite(n) ? n : 0;
  }

  function saveBestScore(count, score) {
    const current = getBestScore(count);
    if (score > current) {
      localStorage.setItem(keyOf(count), String(score));
      return true;
    }
    return false;
  }

  return { getBestScore, saveBestScore };
})();
