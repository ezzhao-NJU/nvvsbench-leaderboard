const svgNamespace = "http://www.w3.org/2000/svg";
const mapUrl = new URL("./assets/visitor-world.json", import.meta.url);
const number = new Intl.NumberFormat("en");
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const region = new Intl.DisplayNames("en", { type: "region" });
const dayLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const timeLabel = new Intl.DateTimeFormat("en", {
  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC",
});

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
  return element;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Visitor map service is unavailable");
  return response.json();
}

const isCount = (value) => Number.isSafeInteger(value) && value >= 0;

async function fetchVisits(visitsUrl) {
  const data = await fetchJson(visitsUrl, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!isCount(data?.total) || !isCount(data.last30Days) || !Array.isArray(data.countries)) {
    throw new Error("Visitor statistics are invalid");
  }
  const countries = data.countries.filter((entry) =>
    typeof entry?.code === "string" && /^[A-Z]{2}$/.test(entry.code) &&
    entry.code !== "ZZ" && isCount(entry.count) && entry.count > 0
  );
  const recentDays = Array.isArray(data.recentDays) ? data.recentDays.filter((entry) =>
    typeof entry?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
    !Number.isNaN(Date.parse(entry.date)) && isCount(entry.count)
  ) : [];
  return { ...data, countries, recentDays };
}

function buildAtlas(container) {
  container.innerHTML = `
    <div class="visitor-atlas__toolbar">
      <h3>Visitor locations</h3>
      <div class="visitor-atlas__period" role="group" aria-label="Visitor statistics period">
        <button type="button" data-period="all" aria-pressed="true" disabled>All time</button>
        <button type="button" data-period="recent" aria-pressed="false" disabled>Last 30 days</button>
      </div>
    </div>
    <div class="visitor-atlas__body">
      <div class="visitor-atlas__map-area">
        <div class="visitor-atlas__viewport"></div>
        <div class="visitor-atlas__caption">
          <span class="visitor-atlas__legend"><i></i><i></i><i></i> Larger bubbles indicate more visits</span>
          <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Natural Earth</a>
        </div>
      </div>
      <div class="visitor-atlas__aside">
        <div class="visitor-atlas__ranking">
          <h4>Top countries / regions</h4>
          <div class="visitor-atlas__entries"><p class="visitor-atlas__empty">Loading visitor data…</p></div>
        </div>
        <div class="visitor-atlas__trend" hidden></div>
      </div>
    </div>`;
  return {
    viewport: container.querySelector(".visitor-atlas__viewport"),
    legend: container.querySelector(".visitor-atlas__legend"),
    entries: container.querySelector(".visitor-atlas__entries"),
    trend: container.querySelector(".visitor-atlas__trend"),
    controls: [...container.querySelectorAll("[data-period]")],
  };
}

function createMap(viewport, geometry) {
  const { width, height, land } = geometry;
  const svg = svgElement("svg", {
    class: "visitor-atlas__svg",
    viewBox: `0 0 ${width} ${height}`,
    role: "group",
    "aria-label": "World map showing leaderboard visits",
  });
  const defs = svgElement("defs");
  const clip = svgElement("clipPath", { id: "visitor-land-mask" });
  for (const path of land) {
    clip.append(svgElement("path", { d: path, "clip-rule": "evenodd" }));
  }
  const pattern = svgElement("pattern", { id: "visitor-land-dots", width: 6, height: 6, patternUnits: "userSpaceOnUse" });
  pattern.append(svgElement("circle", { cx: 3, cy: 3, r: 1.25, class: "visitor-atlas__land-dot" }));
  defs.append(clip, pattern);
  const landDots = svgElement("rect", {
    width, height, fill: "url(#visitor-land-dots)", "clip-path": "url(#visitor-land-mask)", "aria-hidden": "true",
  });
  const layer = svgElement("g");
  svg.append(defs, landDots, layer);
  const tooltip = element("span", "visitor-atlas__tooltip");
  tooltip.hidden = true;
  tooltip.setAttribute("aria-hidden", "true");
  viewport.replaceChildren(svg, tooltip);

  const markerIndex = new Map();
  let active;
  let selected;
  function select(code) {
    for (const key of [selected, code]) {
      const entry = markerIndex.get(key);
      if (!entry) continue;
      const pressed = String(key === code);
      entry.marker.setAttribute("aria-pressed", pressed);
      entry.row?.setAttribute("aria-pressed", pressed);
    }
    selected = code;
    if (code) showTooltip(code);
    else hideTooltip();
  }
  function hideTooltip(code) {
    if (code && active !== code) return;
    markerIndex.get(active)?.marker.classList.remove("visitor-atlas__marker--active");
    active = undefined;
    tooltip.hidden = true;
  }
  function showTooltip(code) {
    const markerData = markerIndex.get(code);
    if (!markerData) return;
    const { x, y, marker, label } = markerData;
    hideTooltip();
    active = code;
    marker.classList.add("visitor-atlas__marker--active");
    tooltip.textContent = label;
    tooltip.style.left = `${100 * x / width}%`;
    tooltip.style.top = `${100 * y / height}%`;
    tooltip.dataset.align = x < width * 0.22 ? "start" : x > width * 0.78 ? "end" : "center";
    tooltip.dataset.below = String(y < height * 0.21);
    tooltip.hidden = false;
  }
  viewport.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".visitor-atlas__marker")) select(null);
  });
  return { geometry, layer, markerIndex, showTooltip, hideTooltip, select, viewport };
}

function renderMarkers(map, countries) {
  const { anchors } = map.geometry;
  const mapped = countries.filter(({ code }) => Object.hasOwn(anchors, code));
  map.select(null);
  map.layer.replaceChildren();
  map.markerIndex.clear();
  if (!mapped.length) return;
  const maxCount = Math.max(...mapped.map(({ count }) => count));
  for (const { code, count } of mapped) {
    const [x, y] = anchors[code];
    const radius = 3 + 10 * Math.sqrt(count / maxCount);
    const label = `${region.of(code)} · ${number.format(count)} ${count === 1 ? "visit" : "visits"}`;
    const marker = svgElement("g", {
      class: "visitor-atlas__marker",
      transform: `translate(${x} ${y})`,
      tabindex: "0",
      role: "button",
      "aria-pressed": "false",
      "aria-label": label,
    });
    const dot = svgElement("g", { class: "visitor-atlas__bubble" });
    dot.append(
      svgElement("circle", { class: "visitor-atlas__ring", r: radius + 4 }),
      svgElement("circle", { class: "visitor-atlas__halo", r: radius }),
      svgElement("circle", { class: "visitor-atlas__core", r: Math.max(2.2, radius * 0.45) }),
    );
    marker.append(svgElement("circle", { r: Math.max(9, radius + 4), fill: "transparent" }), dot);
    map.markerIndex.set(code, { x, y, marker, label });
    marker.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") map.showTooltip(code);
    });
    marker.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch" && document.activeElement !== marker) map.hideTooltip(code);
    });
    marker.addEventListener("click", () => map.select(code));
    marker.addEventListener("focus", () => map.showTooltip(code));
    marker.addEventListener("blur", () => map.hideTooltip(code));
    marker.addEventListener("keydown", (event) => {
      if (event.key === "Escape") map.select(null);
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        map.select(code);
      }
    });
    map.layer.append(marker);
  }
}

function renderRankings(container, map, countries, total, scope) {
  if (!countries.length) {
    const message = total
      ? "These visits do not have country or region data."
      : scope === "recent" ? "No visits recorded in the last 30 days." : "No visits recorded yet.";
    container.replaceChildren(element("p", "visitor-atlas__empty", message));
    return;
  }
  const list = element("ol", "visitor-atlas__countries");
  for (const [index, { code, count }] of countries.slice(0, 6).entries()) {
    const item = element("li");
    const mapped = map?.markerIndex.has(code);
    const row = element(mapped ? "button" : "div", "visitor-atlas__country");
    const country = region.of(code);
    row.append(element("span", "visitor-atlas__rank", String(index + 1)));
    row.append(element("span", "visitor-atlas__country-name", country));
    row.append(element("strong", "visitor-atlas__country-count", number.format(count)));
    row.append(element("span", "visitor-atlas__percent", percent.format(total ? count / total : 0)));
    const track = element("span", "visitor-atlas__share");
    track.setAttribute("aria-hidden", "true");
    const fill = element("i");
    fill.style.width = `${Math.min(100, total ? count / total * 100 : 0)}%`;
    track.append(fill);
    row.append(track);
    if (mapped) {
      row.type = "button";
      map.markerIndex.get(code).row = row;
      row.setAttribute("aria-pressed", "false");
      row.setAttribute("aria-label", `${country}, ${number.format(count)} visits, ${percent.format(total ? count / total : 0)} of the displayed period. Show on map.`);
      row.addEventListener("click", () => {
        map.viewport.scrollIntoView({ block: "nearest" });
        map.select(code);
      });
      row.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") map.showTooltip(code);
      });
      row.addEventListener("pointerleave", () => {
        if (document.activeElement !== row) map.hideTooltip(code);
      });
      row.addEventListener("focus", () => map.showTooltip(code));
      row.addEventListener("blur", () => map.hideTooltip(code));
      row.addEventListener("keydown", (event) => {
        if (event.key === "Escape") map.select(null);
      });
    }
    item.append(row);
    list.append(item);
  }
  container.replaceChildren(list);
}

function renderTrend(container, visits) {
  const day = 86_400_000;
  const daily = [...visits.recentDays].sort((a, b) => a.date.localeCompare(b.date));
  if (!daily.length) return;
  const updated = new Date(visits.updatedAt ?? NaN);
  const end = Number.isNaN(updated.getTime())
    ? Date.parse(daily.at(-1).date)
    : Date.parse(updated.toISOString().slice(0, 10));
  const start = end - 29 * day;
  const points = daily.filter(({ date }) => Date.parse(date) >= start && Date.parse(date) <= end);
  if (!points.length) return;

  const header = element("div", "visitor-atlas__trend-heading");
  const readout = element("span", "visitor-atlas__trend-value", "Last 30 days");
  header.append(element("h4", null, "Daily visits"), readout);
  const chart = svgElement("svg", {
    class: "visitor-atlas__trend-chart", viewBox: "0 0 300 48", preserveAspectRatio: "none",
    role: "group", "aria-label": "Daily visits over the last 30 days, UTC",
  });
  const max = Math.max(1, ...points.map(({ count }) => count));
  const line = svgElement("path", { class: "visitor-atlas__trend-line" });
  chart.append(line);
  let path = "";
  let previous;
  for (const { date, count } of points) {
    const time = Date.parse(date);
    const x = 5 + (time - start) / day * 10;
    const y = 44 - count / max * 40;
    // Leave unreported days as gaps, including when a single day is isolated.
    path += `${time - previous === day ? "L" : "M"}${x} ${y} `;
    previous = time;
    const label = `${dayLabel.format(time)} · ${number.format(count)} ${count === 1 ? "visit" : "visits"}`;
    const point = svgElement("g", { tabindex: "0", role: "img", "aria-label": label });
    point.append(svgElement("circle", { cx: x, cy: y, r: 1.8 }),
      svgElement("rect", { x: x - 5, y: 0, width: 10, height: 48, fill: "transparent" }));
    const show = () => { readout.textContent = label; };
    const reset = () => { readout.textContent = "Last 30 days"; };
    point.addEventListener("pointerenter", show);
    point.addEventListener("pointerleave", reset);
    point.addEventListener("focus", show);
    point.addEventListener("blur", reset);
    chart.append(point);
  }
  line.setAttribute("d", path.trim());
  const labels = element("div", "visitor-atlas__trend-labels");
  labels.append(element("span", null, dayLabel.format(start)), element("span", null, dayLabel.format(end)));
  container.replaceChildren(header, chart, labels);
  container.hidden = false;
}

function renderScope(view, map, visits, scope) {
  const isRecent = scope === "recent";
  const count = isRecent ? "last30Days" : "count";
  const total = isRecent ? visits.last30Days : visits.total;
  const countries = visits.countries
    .filter((country) => isCount(country[count]) && country[count] > 0)
    .map((country) => ({ code: country.code, count: country[count] }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  view.legend.hidden = !map;
  const lacksBreakdown = isRecent && visits.countries.some((country) => !isCount(country.last30Days));
  const coverage = document.querySelector("#visits-countries");
  coverage.textContent = lacksBreakdown && total > 0 ? "—" : number.format(countries.length);
  coverage.previousElementSibling.textContent = isRecent ? "Countries / regions · 30 days" : "Countries / regions";
  if (map) renderMarkers(map, lacksBreakdown ? [] : countries);
  if (lacksBreakdown && total > 0) {
    view.entries.replaceChildren(element("p", "visitor-atlas__empty", "Country breakdown unavailable for this period."));
  } else {
    renderRankings(view.entries, map, countries, total, scope);
  }
  for (const button of view.controls) {
    button.setAttribute("aria-pressed", String(button.dataset.period === scope));
  }
}

export async function initVisitorMap() {
  const container = document.querySelector("#visitor-map");
  const note = document.querySelector("#visit-note");
  if (!container || !note) return;
  const view = buildAtlas(container);
  const mapReady = fetchJson(mapUrl, { signal: AbortSignal.timeout(5000) })
    .then((geometry) => createMap(view.viewport, geometry))
    .catch(() => {
      view.legend.hidden = true;
      view.viewport.replaceChildren(element("p", "visitor-atlas__empty", "The world map is unavailable."));
      return null;
    });

  const production = container.dataset.visitorTracking === "production";
  if (container.dataset.visitorTracking === "disabled" ||
      (production && location.origin !== "https://ezzhao-nju.github.io")) {
    view.entries.replaceChildren(element("p", "visitor-atlas__empty", "No country data available."));
    for (const value of document.querySelectorAll("#traffic .traffic-stats dd")) value.textContent = "0";
    note.textContent = "Visitor tracking is not connected on this site. No visits recorded here.";
    await mapReady;
    return;
  }

  const url = new URL(container.dataset.visitsEndpoint || "./api/visits", import.meta.url);
  let recorded = false;
  try {
    const result = await fetch(url, {
      method: "POST", keepalive: true, credentials: "omit", signal: AbortSignal.timeout(5000),
    });
    recorded = result.ok;
  } catch {
    // Read existing counts even if this page load could not be confirmed.
  }
  const map = await mapReady;
  let latest;
  let scope = "all";
  let loading = false;
  for (const button of view.controls) {
    button.addEventListener("click", () => {
      scope = button.dataset.period;
      renderScope(view, map, latest, scope);
    });
  }

  async function refresh() {
    if (loading) return;
    loading = true;
    try {
      const visits = await fetchVisits(url);
      const changed = !latest || latest.total !== visits.total || latest.last30Days !== visits.last30Days ||
        JSON.stringify(latest.countries) !== JSON.stringify(visits.countries) ||
        JSON.stringify(latest.recentDays) !== JSON.stringify(visits.recentDays);
      latest = visits;
      if (changed) {
        document.querySelector("#visits-total").textContent = number.format(visits.total);
        document.querySelector("#visits-recent").textContent = number.format(visits.last30Days);
        view.trend.hidden = true;
        renderTrend(view.trend, visits);
        const hasRecent = visits.recentDays.length || visits.countries.some(row => isCount(row.last30Days));
        if (!hasRecent) scope = "all";
        for (const button of view.controls) button.disabled = button.dataset.period === "recent" && !hasRecent;
        renderScope(view, map, visits, scope);
      }
      const labels = ["Counts page loads by network country or region."];
      if (!recorded) labels.push("Recording this page load could not be confirmed.");
      if (visits.countries.reduce((sum, row) => sum + row.count, 0) < visits.total) {
        labels.push("Totals include visits without a known region.");
      }
      const updated = new Date(visits.updatedAt ?? NaN);
      if (!Number.isNaN(updated.getTime())) labels.push(`Last updated: ${timeLabel.format(updated)} UTC.`);
      note.textContent = labels.join(" ");
    } catch {
      if (!latest) view.entries.replaceChildren(element("p", "visitor-atlas__empty", "Visitor statistics are unavailable."));
      note.textContent = latest ? "Showing the last available counts. Refresh pending." : "Waiting for the statistics service.";
    } finally {
      loading = false;
    }
  }

  await refresh();
  const refreshWhenVisible = () => { if (!document.hidden) refresh(); };
  window.setInterval(refreshWhenVisible, 60000);
  document.addEventListener("visibilitychange", refreshWhenVisible);
}
