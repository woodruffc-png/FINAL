(() => {
  const container = document.querySelector("#contact-map");
  const status = document.querySelector("#contact-map-status");

  if (!window.maplibregl) {
    status.textContent = "The interactive map is unavailable. Use the address below for directions.";
    return;
  }

  const location = [-75.3823707, 40.6210861];
  const address = "519 Main Street, Bethlehem, PA 18018";
  const theme = {
    land: "#e9e2cf",
    residential: "#e2dac4",
    park: "#cfd8bb",
    water: "#b9c9cc",
    building: "#ddd5bf",
    buildingOutline: "#c9bea6",
    roadMinor: "#fffdf7",
    roadMajor: "#e3c9cf",
    roadCasing: "#cbb3b0",
    highway: "#c69b95",
    rail: "#c8b7ab",
    boundary: "#a99084",
    label: "#4d0e2c",
    labelSoft: "#78666b",
    halo: "#e9e2cf"
  };

  const map = new maplibregl.Map({
    container,
    style: "https://tiles.openfreemap.org/styles/positron",
    center: location,
    zoom: 16,
    attributionControl: { compact: true }
  });

  map.scrollZoom.disable();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  let styleLoaded = false;
  const setPaint = (id, property, value) => {
    if (map.getLayer(id)) {
      map.setPaintProperty(id, property, value);
    }
  };

  map.on("style.load", () => {
    styleLoaded = true;
    status.hidden = true;

    setPaint("background", "background-color", theme.land);
    setPaint("landuse_residential", "fill-color", theme.residential);
    setPaint("park", "fill-color", theme.park);
    setPaint("landcover_wood", "fill-color", theme.park);
    setPaint("water", "fill-color", theme.water);
    setPaint("waterway", "line-color", theme.water);
    setPaint("building", "fill-color", theme.building);
    setPaint("building", "fill-outline-color", theme.buildingOutline);
    setPaint("aeroway-area", "fill-color", theme.residential);

    for (const layer of map.getStyle().layers) {
      if (layer.type === "line") {
        if (layer.id.includes("casing")) {
          setPaint(layer.id, "line-color", theme.roadCasing);
        } else if (layer.id.includes("motorway")) {
          setPaint(layer.id, "line-color", theme.highway);
        } else if (layer.id.includes("major")) {
          setPaint(layer.id, "line-color", theme.roadMajor);
        } else if (/minor|path|pier/.test(layer.id)) {
          setPaint(layer.id, "line-color", theme.roadMinor);
        } else if (layer.id.includes("railway")) {
          setPaint(layer.id, "line-color", theme.rail);
        } else if (layer.id.includes("boundary")) {
          setPaint(layer.id, "line-color", theme.boundary);
        }
      }

      if (layer.type === "symbol" && layer.paint && "text-color" in layer.paint) {
        const labelColor = /highway|water/.test(layer.id) ? theme.labelSoft : theme.label;
        setPaint(layer.id, "text-color", labelColor);
        setPaint(layer.id, "text-halo-color", theme.halo);
      }
    }
  });

  map.on("error", (event) => {
    console.error("MapLibre error:", event.error);
    if (!styleLoaded) {
      status.textContent = "The interactive map could not load. Use the address below for directions.";
    }
  });

  const popupContent = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = "The Wine Seller";
  const addressText = document.createElement("p");
  addressText.textContent = address;
  const directions = document.createElement("a");
  directions.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  directions.target = "_blank";
  directions.rel = "noopener";
  directions.textContent = "Get directions";
  popupContent.append(title, addressText, directions);

  const markerElement = document.createElement("button");
  markerElement.type = "button";
  markerElement.className = "contact-map-marker";
  markerElement.setAttribute("aria-label", "Show The Wine Seller address");
  const markerIcon = document.createElement("img");
  markerIcon.src = "images/studio-location-pin.svg";
  markerIcon.alt = "";
  markerElement.append(markerIcon);

  new maplibregl.Marker({ element: markerElement, anchor: "bottom" })
    .setLngLat(location)
    .setPopup(new maplibregl.Popup({ offset: 48 }).setDOMContent(popupContent))
    .addTo(map);

  new ResizeObserver(() => map.resize()).observe(container);
})();
