const challenge = document.querySelector(".challenge-view");
const superbench = document.querySelector("#main");
const projects = [...document.querySelectorAll(".project-nav a")];
const panels = [...challenge.querySelectorAll(".challenge-panel")];
const sectionLinks = [...challenge.querySelectorAll(".challenge-sections a")];
const homeTitle = document.title;
const footerLabel = document.querySelector(".site-footer > span");
const footerLink = document.querySelector(".site-footer a");
const originalFooter = { label: footerLabel.textContent, href: footerLink.href };

function showProject() {
  const hash = location.hash;
  const selected = panels.find(panel => "#" + panel.id === hash);
  const inChallenge = hash === "#nvv-speech-challenge" || Boolean(selected);
  const switched = superbench.hidden !== inChallenge;
  superbench.hidden = inChallenge;
  challenge.hidden = !inChallenge;
  document.title = inChallenge ? "NVVSpeech Challenge Leaderboard · ISCSLP 2026" : homeTitle;
  for (const link of projects) {
    const current = (link.hash === "#nvv-speech-challenge") === inChallenge;
    link.classList.toggle("project-current", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const activePanel = selected || panels[0];
  for (const panel of panels) panel.hidden = panel !== activePanel;
  for (const link of sectionLinks) {
    if (link.hash === "#" + activePanel.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  document.querySelector(".skip-link").href = inChallenge ? "#" + activePanel.id : "#main";
  footerLabel.textContent = inChallenge ? "NVVSpeech Challenge · ISCSLP 2026" : originalFooter.label;
  footerLink.href = inChallenge ? "https://nvvspeech-challenge.github.io/" : originalFooter.href;

  // The native anchor jump can run before a previously hidden view is revealed.
  if (hash === "#superbench" || hash === "#nvv-speech-challenge") {
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (switched && !inChallenge) {
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }
}

function installTrack(card) {
  const tables = [...card.querySelectorAll("table[data-rankable]")];
  const publishedRows = new Map(tables.map(table => [table, [...table.tBodies[0].rows]]));
  const modes = [...card.querySelectorAll(".rank-toggle-btn")];
  const scores = [...card.querySelectorAll(".lb-tab")];
  const scorePanels = [...card.querySelectorAll(".lb-panel")];
  const podium = card.querySelector(".podium");
  let allSystems = false;
  let scorePanel = scorePanels[0];

  function render() {
    const table = scorePanel ? scorePanel.querySelector("[data-rankable]") : tables[0];
    const rows = publishedRows.get(table).slice();
    if (allSystems) rows.sort((a, b) => Number(b.cells[4].textContent) - Number(a.cells[4].textContent));
    let position = 0;
    const leaders = [];
    for (const row of rows) {
      const ranked = allSystems || row.hasAttribute("data-ranked");
      row.cells[0].textContent = ranked ? String(++position) : "–";
      if (ranked && position <= 3) leaders.push(row);
    }
    table.tBodies[0].replaceChildren(...rows);
    podium.replaceChildren(...leaders.map((row, index) => {
      const card = document.createElement("li");
      const place = document.createElement("span");
      place.className = "podium-place";
      place.textContent = ["1st", "2nd", "3rd"][index];
      const team = document.createElement("div");
      team.append(...[...row.cells[1].children].map(node => node.cloneNode(true)));
      const score = document.createElement("strong");
      score.className = "podium-score";
      score.textContent = row.cells[4].textContent;
      card.append(place, team, score, row.cells[5].firstElementChild.cloneNode(true));
      return card;
    }));
    for (const button of modes) button.setAttribute("aria-pressed", String((button.dataset.mode === "all") === allSystems));
    for (const button of scores) button.setAttribute("aria-pressed", String(button.dataset.panel === scorePanel.id));
    for (const panel of scorePanels) panel.hidden = panel !== scorePanel;
  }
  for (const button of modes) button.addEventListener("click", () => {
    allSystems = button.dataset.mode === "all";
    render();
  });
  for (const button of scores) button.addEventListener("click", () => {
    scorePanel = scorePanels.find(panel => panel.id === button.dataset.panel);
    render();
  });
  render();
}

for (const card of challenge.querySelectorAll(".track-card")) installTrack(card);
window.addEventListener("hashchange", showProject);
showProject();
