export function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function updateCompareControls(table, selectedModels, compareButton) {
  const compareCount = compareButton.querySelector("span");
  const count = selectedModels.size;
  compareButton.disabled = count < 2;
  compareButton.title = count < 2 ? "Select 2–3 models in the table" : "Show selected models side by side";
  compareCount.hidden = count === 0;
  compareCount.textContent = String(count);
  for (const input of table.querySelectorAll(".compare-check")) {
    input.checked = selectedModels.has(input.value);
    input.disabled = count >= 3 && !input.checked;
    input.closest("tr").classList.toggle("is-selected", input.checked);
  }
}

export function renderRankingTable(table, {
  rows, ranks, columns, metrics, state, selectedModels, compareButton, selectMetric,
  describeModel, displayScore, showModel,
}) {
  const heading = element("tr");
  for (const label of ["", "Rank", "Model"]) {
    const cell = element("th", label);
    cell.scope = "col";
    if (!label) cell.setAttribute("aria-label", "Select for comparison");
    heading.append(cell);
  }

  const focusMetric = table.contains(document.activeElement) ? document.activeElement.dataset.sort : null;
  let restoreFocus;
  for (const id of columns) {
    const metric = metrics[id];
    const naturalDirection = metric.direction === "asc" ? "ascending" : "descending";
    const ascending = (naturalDirection === "ascending") !== (id === state.metric && state.reversed);
    const cell = element("th");
    cell.scope = "col";
    if (id === state.metric) cell.setAttribute("aria-sort", ascending ? "ascending" : "descending");

    const button = element("button", metric.shortLabel || metric.label, "metric-sort");
    button.type = "button";
    button.dataset.sort = id;
    button.title = `${metric.description} ${metric.direction === "asc" ? "Lower is better." : "Higher is better."}`;
    button.setAttribute("aria-label", `Sort by ${metric.label}`);
    const arrow = element("span", metric.direction === "asc" ? "↓" : "↑");
    arrow.setAttribute("aria-hidden", "true");
    button.append(arrow);
    button.addEventListener("click", () => selectMetric(id, id === state.metric && !state.reversed));
    cell.append(button);
    heading.append(cell);
    if (focusMetric === id) restoreFocus = button;
  }
  table.tHead.replaceChildren(heading);

  const body = table.tBodies[0];
  body.replaceChildren();
  if (!rows.length) {
    const empty = body.insertRow().insertCell();
    empty.colSpan = columns.length + 3;
    empty.className = "table-empty";
    empty.textContent = "No models match your search.";
  }
  for (const row of rows) {
    const tr = body.insertRow();
    const model = describeModel(row);
    const compareCell = tr.insertCell();
    const input = element("input", undefined, "compare-check");
    input.type = "checkbox";
    input.value = row.model;
    input.setAttribute("aria-label", `Compare ${model.name}`);
    input.addEventListener("change", () => {
      if (input.checked) selectedModels.add(row.model);
      else selectedModels.delete(row.model);
      updateCompareControls(table, selectedModels, compareButton);
    });
    compareCell.append(input);
    const rank = ranks.get(row.model);
    const rankValue = element("span", rank ?? "—", rank === 1 ? "rank-one rank-number" : "rank-number");
    tr.insertCell().append(rankValue);

    const name = element("th");
    name.scope = "row";
    const button = element("button", model.name, "model-link");
    button.type = "button";
    button.title = `View ${model.name} metrics`;
    button.addEventListener("click", () => showModel(row));
    const access = element("span", model.badge, "access-chip");
    access.dataset.access = model.access;
    name.append(button, access);
    tr.append(name);

    for (const id of columns) {
      const cell = tr.insertCell();
      cell.textContent = displayScore(id, row.values[id]);
      if (id === state.metric) cell.classList.add("selected-metric");
    }
  }
  updateCompareControls(table, selectedModels, compareButton);
  restoreFocus?.focus({ preventScroll: true });
}

export function renderComparison({ rows, context, describeModel, columns, metrics, displayScore }) {
  const comparisonTable = document.querySelector("#comparison-table");
  document.querySelector("#compare-context").textContent = context;
  const header = element("tr");
  for (const label of ["Metric", ...rows.map(row => describeModel(row).name)]) {
    const cell = element("th", label);
    cell.scope = "col";
    header.append(cell);
  }
  comparisonTable.tHead.replaceChildren(header);
  const body = comparisonTable.tBodies[0];
  body.replaceChildren();
  for (const id of columns) {
    const tr = body.insertRow();
    const label = element("th", metrics[id].label);
    label.scope = "row";
    tr.append(label);
    const values = rows.map(row => row.values[id]);
    const reduce = metrics[id].direction === "asc" ? Math.min : Math.max;
    const best = reduce(...values.filter(Number.isFinite));
    for (const value of values) {
      const cell = tr.insertCell();
      cell.textContent = displayScore(id, value);
      cell.classList.toggle("comparison-best", Number.isFinite(value) && value === best);
    }
  }
  document.querySelector("#compare-dialog").showModal();
}

export function saveCSV(filename, header, rows) {
  const csv = [header, ...rows].map(row =>
    row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
  ).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const anchor = element("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function installViewSwitch(explorer) {
  const viewTabs = [...explorer.querySelectorAll(".view-switch [role=tab]")];
  function selectView(selected) {
    for (const tab of viewTabs) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
    }
  }

  for (const [index, tab] of viewTabs.entries()) {
    tab.addEventListener("click", () => selectView(tab));
    tab.addEventListener("keydown", event => {
      const offsets = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: viewTabs.length - 1 };
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      const target = viewTabs.at(offsets[event.key] % viewTabs.length);
      selectView(target);
      target.focus();
    });
  }
}
