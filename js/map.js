const MapView = (() => {
  let map = null;
  let markers = [];
  let polyline = null;
  let clickHandler = null;
  let clickEnabled = false;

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
      styles: [
        { elementType: "geometry", stylers: [{ color: "#1f2933" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#1f2933" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
        { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#4b5563" }] },
        { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
        { featureType: "administrative.neighborhood", stylers: [{ visibility: "off" }] },
        { featureType: "poi", stylers: [{ visibility: "off" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#374151" }] },
        { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
        { featureType: "transit", stylers: [{ visibility: "off" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f1722" }] },
        { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
      ],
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
        fillColor: "#dc2626",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
    }));

    markers.push(new google.maps.Marker({
      position: { lat: answer.lat, lng: answer.lng },
      map,
      title: answer.name,
      label: { text: answer.name, color: "#fbbf24", fontSize: "13px", fontWeight: "700" },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: "#fbbf24",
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
      strokeColor: "#fbbf24",
      strokeOpacity: 0.9,
      strokeWeight: 3,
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

  function zoomToHint(center, radiusKm) {
    if (!map) return;
    const latDeg = radiusKm / 111;
    const cosLat = Math.cos(center.lat * Math.PI / 180);
    const lngDeg = radiusKm / (111 * Math.max(cosLat, 0.05));
    const bounds = new google.maps.LatLngBounds(
      { lat: center.lat - latDeg, lng: center.lng - lngDeg },
      { lat: center.lat + latDeg, lng: center.lng + lngDeg },
    );
    map.fitBounds(bounds, 24);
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
    distanceKm,
  };
})();
