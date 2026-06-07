const Storage = (() => {
  const PREFIX = "landmark-quiz";
  const bestKey = (modeId, count) => `${PREFIX}:bestScore:${modeId}:${count}`;
  const PROFILE_KEY = `${PREFIX}:profile`;
  const HISTORY_KEY = `${PREFIX}:history`;
  const MAX_HISTORY = 50;

  function getBestScore(modeId, count) {
    const raw = localStorage.getItem(bestKey(modeId, count));
    const n = raw === null ? 0 : Number(raw);
    return Number.isFinite(n) ? n : 0;
  }

  function saveBestScore(modeId, count, score) {
    const current = getBestScore(modeId, count);
    if (score > current) {
      localStorage.setItem(bestKey(modeId, count), String(score));
      return true;
    }
    return false;
  }

  function getProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || !obj.name || !obj.avatarId) return null;
      return obj;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({
      name: String(profile.name || "").slice(0, 12),
      avatarId: String(profile.avatarId || "globe"),
    }));
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function appendHistory(entry) {
    const arr = getHistory();
    arr.push({
      at: Date.now(),
      name: entry.name || "",
      modeId: entry.modeId || "landmarks",
      count: entry.count,
      score: entry.score,
      rank: entry.rank || "",
      totalKm: Math.round(entry.totalKm),
    });
    const trimmed = arr.slice(-MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  }

  return {
    getBestScore,
    saveBestScore,
    getProfile,
    saveProfile,
    getHistory,
    appendHistory,
  };
})();
