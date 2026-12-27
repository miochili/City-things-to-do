// Interaktive Karte: eigene Vektorkacheln aus karte/, gezeichnet mit MapLibre GL. Es gibt nur ein Kartenfenster,
// das zwischen den Seiten umzieht (große Karte, Ortsseite, Spaziergang, Ausflüge).
const Karte = (() => {
  const box = document.createElement("div");
  box.className = "mapbox";
  let map = null, city = "", dark = false, view = null, loading = null, onPick = null, onMove = null;
  const chunks = new Map();
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const isDark = () => document.documentElement.dataset.theme !== "light";

  // Farbe und Zeichen je Art von Ort
  const KIND = {
    kirche: ["#96560f", "M12 2v6M9.5 4.5h5M5 21v-8l7-5 7 5v8zM10 21v-4h4v4"], burg: ["#6d5a43", "M4 21V6h3v3h3V6h4v3h3V6h3v15zM10 21v-5h4v5"],
    kunst: ["#7b3fa3", "M3 9l9-5 9 5zM5 20h14M6.5 9v8M12 9v8M17.5 9v8"], gaudi: ["#b0368c", "M12 3l2.6 5.8 6.4.7-4.8 4.2 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.5l6.4-.7z"],
    lokal: ["#c8291a", "M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 2-2.500 5-2.500 8H17v10z"], platz: ["#d2670a", "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M10 20v-6h4v6"],
    blick: ["#0a6f9e", "M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12zM12 9.500a2.500 2.500 0 1 0 .01 0z"], natur: ["#2c7a3c", "M12 21v-7M12 14c-5 0-7-3-6-6 0-3 3-5 6-5s6 2 6 5c1 3-1 6-6 6z"],
    abend: ["#4a3aa7", "M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"], unter: ["#46505c", "M3 21h4v-4h4v-4h4V9h4V5h3"], familie: ["#0d8577", "M12 7.500a2.500 2.500 0 1 0-.01 0zM6 21c0-7 2-10 6-10s6 3 6 10"], ausflug: ["#07506b", "M6 21V4h12l-3 4 3 4H6"]
  };
  const ORDER = ["abend", "lokal", "gaudi", "unter", "burg", "kirche", "kunst", "natur", "blick", "platz", "familie"];
  const kind = p => ORDER.find(k => p[1].split(" ").includes(k)) || "platz";

  function icon(k, saved) {
    const s = 72, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = s;
    g.beginPath(); g.arc(36, 36, 31, 0, 7); g.fillStyle = saved ? "#ffd94a" : "#fff"; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 6; g.shadowOffsetY = 1; g.fill();
    g.shadowColor = "transparent";
    g.beginPath(); g.arc(36, 36, saved ? 25 : 27.5, 0, 7); g.fillStyle = KIND[k][0]; g.fill();
    g.translate(19, 19); g.scale(1.42, 1.42); g.strokeStyle = "#fff"; g.lineWidth = 2; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(KIND[k][1]));
    return c.getContext("2d").getImageData(0, 0, s, s);
  }
  function number(n) {
    const s = 72, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = s;
    g.beginPath(); g.arc(36, 36, 31, 0, 7); g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 6; g.fill(); g.shadowColor = "transparent";
    g.beginPath(); g.arc(36, 36, 27.5, 0, 7); g.fillStyle = "#c8291a"; g.fill();
    g.fillStyle = "#fff"; g.font = "700 33px Figtree,system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 36, 38);
    return g.getImageData(0, 0, s, s);
  }

  function house() { // Unterkunft
    const s = 80, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = s;
    g.beginPath(); g.arc(40, 40, 34, 0, 7); g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 7; g.fill(); g.shadowColor = "transparent";
    g.beginPath(); g.arc(40, 40, 30, 0, 7); g.fillStyle = "#14252c"; g.fill();
    g.translate(20, 19); g.scale(1.68, 1.68); g.strokeStyle = "#ffd94a"; g.lineWidth = 2.2; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D("M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5"));
    return g.getImageData(0, 0, s, s);
  }
  function metro() {
    const s = 64, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = s;
    g.fillStyle = "#12587f"; g.beginPath(); g.roundRect(4, 4, 56, 56, 14); g.fill();
    g.fillStyle = "#fff"; g.font = "700 40px system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("M", 32, 35);
    return g.getImageData(0, 0, s, s);
  }

  async function tile(params) { // karte://n/13/4419/3076
    const [c, z, x, y] = params.url.slice(8).split("/").map((v, i) => i ? +v : v);
    const part = z < 9 ? "r" : z < 11 ? "r" + (x >> (z - 6)) + "-" + (y >> (z - 6)) : z < 13 ? "11" : (x >> (z - 13)) + "-" + (y >> (z - 13)), id = c + "-" + part;
    if (!KARTENTEILE[c].split(" ").includes(part)) return { data: new ArrayBuffer(0) };
    if (!chunks.has(id)) {
      const job = fetch(`karte/${id}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
      job.catch(() => chunks.delete(id)); // beim nächsten Mal erneut versuchen
      chunks.set(id, job);
    }
    const t = (await chunks.get(id))[`${z}/${x}/${y}`];
    if (!t) return { data: new ArrayBuffer(0) };
    const bytes = Uint8Array.from(atob(t), s => s.charCodeAt(0));
    return { data: await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() };
  }

  const BOX = { n: [14.045, 40.775, 14.40, 40.915], b: [2.03, 41.33, 2.24, 41.46] }, REG = { n: [12.6, 39.8, 16.2, 41.7], b: [0, 40.4, 5, 43] };
  const c1 = () => city === "neapel" ? "n" : "b";

  function style() {
    const D = dark, c = c1();
    const P = D ? { land: "#0e0e10", water: "#142a35", park: "#15241a", wood: "#122017", farm: "#161b14", sand: "#2a2618", plaza: "#19191c", inst: "#141416", haus: "#1b1b1e", hausl: "#29292d", road: "#38383d", big: "#66593a", main: "#514a3a", casing: "#08080a", foot: "#4c4c52", rail: "#5c5c63", text: "#ededf0", soft: "#a2a2a9", halo: "#000000", wtext: "#7fa9bb" }
      : { land: "#f4f2ec", water: "#a9d3e4", park: "#cfe6c1", wood: "#c3deb4", farm: "#e6ecd3", sand: "#f5e6b9", plaza: "#ebe5d8", inst: "#ece7e2", haus: "#e3dccf", hausl: "#d3cabb", road: "#ffffff", big: "#fbd27c", main: "#fde7ad", casing: "#d9d2c5", foot: "#c9b79c", rail: "#a9a39b", text: "#33434a", soft: "#6c7b80", halo: "#fffdf8", wtext: "#2f7391" };
    const F = ["Figtree"], B = ["Bold", "Figtree"], z = (...a) => ["interpolate", ["exponential", 1.5], ["zoom"], ...a], k = (...v) => ["in", ["get", "k"], ["literal", v]];
    const src = { tiles: [`karte://${c}/{z}/{x}/{y}`], type: "vector" };
    const road = (id, f, col, w, min, extra = {}) => ({ id, type: "line", source: "s", "source-layer": "strasse", minzoom: min, filter: f, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": col, "line-width": w, ...extra } });
    const S = (id, layer, more) => ({ id, source: "s", "source-layer": layer, ...more });
    const leer = { type: "geojson", data: { type: "FeatureCollection", features: [] } };
    return {
      version: 8,
      sources: {
        r: { ...src, minzoom: 5, maxzoom: 10, bounds: REG[c], attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>, <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a>' },
        s: { ...src, minzoom: 11, maxzoom: 14, bounds: BOX[c] },
        orte: { ...leer, cluster: true, clusterRadius: 38, clusterMaxZoom: 14 }, weg: leer, stopps: leer, wahl: leer, haus: leer, alltag: leer
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": P.land } },
        { id: "rwasser", type: "fill", source: "r", "source-layer": "rwasser", paint: { "fill-color": P.water } },
        { id: "rweg", type: "line", source: "r", "source-layer": "rweg", filter: ["!=", ["get", "k"], 9], paint: { "line-color": ["match", ["get", "k"], 1, P.big, D ? P.road : P.casing], "line-width": z(7, .5, 11, 2) } },
        { id: "rbahn", type: "line", source: "r", "source-layer": "rweg", maxzoom: 11, filter: ["==", ["get", "k"], 9], paint: { "line-color": P.rail, "line-width": 1, "line-dasharray": [4, 2] } },
        S("land", "land", { type: "fill", minzoom: 11, paint: { "fill-color": P.land } }),
        S("gruen", "gruen", { type: "fill", minzoom: 11, paint: { "fill-color": ["match", ["get", "k"], 1, P.park, 2, P.park, 3, P.wood, 4, P.farm, 5, P.sand, 6, P.plaza, P.inst] } }),
        S("river", "river", { type: "line", minzoom: 12, paint: { "line-color": P.water, "line-width": 1.5 } }),
        S("water", "water", { type: "fill", minzoom: 11, paint: { "fill-color": P.water } }),
        S("haus", "haus", { type: "fill", minzoom: 14, paint: { "fill-color": P.haus, "fill-outline-color": P.hausl, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 14.6, 1] } }),
        road("treppe", k(7), P.foot, z(14, .6, 18, 3), 14.5, { "line-dasharray": [1, 1.2] }),
        road("k5", k(5, 6, 8), P.casing, z(13, .8, 18, 15), 14), road("k3", k(3, 4), P.casing, z(12, 1.4, 18, 21), 12.500), road("k1", k(1, 2), P.casing, z(11, 1.6, 18, 27), 11),
        road("w5", k(5, 8), P.road, z(13, .5, 18, 12.500), 13), road("w6", k(6), D ? "#333338" : "#fbf6ec", z(13, .5, 18, 12.500), 13), road("w3", k(3, 4), P.road, z(11, .6, 18, 18), 11), road("w1", k(1, 2), ["match", ["get", "k"], 1, P.big, P.main], z(11, 1, 18, 23), 11),
        S("bahn", "bahn", { type: "line", minzoom: 12, filter: k("t"), paint: { "line-color": P.rail, "line-width": z(12, .6, 17, 2.500), "line-dasharray": [5, 2.500] } }),
        { id: "weg0", type: "line", source: "weg", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": D ? "#000" : "#fff", "line-width": z(11, 5, 17, 12) } },
        { id: "weg1", type: "line", source: "weg", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#d8301f", "line-width": z(11, 3, 17, 7) } },
        S("strn", "strasse", { type: "symbol", minzoom: 14, filter: ["has", "n"], layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": F, "text-size": z(14, 11, 18, 14), "symbol-spacing": 320, "text-padding": 6 }, paint: { "text-color": P.soft, "text-halo-color": P.halo, "text-halo-width": 1.4 } }),
        S("halt", "halt", { type: "symbol", minzoom: 13.500, layout: { "icon-image": "metro", "icon-size": .27, "text-field": ["get", "n"], "text-font": F, "text-size": 12, "text-offset": [0, 1], "text-anchor": "top", "text-optional": true }, paint: { "text-color": D ? "#8ec5e6" : "#12587f", "text-halo-color": P.halo, "text-halo-width": 1.4 } }),
        S("ort", "ort", { type: "symbol", minzoom: 12, maxzoom: 15.500, filter: ["!", ["any", ...["Piazz", "Larg", "Quadriv", "Via ", "Trivio", "Plaça ", "Vico"].map(w => ["in", w, ["get", "n"]])]], layout: { "text-field": ["get", "n"], "text-font": B, "text-size": z(12, 11.500, 15, 15), "text-letter-spacing": .04, "text-max-width": 7, "text-padding": 14 }, paint: { "text-color": P.soft, "text-halo-color": P.halo, "text-halo-width": 1.6 } }),
        { id: "stadt", type: "symbol", source: "r", "source-layer": "stadt", maxzoom: 12, layout: { "text-field": ["get", "n"], "text-font": F, "text-size": ["interpolate", ["linear"], ["coalesce", ["get", "p"], 0], 0, 11, 60000, 13, 900000, 18], "symbol-sort-key": ["-", 0, ["coalesce", ["get", "p"], 0]], "text-padding": 8 }, paint: { "text-color": P.soft, "text-halo-color": P.halo, "text-halo-width": 1.5 } },
        { id: "wasser_", type: "circle", source: "alltag", minzoom: 13.500, filter: ["==", ["get", "a"], "wasser"], paint: { "circle-radius": z(13, 2.500, 18, 8), "circle-color": "#2f8fd6", "circle-stroke-width": 1.500, "circle-stroke-color": D ? "#000" : "#fff" } },
        { id: "wc0", type: "circle", source: "alltag", filter: ["==", ["get", "a"], "wc"], paint: { "circle-radius": z(11, 4, 15, 13), "circle-color": D ? "#f5f5f5" : "#14242b", "circle-stroke-width": 2, "circle-stroke-color": D ? "#000" : "#fff" } },
        { id: "wc1", type: "symbol", source: "alltag", minzoom: 14, filter: ["==", ["get", "a"], "wc"], layout: { "text-field": "WC", "text-font": B, "text-size": z(14, 9, 16, 12), "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": D ? "#000" : "#fff" } },
        { id: "gruppe", type: "circle", source: "orte", filter: ["has", "point_count"], paint: { "circle-color": D ? "#f5f5f5" : "#14242b", "circle-radius": ["step", ["get", "point_count"], 17, 10, 21, 30, 26], "circle-stroke-width": 3, "circle-stroke-color": D ? "#000" : "#fff" } },
        { id: "gruppez", type: "symbol", source: "orte", filter: ["has", "point_count"], layout: { "text-field": ["get", "point_count"], "text-font": B, "text-size": 15, "text-allow-overlap": true, "icon-allow-overlap": true }, paint: { "text-color": D ? "#000" : "#fff" } },
        { id: "punkt", type: "symbol", source: "orte", filter: ["!", ["has", "point_count"]], layout: { "icon-image": ["get", "i"], "icon-size": z(11, .4, 16, .56), "icon-allow-overlap": true, "text-field": ["step", ["zoom"], ["case", ["has", "t"], ["get", "n"], ""], 15, ["get", "n"]], "text-font": B, "text-size": 13, "text-anchor": "top", "text-offset": [0, 1.35], "text-optional": true, "text-max-width": 9 }, paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 1.8 } },
        { id: "stopp", type: "symbol", source: "stopps", layout: { "icon-image": ["get", "i"], "icon-size": z(11, .4, 16, .56), "icon-allow-overlap": true, "text-field": ["step", ["zoom"], "", 14.500, ["get", "n"]], "text-font": B, "text-size": 13, "text-anchor": "top", "text-offset": [0, 1.35], "text-optional": true, "text-max-width": 9 }, paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 1.8 } },
        { id: "haus1", type: "symbol", source: "haus", layout: { "icon-image": "haus", "icon-size": .5, "icon-allow-overlap": true, "icon-ignore-placement": true } },
        { id: "wahl0", type: "circle", source: "wahl", paint: { "circle-radius": 27, "circle-color": "#d8301f", "circle-opacity": .22, "circle-stroke-width": 2.500, "circle-stroke-color": "#d8301f" } },
        { id: "wahl1", type: "symbol", source: "wahl", layout: { "icon-image": ["get", "i"], "icon-size": .68, "icon-allow-overlap": true, "text-field": ["get", "n"], "text-font": B, "text-size": 14, "text-anchor": "top", "text-offset": [0, 2.100], "text-optional": true, "text-max-width": 9 }, paint: { "text-color": P.text, "text-halo-color": P.halo, "text-halo-width": 2 } }
      ]
    };
  }

  const fc = features => ({ type: "FeatureCollection", features });
  const point = (k, props) => ({ type: "Feature", geometry: { type: "Point", coordinates: [GEO[k][1], GEO[k][0]] }, properties: { k, ...props } });
  function feature(k) { // Ort oder Ausflugsziel
    const p = CITIES[city].places.find(x => x[0] === k);
    if (p) return point(k, { n: p[2], i: kind(p) + (isPicked(k) ? "+" : "") });
    return point(k, { n: t(CITIES[city].trips.find(x => x[0] === k)[1]), i: "ausflug", t: 1 });
  }
  function draw() { // Inhalt der aktuellen Ansicht in die Karte schreiben
    if (!map?.getSource("orte") || !view) return;
    map.getSource("orte").setData(fc((view.points || []).filter(k => k !== view.sel).map(feature)));
    map.getSource("stopps").setData(fc((view.stops || []).map((k, i) => point(k, { n: feature(k).properties.n, i: "nr" + (i + 1) }))));
    const line = view.line || (view.stops?.length > 1 ? view.stops.map(k => [GEO[k][1], GEO[k][0]]) : null);
    map.getSource("weg").setData(fc(line ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: line } }] : []));
    const f = view.sel && feature(view.sel), nr = view.sel && (view.stops || []).indexOf(view.sel);
    if (f && nr >= 0) f.properties.i = "nr" + (nr + 1);
    map.getSource("wahl").setData(fc(f ? [f] : []));
    const dot = (a, L) => (L || []).map(([y, x]) => ({ type: "Feature", properties: { a }, geometry: { type: "Point", coordinates: [x, y] } }));
    map.getSource("alltag").setData(fc([...dot("wasser", view.alltag?.wasser), ...dot("wc", view.alltag?.wc)]));
    const h = hotel(); // die eingetragene Unterkunft
    map.getSource("haus").setData(fc(h ? [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [h.p[1], h.p[0]] } }] : []));
  }
  function fit(instant) {
    if (view.center) { map.easeTo({ center: [GEO[view.center][1], GEO[view.center][0]], zoom: view.zoom || 15.500, offset: view.offset || [0, 0], duration: 0 }); return; }
    if (view.rahmen) { const r = new maplibregl.LngLatBounds(); for (const [y, x] of view.rahmen) r.extend([x, y]); map.fitBounds(r, { padding: 44, maxZoom: 16.500, animate: false }); return; }
    const L = view.fit || (view.stops?.length ? view.stops : view.points) || [];
    if (!L.length) return;
    const b = new maplibregl.LngLatBounds();
    for (const k of L) b.extend([GEO[k][1], GEO[k][0]]);
    for (const p of view.line || []) b.extend(p);
    if (view.home && hotel() && L.some(k => km("start", k) < 5)) b.extend([GEO.start[1], GEO.start[0]]);
    map.fitBounds(b, { padding: view.pad || { top: 50, bottom: 60, left: 46, right: 46 }, maxZoom: 16, animate: !instant, duration: 700 });
  }
  const setup = () => { map.setStyle(style(), { diff: false }); };

  function library() {
    return loading ||= new Promise((ok, no) => {
      const l = document.createElement("link"), s = document.createElement("script");
      l.rel = "stylesheet"; l.href = "maplibre/maplibre-gl.css"; document.head.append(l);
      s.src = "maplibre/maplibre-gl.js"; s.onload = ok; s.onerror = () => { loading = null; no(Error("Kartenprogramm")); }; document.head.append(s);
    }).then(() => { maplibregl.addProtocol("karte", tile); return Promise.race([Promise.all([document.fonts.load("400 24px Figtree"), document.fonts.load("700 24px Figtree")]), new Promise(r => setTimeout(r, 1500))]).catch(() => {}); });
  }

  // Karte in ein Element der Seite setzen. v: { points, stops, line, sel, center, zoom, fit, live, pick, move }
  async function show(slot, v) {
    const same = view && slot.contains(box) && city === v.city;
    view = v; onPick = v.pick; onMove = v.move;
    slot.append(box);
    box.classList.toggle("still", !v.live);
    try {
      await library();
      if (view !== v) return; // inzwischen wurde eine andere Seite geöffnet
      const c = v.city, first = !map;
      if (first) {
        city = c; dark = isDark();
        map = new maplibregl.Map({ container: box, style: style(), attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxZoom: 18.500, minZoom: 6, locale: { "GeolocateControl.FindMyLocation": T("here"), "GeolocateControl.LocationNotAvailable": T("noPlace") }, center: [GEO[c === "neapel" ? "duomo" : "b-catedral"][1], GEO[c === "neapel" ? "duomo" : "b-catedral"][0]], zoom: 12, fadeDuration: 150, renderWorldCopies: false });
        map.touchZoomRotate.disableRotation();
        map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        const me = new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, fitBoundsOptions: { maxZoom: 16 }, trackUserLocation: true });
        map.addControl(me, "bottom-right");
        box.querySelector(".maplibregl-ctrl-geolocate")?.setAttribute("aria-label", T("here"));
        me.on("error", () => toast(T("noPlace")));
        me.on("outofmaxbounds", () => toast(T("farAway").replace("{}", t(CITIES[city].name))));
        const image = id => {
          if (map.hasImage(id)) return;
          if (id === "metro") map.addImage(id, metro());
          else if (id === "haus") map.addImage(id, house());
          else if (id.startsWith("nr")) map.addImage(id, number(id.slice(2)));
          else if (KIND[id.replace("+", "")]) map.addImage(id, icon(id.replace("+", ""), id.endsWith("+")));
        };
        map.on("styleimagemissing", e => image(e.id));
        map.on("style.load", () => { for (const id of ["metro", "haus", ...Object.keys(KIND), ...Object.keys(KIND).map(k => k + "+"), ...[...Array(20)].map((_, i) => "nr" + (i + 1))]) image(id); draw(); });
        map.on("click", async e => {
          if (!view?.live) return;
          const r = 10, layers = ["wahl1", "stopp", "punkt", "gruppe"]; // erst genau getroffen, sonst knapp daneben
          const hit = map.queryRenderedFeatures(e.point, { layers })[0] || map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers })[0];
          if (hit?.layer.id === "gruppe") {
            const zoom = await map.getSource("orte").getClusterExpansionZoom(hit.properties.cluster_id);
            map.easeTo({ center: hit.geometry.coordinates, zoom: Math.min(zoom + .4, 17) });
          } else onPick?.(hit ? hit.properties.k : null);
        });
        for (const l of ["punkt", "stopp", "gruppe"]) { map.on("mouseenter", l, () => { map.getCanvas().style.cursor = "pointer"; }); map.on("mouseleave", l, () => { map.getCanvas().style.cursor = ""; }); }
        map.on("moveend", () => onMove?.());
        const theme = () => { if (map && isDark() !== dark) { dark = !dark; setup(); } };
        new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        window.addEventListener("resize", () => map.resize());
      } else if (city !== c) { city = c; map.setMaxBounds(null); setup(); }
      const R = REG[c1()];
      map.setMaxBounds([[R[0], R[1]], [R[2], R[3]]]);
      map.getCanvas().setAttribute("aria-label", T("hMap"));
      for (const [cl, x] of [["zoom-in", "zoomIn"], ["zoom-out", "zoomOut"], ["geolocate", "here"]]) box.querySelector(`.maplibregl-ctrl-${cl}`)?.setAttribute("aria-label", T(x));
      for (const h of ["dragPan", "scrollZoom", "touchZoomRotate", "doubleClickZoom", "keyboard"]) map[h][v.live ? "enable" : "disable"]();
      if (v.live) map.touchZoomRotate.disableRotation();
      box.querySelector("canvas").tabIndex = v.live ? 0 : -1;
      map.resize();
      draw();
      if (!v.keep) fit(!same);
      box.classList.add("ready");
    } catch (e) {
      console.warn("Karte:", e);
      box.innerHTML = `<p class="nomap">${T("noMap")}</p>`; map = null;
    }
  }
  return {
    show, kind, color: k => KIND[k][0],
    update(v) { Object.assign(view, v); draw(); if (v.refit) fit(); },
    fly(k, zoom) { map?.easeTo({ center: [GEO[k][1], GEO[k][0]], zoom: Math.max(map.getZoom(), zoom || 15.200), duration: 600, offset: view?.offset || [0, 0] }); },
    inView: k => { if (!map) return false; const b = map.getBounds(); return b.contains([GEO[k][1], GEO[k][0]]); },
    center: () => { const c = map?.getCenter(); return c ? [c.lat, c.lng] : null; },
    park() { view = null; box.remove(); }, // vor einem Seitenwechsel aus der Seite nehmen
    get map() { return map; }, get view() { return view; }
  };
})();
