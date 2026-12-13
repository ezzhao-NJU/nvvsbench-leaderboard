import { element, installViewSwitch, renderRankingTable, renderComparison, saveCSV } from "./ranking-ui.js";
import { metricGroups, metrics, models, results, uncertaintyLabels } from "./data/benchmark.js";
import { renderRankingChart } from "./ranking-chart.js?v=3";
import { initHeroWave } from "./hero-wave.js?v=5";

const modelIndex = new Map(models.map(model => [model.id, model]));
const languageNames = { en: "English", zh: "Chinese" };
const controlNames = { prompt: "Prompt-based", tag: "Tag-based" };
const evaluationNames = { human: "Human listening", objective: "Objective", llm: "LLM evaluation" };
const accessNames = { open: "Open-source", commercial: "Commercial" };
const state = { evaluation: "human", lang: "en", control: "prompt", metric: "pe", reversed: false, query: "" };

const metricSelect = document.querySelector("#metric-select");
const search = document.querySelector("#model-search");
const chart = document.querySelector("#metric-chart");
const chartTitle = document.querySelector("#chart-title");
const chartDirection = document.querySelector("#chart-direction");
const chartSummary = document.querySelector("#chart-summary");
const intervalToggle = document.querySelector("#show-intervals");
const table = document.querySelector("#ranking-table");
const resultCount = document.querySelector("#result-count");
const exportButton = document.querySelector("#download-csv");
const dialog = document.querySelector("#model-dialog");
const compareButton = document.querySelector("#compare-models");
const compareDialog = document.querySelector("#compare-dialog");
const selectedModels = new Set();

function cohortMetrics() {
  return metricGroups[state.evaluation][state.control].filter(id =>
    (id !== "wer" || state.lang === "en") && (id !== "cer" || state.lang === "zh")
  );
}

function defaultMetric() {
  if (state.evaluation !== "objective") return "pe";
  return state.control === "prompt" ? "clap" : "f1";
}

function selectMetric(id, reversed = false) {
  state.metric = id;
  state.reversed = reversed;
  metricSelect.value = id;
  renderResults();
}

function renderControls() {
  for (const key of ["evaluation", "lang", "control"]) {
    for (const button of document.querySelectorAll(`[data-${key}]`)) {
      button.setAttribute("aria-pressed", String(button.dataset[key] === state[key]));
    }
  }

  const available = cohortMetrics();
  if (!available.includes(state.metric)) state.metric = defaultMetric();
  metricSelect.replaceChildren(...available.map(id => {
    const option = element("option", metrics[id].label);
    option.value = id;
    return option;
  }));
  metricSelect.value = state.metric;
  moveEvaluationIndicator();
}

function moveEvaluationIndicator() {
  const active = document.querySelector('.evaluation-nav [aria-pressed="true"]');
  const indicator = document.querySelector(".evaluation-indicator");
  indicator.style.width = `${active.offsetWidth}px`;
  indicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

function compareModels(a, b, reversed = false) {
  const first = a.values[state.metric];
  const second = b.values[state.metric];
  if (!Number.isFinite(first)) return Number.isFinite(second) ? 1 : a.model.localeCompare(b.model);
  if (!Number.isFinite(second)) return -1;
  const difference = metrics[state.metric].direction === "asc" ? first - second : second - first;
  return (reversed ? -difference : difference) || modelIndex.get(a.model).name.localeCompare(modelIndex.get(b.model).name);
}

function modelMatches(row) {
  const model = modelIndex.get(row.model);
  return [model.name, ...(model.aliases || [])].some(name => name.toLowerCase().includes(state.query));
}

function currentResults() {
  const cohort = results.filter(row =>
    row.lang === state.lang &&
    row.evaluation === state.evaluation &&
    modelIndex.get(row.model).control === state.control
  ).sort((a, b) => compareModels(a, b));

  const ranks = new Map();
  let previous;
  let rank;
  cohort.forEach((row, index) => {
    const value = row.values[state.metric];
    if (!Number.isFinite(value)) return;
    if (value !== previous) rank = index + 1;
    ranks.set(row.model, rank);
    previous = value;
  });

  const visible = cohort.filter(modelMatches);
  return { cohort, visible, ranks };
}

function formatNumber(id, value) {
  return Number.isFinite(value) ? value.toFixed(metrics[id].decimals) : "—";
}

function displayScore(id, value) {
  const formatted = formatNumber(id, value);
  return Number.isFinite(value) ? formatted + (metrics[id].unit || "") : formatted;
}

function chartMaximum(cohort, showIntervals) {
  const id = state.metric;
  if (state.evaluation !== "objective" || id.startsWith("dnsmos")) return 5;
  if (["clap", "coverage", "precision", "recall", "f1"].includes(id)) return 1;
  const max = Math.max(.0001, ...cohort.map(row =>
    (row.values[id] || 0) + (showIntervals ? row.uncertainty?.[id] || 0 : 0)
  ));
  const targetStep = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const step = [1, 2, 2.5, 5, 10].find(candidate => candidate * magnitude >= targetStep) ?? 10;
  return 4 * step * magnitude;
}

function renderChart(cohort, visible, ranks) {
  const id = state.metric;
  const metric = metrics[id];
  const rows = visible.filter(row => Number.isFinite(row.values[id]));
  const hasIntervals = rows.some(row => Number.isFinite(row.uncertainty?.[id]));
  intervalToggle.disabled = !hasIntervals;
  const showIntervals = intervalToggle.checked && hasIntervals;
  chartTitle.textContent = id === "pe" ? "NVV perceptual effect" : metric.label;
  chartDirection.textContent = metric.direction === "asc" ? "↓ Lower is better" : "↑ Higher is better";
  chartSummary.textContent = metric.description;
  if (showIntervals) {
    const hasVisibleIntervals = rows.some(row => row.uncertainty?.[id] > 0);
    chartSummary.textContent += hasVisibleIntervals
      ? ` Whiskers show the ${uncertaintyLabels[state.evaluation].toLowerCase()}.`
      : " The paper reports zero variation at the displayed precision.";
  }
  renderRankingChart(chart, {
    rows: rows.map(row => ({
      id: row.model,
      name: modelIndex.get(row.model).name,
      access: modelIndex.get(row.model).access,
      value: row.values[id],
      interval: row.uncertainty?.[id],
      rank: ranks.get(row.model)
    })),
    metric,
    metricId: id,
    scaleMax: chartMaximum(cohort, showIntervals),
    mode: showIntervals ? "interval" : "rank",
    onOpen: id => showModel(rows.find(row => row.model === id))
  });
}

function describeModel(row) {
  const model = modelIndex.get(row.model);
  return { name: model.name, access: model.access, badge: accessNames[model.access] };
}

function renderResults() {
  const { cohort, visible, ranks } = currentResults();
  const inCohort = new Set(cohort.map(row => row.model));
  for (const id of selectedModels) {
    if (!inCohort.has(id)) selectedModels.delete(id);
  }
  const ordered = state.reversed ? [...visible].sort((a, b) => compareModels(a, b, true)) : visible;
  resultCount.textContent = `${visible.length} of ${cohort.length} systems · ${languageNames[state.lang]}`;
  exportButton.disabled = visible.length === 0;
  renderChart(cohort, visible, ranks);
  renderRankingTable(table, {
    rows: ordered, ranks, columns: cohortMetrics(), metrics, state, selectedModels, compareButton,
    selectMetric, describeModel, displayScore, showModel,
  });
}

function showComparison() {
  const { cohort } = currentResults();
  const rows = [...selectedModels].map(id => cohort.find(row => row.model === id)).filter(Boolean);
  if (rows.length < 2) return;
  renderComparison({
    rows, columns: cohortMetrics(), metrics, describeModel, displayScore,
    context: `${languageNames[state.lang]} · ${controlNames[state.control]} · ${evaluationNames[state.evaluation]}`,
  });
}

function showModel(row) {
  const model = modelIndex.get(row.model);
  document.querySelector("#model-title").textContent = model.name;
  document.querySelector("#model-context").textContent =
    `${languageNames[row.lang]} · ${controlNames[model.control]} · ${evaluationNames[row.evaluation]}`;
  const measurements = document.querySelector("#model-metrics");
  measurements.replaceChildren();
  for (const id of cohortMetrics()) {
    const item = element("div");
    const label = element("dt", metrics[id].label);
    label.title = metrics[id].description;
    const margin = row.uncertainty?.[id];
    const interval = Number.isFinite(margin) ? ` ± ${displayScore(id, margin)}` : "";
    item.append(label, element("dd", displayScore(id, row.values[id]) + interval));
    measurements.append(item);
  }
  document.querySelector("#model-uncertainty").textContent = `${uncertaintyLabels[row.evaluation]} where provided in the paper.`;
  if (!dialog.open) dialog.showModal();
}

function downloadCSV() {
  const { visible, ranks } = currentResults();
  const ordered = state.reversed ? [...visible].sort((a, b) => compareModels(a, b, true)) : visible;
  const columns = cohortMetrics();
  const header = ["Rank", "Model", "Access", ...columns.map(id => metrics[id].label + (metrics[id].unit ? ` (${metrics[id].unit})` : ""))];
  const rows = ordered.map(row => [
    ranks.get(row.model),
    modelIndex.get(row.model).name,
    accessNames[modelIndex.get(row.model).access],
    ...columns.map(id => Number.isFinite(row.values[id]) ? formatNumber(id, row.values[id]) : "")
  ]);
  saveCSV(`nvv-superbench-${state.evaluation}-${state.lang}-${state.control}-${state.metric}.csv`, header, rows);
}

function installExplorer() {
  for (const key of ["evaluation", "lang", "control"]) {
    for (const button of document.querySelectorAll(`[data-${key}]`)) {
      button.addEventListener("click", () => {
        if (state[key] === button.dataset[key]) return;
        state[key] = button.dataset[key];
        if (key === "evaluation") state.metric = defaultMetric();
        if (key === "lang" && ["wer", "cer"].includes(state.metric)) {
          state.metric = state.lang === "en" ? "wer" : "cer";
        }
        state.reversed = false;
        renderControls();
        renderResults();
      });
    }
  }
  metricSelect.addEventListener("change", () => selectMetric(metricSelect.value));
  search.addEventListener("input", () => {
    state.query = search.value.toLowerCase().trim();
    renderResults();
  });
  exportButton.addEventListener("click", downloadCSV);
  intervalToggle.addEventListener("change", () => {
    const { cohort, visible, ranks } = currentResults();
    renderChart(cohort, visible, ranks);
  });
  compareButton.addEventListener("click", showComparison);
  compareDialog.querySelector(".close-dialog").addEventListener("click", () => compareDialog.close());
  compareDialog.addEventListener("click", event => {
    if (event.target === compareDialog) compareDialog.close();
  });
  document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  renderControls();
  renderResults();
  new ResizeObserver(moveEvaluationIndicator).observe(document.querySelector(".evaluation-nav"));
}

function openLinkedSection() {
  const id = location.hash.slice(1);
  const section = document.getElementById(id);
  if (section instanceof HTMLDetailsElement) section.open = true;
}

window.addEventListener("hashchange", openLinkedSection);
document.querySelector('a[href="#methodology"]').addEventListener("click", () => {
  document.querySelector("#methodology").open = true;
});
openLinkedSection();
installViewSwitch(document.querySelector("#leaderboard"));
installExplorer();
initHeroWave(document.querySelector(".hero-wave"));
import("./visitors.js?v=4")
  .then(({ initVisitorMap }) => initVisitorMap())
  .catch(() => {
    document.querySelector("#visit-note").textContent = "Visitor statistics could not be loaded.";
  });
