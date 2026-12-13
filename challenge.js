import { results } from "./data/challenge.js";
import { renderRankingChart } from "./ranking-chart.js?v=3";
import { element, installViewSwitch, renderComparison, renderRankingTable, saveCSV } from "./ranking-ui.js";

const challenge = document.querySelector(".challenge-view");
const superbench = document.querySelector("#main");
const projects = [...document.querySelectorAll(".project-nav a")];
const homeTitle = document.title;
const footerLabel = document.querySelector(".site-footer > span");
const footerLink = document.querySelector(".site-footer a");
const originalFooter = { label: footerLabel.textContent, href: footerLink.href };
const wave = superbench.querySelector(".hero-wave");
const tracks = challenge.querySelectorAll("[data-track]");
const languages = challenge.querySelectorAll("[data-language]");
const evaluation = challenge.querySelector("#challenge-score");
const metricSelect = challenge.querySelector("#challenge-metric");
const search = challenge.querySelector("#challenge-search");
const chart = challenge.querySelector(".ranking-chart");
const table = challenge.querySelector("#challenge-table");
const compareButton = challenge.querySelector(".compare-button");
const exportButton = challenge.querySelector("#challenge-csv");
const selectedModels = new Set();
const state = { track: "track1", language: "bilingual", mode: "competition", metric: "bilingual", reversed: false };

const dimensions = [
  ["Accuracy", "A", "NVV accuracy"],
  ["Effect", "P", "NVV perceptual effect"],
  ["Naturalness", "N", "Overall naturalness"],
  ["Quality", "Q", "Overall quality"],
  ["Expression", "E", "Overall expression"],
];
const metrics = {};
function addMetric(id, label, shortLabel, decimals, scaleMax, description, direction = "desc") {
  metrics[id] = { label, shortLabel, decimals, scaleMax, description, direction };
}
addMetric("bilingual", "Bilingual score", "Bilingual", 2, 100, "Mean of the published Chinese and English scores.");
for (const [id, lang] of [["zh", "Chinese"], ["en", "English"]]) {
  const prefix = id.toUpperCase();
  addMetric(id, lang + " score", prefix, 2, 100, lang + " score on a 0–100 scale.");
  addMetric(id + "F1", prefix + " · Micro F1", prefix + " F1", 4, 1, "Event-based F1 across vocalization categories.");
  addMetric(id + "Mntd", prefix + " · mNTD", prefix + " mNTD", 4, 1, "Placement error between predicted and reference NVV tags.", "asc");
}
addMetric("zhCer", "ZH · CER", "ZH CER", 4, 1, "Character error rate for tagged Chinese transcripts.", "asc");
addMetric("enWer", "EN · WER", "EN WER", 4, 1, "Word error rate for tagged English transcripts.", "asc");
for (const [key, code, label] of dimensions) {
  for (const lang of ["zh", "en"]) {
    const prefix = lang.toUpperCase();
    addMetric(lang + key, prefix + " · " + label, prefix + " " + code, 4, 5, "LALM rating on a 1–5 scale.");
  }
  addMetric("bi" + key, "Bilingual · " + label, code, 3, 5, "Bilingual rating from the 160-item human listening test (1–5).");
}
addMetric("biMean", "Bilingual · Dimension mean", "Overall", 3, 5, "Unweighted mean of the five human listening ratings.");

function category() {
  return state.track === "track1" ? "understanding" : evaluation.value;
}

function currentColumns() {
  const codes = new Set(results[category()].flatMap(row => Object.keys(row.values)));
  return Object.keys(metrics).filter(id => codes.has(id) &&
    (state.language === "bilingual" || id.startsWith(state.language)));
}

function describeModel(row) {
  return {
    name: row.model,
    badge: [row.handle, row.status].filter(Boolean).join(" · "),
    access: row.rank ? "open" : "reference",
  };
}

function displayScore(id, value) {
  return Number.isFinite(value) ? value.toFixed(metrics[id].decimals) : "—";
}

function contextLabel() {
  const track = state.track === "track1" ? "Track 1 · Objective" : "Track 2 · " + evaluation.selectedOptions[0].text;
  return track + " · " + challenge.querySelector("[data-language][aria-pressed=true]").textContent;
}

function showModel(row) {
  document.querySelector("#model-context").textContent = contextLabel();
  document.querySelector("#model-title").textContent = row.model;
  document.querySelector("#model-uncertainty").textContent = describeModel(row).badge;
  const items = currentColumns().map(id => {
    const item = element("div");
    item.append(element("dt", metrics[id].label), element("dd", displayScore(id, row.values[id])));
    return item;
  });
  document.querySelector("#model-metrics").replaceChildren(...items);
  document.querySelector("#model-dialog").showModal();
}

function currentResults() {
  const { metric, mode } = state;
  const all = mode === "all";
  const hasScore = row => Number.isFinite(row.values[metric]);
  const eligible = row => all || row.rank !== null;
  const cohort = [...results[category()]];
  // Keep the published bilingual ranks, including each track's treatment of the baseline.
  const official = !all && metric === "bilingual";
  if (!official) {
    const sign = metrics[metric].direction === "asc" ? 1 : -1;
    cohort.sort((a, b) => {
      if (eligible(a) !== eligible(b)) return eligible(a) ? -1 : 1;
      if (hasScore(a) !== hasScore(b)) return hasScore(a) ? -1 : 1;
      return hasScore(a) ? sign * (a.values[metric] - b.values[metric]) : 0;
    });
  }

  const ranks = new Map();
  let previous;
  let rank;
  for (const row of cohort) {
    if (!eligible(row) || !hasScore(row)) continue;
    if (previous !== row.values[metric]) rank = ranks.size + 1;
    ranks.set(row.model, official ? row.rank : rank);
    previous = row.values[metric];
  }
  const query = search.value.trim().toLowerCase();
  const visible = cohort.filter(row => [row.model, row.handle].some(name => name.toLowerCase().includes(query)));
  const ordered = state.reversed ? [...visible].sort((a, b) => {
    const first = ranks.get(a.model) ?? 0;
    const second = ranks.get(b.model) ?? 0;
    return second - first;
  }) : visible;
  return { visible, ordered, ranks };
}

function selectMetric(id, reversed = false) {
  state.metric = id;
  state.reversed = reversed;
  metricSelect.value = id;
  renderResults();
}

function renderResults() {
  const { visible, ordered, ranks } = currentResults();
  const metric = metrics[state.metric];
  const rows = visible.filter(row => Number.isFinite(row.values[state.metric]));
  const notes = [metric.description];
  if (category() === "overall") notes.push("Overall = 0.30 × Objective + 0.70 × Subjective.");
  if (state.mode === "competition") {
    notes.push("Unranked systems are shown for reference.");
  }
  if (state.mode === "all" || state.metric !== "bilingual") {
    notes.push("Metric ranks do not affect official awards.");
  }
  if (rows.length !== visible.length) notes.push("NVV-Gen has no published score for this metric.");
  challenge.querySelector(".chart-summary").textContent = notes.join(" ");
  challenge.querySelector(".ranking-note").textContent = notes.join(" ");
  challenge.querySelector(".chart-heading h3").textContent = metric.label;
  challenge.querySelector(".chart-heading p").textContent = metric.direction === "asc" ? "↓ Lower is better" : "↑ Higher is better";
  challenge.querySelector("#challenge-count").textContent = visible.length + " matching systems";
  exportButton.disabled = visible.length === 0;

  renderRankingChart(chart, {
    rows: rows.map(row => ({
      id: row.model, name: row.model, value: row.values[state.metric],
      rank: ranks.get(row.model) ?? "unranked", access: describeModel(row).access,
    })),
    metric, metricId: state.metric, scaleMax: metric.scaleMax, mode: "rank",
    onOpen: model => showModel(rows.find(row => row.model === model)),
  });
  for (const button of chart.querySelectorAll(".ranking-chart-row")) {
    const rank = ranks.get(button.dataset.modelId);
    const position = element("span", rank ?? "—", "rank-number");
    if (rank <= 3) position.classList.add("rank-one");
    button.querySelector(".ranking-chart-name").prepend(position);
  }
  renderRankingTable(table, {
    rows: ordered, ranks, columns: currentColumns(), metrics, state, selectedModels, compareButton,
    selectMetric, describeModel, displayScore, showModel,
  });
}

function updateFilters(preferredMetric = state.language) {
  const track2 = state.track === "track2";
  challenge.querySelector("#challenge-score-filter").hidden = !track2;
  challenge.querySelector("#generation-description").hidden = !track2;
  for (const button of tracks) button.setAttribute("aria-pressed", String(button.dataset.track === state.track));
  for (const button of languages) button.setAttribute("aria-pressed", String(button.dataset.language === state.language));
  for (const note of challenge.querySelectorAll("[data-notes]")) note.hidden = note.dataset.notes !== category();
  for (const model of selectedModels) {
    if (!results[category()].some(row => row.model === model)) selectedModels.delete(model);
  }
  const columns = currentColumns();
  metricSelect.replaceChildren(...columns.map(id => new Option(metrics[id].label, id)));
  selectMetric(columns.includes(preferredMetric) ? preferredMetric : state.language);
}

function showProject() {
  const hash = location.hash;
  const inChallenge = ["#nvv-speech-challenge", "#challenge-track1", "#challenge-track2",
    "#challenge-rankings", "#challenge-scoring", "#challenge-notes"].includes(hash);
  const switched = superbench.hidden !== inChallenge;
  superbench.hidden = inChallenge;
  challenge.hidden = !inChallenge;
  const active = inChallenge ? challenge : superbench;
  if (switched) active.querySelector(".hero").append(wave);
  document.title = inChallenge ? "NVVSpeech Challenge Leaderboard · ISCSLP 2026" : homeTitle;
  for (const link of projects) {
    const current = (link.hash === "#nvv-speech-challenge") === inChallenge;
    link.classList.toggle("project-current", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.querySelector(".skip-link").href = inChallenge ? "#challenge-rankings" : "#main";
  footerLabel.textContent = inChallenge ? "NVVSpeech Challenge · ISCSLP 2026" : originalFooter.label;
  footerLink.href = inChallenge ? "https://nvvspeech-challenge.github.io/" : originalFooter.href;
  if (hash === "#challenge-track1" || hash === "#challenge-track2" || hash === "#nvv-speech-challenge") {
    const track = hash === "#challenge-track2" ? "track2" : "track1";
    if (track !== state.track) {
      state.track = track;
      updateFilters();
    }
  }
  const section = document.getElementById(hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
  if (hash === "#superbench" || hash === "#nvv-speech-challenge" || !hash) {
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (switched && section) {
    section.scrollIntoView({ behavior: "instant" });
  }
}

for (const button of tracks) {
  button.addEventListener("click", () => { location.hash = "challenge-" + button.dataset.track; });
}
for (const button of challenge.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    for (const option of challenge.querySelectorAll("[data-mode]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    renderResults();
  });
}
evaluation.addEventListener("change", () => updateFilters());
for (const button of languages) {
  button.addEventListener("click", () => {
    if (state.language === button.dataset.language) return;
    state.language = button.dataset.language;
    let next = state.language;
    if (next !== "bilingual" && /^(zh|en)[A-Z]/.test(state.metric)) {
      const dimension = state.metric.slice(2);
      if (dimension === "Cer" || dimension === "Wer") next = state.language === "zh" ? "zhCer" : "enWer";
      else next = state.language + dimension;
    }
    updateFilters(next);
  });
}
challenge.querySelector('a[href="#challenge-scoring"]').addEventListener("click", () => {
  challenge.querySelector("#challenge-scoring").open = true;
});
metricSelect.addEventListener("change", () => selectMetric(metricSelect.value));
search.addEventListener("input", renderResults);
compareButton.addEventListener("click", () => {
  const rows = results[category()].filter(row => selectedModels.has(row.model));
  renderComparison({ rows, context: contextLabel(), columns: currentColumns(), metrics, describeModel, displayScore });
});
exportButton.addEventListener("click", () => {
  const { ordered, ranks } = currentResults();
  const columns = currentColumns();
  const header = ["Rank", "Model", "Team handle", "Status", ...columns.map(id => metrics[id].label)];
  const rows = ordered.map(row => [
    ranks.get(row.model), row.model, row.handle, row.status,
    ...columns.map(id => Number.isFinite(row.values[id]) ? displayScore(id, row.values[id]) : ""),
  ]);
  saveCSV("nvvspeech-" + category() + "-" + state.mode + "-" + state.metric + ".csv", header, rows);
});
installViewSwitch(challenge);
window.addEventListener("hashchange", showProject);
updateFilters();
showProject();
