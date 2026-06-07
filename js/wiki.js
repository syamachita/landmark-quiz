const Wiki = (() => {
  const cache = new Map();

  async function fetchThumbnail(title) {
    if (!title) return null;
    if (cache.has(title)) return cache.get(title);

    const url = `https://ja.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) {
        cache.set(title, null);
        return null;
      }
      const data = await res.json();
      const src = (data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source) || null;
      cache.set(title, src);
      return src;
    } catch (e) {
      cache.set(title, null);
      return null;
    }
  }

  return { fetchThumbnail };
})();
