const MapView = (() => {
  let map = null;
  let markers = [];
  let polyline = null;
  let warningCircles = [];
  let zoomAnimationId = null;
  let clickHandler = null;
  let clickEnabled = false;

  const ANSWER_PIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 60" width="44" height="60"><defs><filter id="ps" x="-50%" y="-30%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter></defs><path d="M 22 3 C 11 3 3 11 3 21 C 3 35 14 50 22 57 C 30 50 41 35 41 21 C 41 11 33 3 22 3 Z" fill="#dc2626" stroke="#ffffff" stroke-width="3" filter="url(#ps)"/><circle cx="22" cy="21" r="8.5" fill="#ffffff"/><circle cx="22" cy="21" r="4" fill="#dc2626"/></svg>';
  const ANSWER_PIN_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ANSWER_PIN_SVG)}`;

  function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
      center: { lat: 20, lng: 0 },
      zoom: 2,
      minZoom: 2,
      gestureHandling: "greedy",
      clickableIcons: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      mapTypeId: "roadmap",
    });

    map.addListener("click", (e) => {
      if (!clickEnabled || !clickHandler) return;
      clickHandler({ lat: e.latLng.lat(), lng: e.latLng.lng() });
    });
  }

  function setClickHandler(handler) {
    clickHandler = handler;
  }

  function enableClicks(enabled) {
    clickEnabled = enabled;
  }

  function clearResult() {
    cancelZoomAnimation();
    markers.forEach((m) => m.setMap(null));
    markers = [];
    if (polyline) {
      polyline.setMap(null);
      polyline = null;
    }
    clearWarningCircles();
  }

  function showResult(guess, answer) {
    clearResult();

    markers.push(new google.maps.Marker({
      position: { lat: guess.lat, lng: guess.lng },
      map,
      title: "あなたのタップ",
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 7,
        fillColor: "#3b82f6",
        fillOpacity: 0.95,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
      zIndex: 100,
    }));

    markers.push(new google.maps.Marker({
      position: { lat: answer.lat, lng: answer.lng },
      map,
      title: answer.name,
      label: {
        text: answer.name,
        className: "map-answer-label",
        color: "#0f172a",
        fontSize: "12px",
        fontWeight: "700",
      },
      icon: {
        url: ANSWER_PIN_URL,
        scaledSize: new google.maps.Size(44, 60),
        anchor: new google.maps.Point(22, 60),
        labelOrigin: new google.maps.Point(22, -10),
      },
      animation: google.maps.Animation.DROP,
      zIndex: 1000,
    }));

    polyline = new google.maps.Polyline({
      path: [
        { lat: guess.lat, lng: guess.lng },
        { lat: answer.lat, lng: answer.lng },
      ],
      map,
      geodesic: true,
      strokeColor: "#dc2626",
      strokeOpacity: 0.85,
      strokeWeight: 2.5,
      icons: [{
        icon: { path: "M 0,-1 0,1", strokeOpacity: 1, scale: 3 },
        offset: "0",
        repeat: "12px",
      }],
    });

    const bounds = new google.maps.LatLngBounds();
    bounds.extend({ lat: guess.lat, lng: guess.lng });
    bounds.extend({ lat: answer.lat, lng: answer.lng });
    slowFitBounds(bounds, 1800, 160, 7);
  }

  function recenterWorld() {
    if (!map) return;
    cancelZoomAnimation();
    map.setCenter({ lat: 20, lng: 0 });
    map.setZoom(2);
  }

  function zoomToHint(answer, radiusKm) {
    if (!map) return;
    cancelZoomAnimation();
    const cosLat = Math.cos(answer.lat * Math.PI / 180);
    const offsetKm = radiusKm * 0.45;
    const angle = Math.random() * 2 * Math.PI;
    const offsetLat = (offsetKm * Math.sin(angle)) / 111;
    const offsetLng = (offsetKm * Math.cos(angle)) / (111 * Math.max(cosLat, 0.05));

    const boxCenter = { lat: answer.lat - offsetLat, lng: answer.lng - offsetLng };
    const latDeg = radiusKm / 111;
    const lngDeg = radiusKm / (111 * Math.max(cosLat, 0.05));

    const bounds = new google.maps.LatLngBounds(
      { lat: boxCenter.lat - latDeg, lng: boxCenter.lng - lngDeg },
      { lat: boxCenter.lat + latDeg, lng: boxCenter.lng + lngDeg },
    );
    map.fitBounds(bounds, 32);
  }

  function getBoundsZoom(bounds, mapWidth, mapHeight, padding) {
    const WORLD_DIM = 256;
    const latRad = (lat) => {
      const sin = Math.sin(lat * Math.PI / 180);
      const radX2 = Math.log((1 + sin) / (1 - sin)) / 2;
      return Math.max(Math.min(radX2, Math.PI), -Math.PI) / 2;
    };
    const zoomFor = (mapPx, worldPx, fraction) => {
      if (fraction <= 1e-6) return 18;
      return Math.log2(mapPx / worldPx / fraction);
    };
    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    const latFraction = (latRad(ne.lat()) - latRad(sw.lat())) / Math.PI;
    let lngDiff = ne.lng() - sw.lng();
    if (lngDiff < 0) lngDiff += 360;
    const lngFraction = lngDiff / 360;
    const usableW = Math.max(mapWidth - 2 * padding, 1);
    const usableH = Math.max(mapHeight - 2 * padding, 1);
    const latZoom = zoomFor(usableH, WORLD_DIM, latFraction);
    const lngZoom = zoomFor(usableW, WORLD_DIM, lngFraction);
    return Math.min(latZoom, lngZoom, 18);
  }

  function slowFitBounds(bounds, durationMs, padding, maxZoom) {
    if (!map) return;
    cancelZoomAnimation();
    const mapW = map.getDiv().clientWidth;
    const mapH = map.getDiv().clientHeight;
    let targetZoom = getBoundsZoom(bounds, mapW, mapH, padding);
    if (typeof maxZoom === "number") targetZoom = Math.min(targetZoom, maxZoom);
    const targetCenter = bounds.getCenter();
    const targetLat = targetCenter.lat();
    const targetLng = targetCenter.lng();
    const startCenter = map.getCenter();
    const startLat = startCenter.lat();
    const startLng = startCenter.lng();
    const startZoom = map.getZoom();
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const z = startZoom + (targetZoom - startZoom) * ease;
      const lat = startLat + (targetLat - startLat) * ease;
      const lng = startLng + (targetLng - startLng) * ease;
      if (typeof map.moveCamera === "function") {
        map.moveCamera({ center: { lat, lng }, zoom: z });
      } else {
        map.setCenter({ lat, lng });
        map.setZoom(Math.round(z));
      }
      if (t < 1) {
        zoomAnimationId = requestAnimationFrame(step);
      } else {
        zoomAnimationId = null;
      }
    }
    zoomAnimationId = requestAnimationFrame(step);
  }

  function radiusKmToZoom(answer, radiusKm) {
    const viewportPx = Math.max(map.getDiv().clientWidth, map.getDiv().clientHeight, 1);
    const cosLat = Math.cos(answer.lat * Math.PI / 180);
    const metersPerPixel = (2 * radiusKm * 1000) / viewportPx;
    return Math.log2((156543.03392 * Math.max(cosLat, 0.05)) / metersPerPixel);
  }

  function slowZoomToRadius(answer, radiusKm, durationMs) {
    if (!map) return;
    cancelZoomAnimation();

    const targetZoom = radiusKmToZoom(answer, radiusKm);
    const startCenter = map.getCenter();
    const startLat = startCenter.lat();
    const startLng = startCenter.lng();
    const startZoom = map.getZoom();

    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const z = startZoom + (targetZoom - startZoom) * ease;
      const lat = startLat + (answer.lat - startLat) * ease;
      const lng = startLng + (answer.lng - startLng) * ease;

      if (typeof map.moveCamera === "function") {
        map.moveCamera({ center: { lat, lng }, zoom: z });
      } else {
        map.setCenter({ lat, lng });
        map.setZoom(Math.round(z));
      }

      if (t < 1) {
        zoomAnimationId = requestAnimationFrame(step);
      } else {
        zoomAnimationId = null;
      }
    }

    zoomAnimationId = requestAnimationFrame(step);
  }

  function cancelZoomAnimation() {
    if (zoomAnimationId !== null) {
      cancelAnimationFrame(zoomAnimationId);
      zoomAnimationId = null;
    }
  }

  function showWarningCircle(answer, radiusKm, color) {
    if (!map) return null;
    const stroke = color || "#ef4444";
    const circle = new google.maps.Circle({
      map,
      center: { lat: answer.lat, lng: answer.lng },
      radius: radiusKm * 1000,
      strokeColor: stroke,
      strokeOpacity: 0.95,
      strokeWeight: 2,
      fillColor: stroke,
      fillOpacity: 0.12,
      clickable: false,
    });
    let on = true;
    const blinkId = setInterval(() => {
      on = !on;
      circle.setOptions({
        strokeOpacity: on ? 0.95 : 0.25,
        fillOpacity: on ? 0.12 : 0.03,
      });
    }, 500);
    const ref = { circle, blinkId };
    warningCircles.push(ref);
    return ref;
  }

  function removeWarningCircle(ref) {
    if (!ref) return;
    const idx = warningCircles.indexOf(ref);
    if (idx >= 0) warningCircles.splice(idx, 1);
    clearInterval(ref.blinkId);
    ref.circle.setMap(null);
  }

  function clearWarningCircles() {
    warningCircles.forEach(({ circle, blinkId }) => {
      clearInterval(blinkId);
      circle.setMap(null);
    });
    warningCircles = [];
  }

  function distanceKm(a, b) {
    const p1 = new google.maps.LatLng(a.lat, a.lng);
    const p2 = new google.maps.LatLng(b.lat, b.lng);
    return google.maps.geometry.spherical.computeDistanceBetween(p1, p2) / 1000;
  }

  return {
    initMap,
    setClickHandler,
    enableClicks,
    clearResult,
    showResult,
    recenterWorld,
    zoomToHint,
    slowZoomToRadius,
    showWarningCircle,
    removeWarningCircle,
    clearWarningCircles,
    distanceKm,
  };
})();
