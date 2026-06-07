const MapView = (() => {
  let map = null;
  let markers = [];
  let polyline = null;
  let warningCircle = null;
  let warningBlinkId = null;
  let clickHandler = null;
  let clickEnabled = false;

  const LIGHT_STYLE = [
    { elementType: "geometry", stylers: [{ color: "#f6f7f9" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
    { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
    { featureType: "administrative.neighborhood", stylers: [{ visibility: "off" }] },
    { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#cbd5e1" }] },
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#e5e7eb" }] },
    { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
    { featureType: "landscape", stylers: [{ color: "#fafafa" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#dbeafe" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  ];

  function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
      center: { lat: 20, lng: 0 },
      zoom: 2,
      minZoom: 2,
      gestureHandling: "greedy",
      clickableIcons: false,
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeId: "roadmap",
      styles: LIGHT_STYLE,
      backgroundColor: "#f6f7f9",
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
    markers.forEach((m) => m.setMap(null));
    markers = [];
    if (polyline) {
      polyline.setMap(null);
      polyline = null;
    }
    clearWarningCircle();
  }

  function showResult(guess, answer) {
    clearResult();

    markers.push(new google.maps.Marker({
      position: { lat: guess.lat, lng: guess.lng },
      map,
      title: "あなたのタップ",
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#ef4444",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
    }));

    markers.push(new google.maps.Marker({
      position: { lat: answer.lat, lng: answer.lng },
      map,
      title: answer.name,
      label: { text: answer.name, color: "#0f172a", fontSize: "13px", fontWeight: "700" },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: "#0f172a",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
        labelOrigin: new google.maps.Point(0, -2.5),
      },
    }));

    polyline = new google.maps.Polyline({
      path: [
        { lat: guess.lat, lng: guess.lng },
        { lat: answer.lat, lng: answer.lng },
      ],
      map,
      geodesic: true,
      strokeColor: "#0f172a",
      strokeOpacity: 0.85,
      strokeWeight: 2.5,
    });

    const bounds = new google.maps.LatLngBounds();
    bounds.extend({ lat: guess.lat, lng: guess.lng });
    bounds.extend({ lat: answer.lat, lng: answer.lng });
    map.fitBounds(bounds, 80);
  }

  function recenterWorld() {
    if (!map) return;
    map.setCenter({ lat: 20, lng: 0 });
    map.setZoom(2);
  }

  function zoomToHint(answer, radiusKm) {
    if (!map) return;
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

  function showWarningCircle(center, radiusKm) {
    clearWarningCircle();
    warningCircle = new google.maps.Circle({
      map,
      center: { lat: center.lat, lng: center.lng },
      radius: radiusKm * 1000,
      strokeColor: "#ef4444",
      strokeOpacity: 0.95,
      strokeWeight: 2,
      fillColor: "#ef4444",
      fillOpacity: 0.14,
      clickable: false,
    });
    let on = true;
    warningBlinkId = setInterval(() => {
      on = !on;
      if (!warningCircle) return;
      warningCircle.setOptions({
        strokeOpacity: on ? 0.95 : 0.25,
        fillOpacity: on ? 0.14 : 0.04,
      });
    }, 500);
  }

  function clearWarningCircle() {
    if (warningBlinkId !== null) {
      clearInterval(warningBlinkId);
      warningBlinkId = null;
    }
    if (warningCircle) {
      warningCircle.setMap(null);
      warningCircle = null;
    }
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
    showWarningCircle,
    clearWarningCircle,
    distanceKm,
  };
})();
