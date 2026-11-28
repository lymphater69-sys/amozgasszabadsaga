(() => {
  const cards = Array.from(document.querySelectorAll("[data-exercise]"));
  if (!cards.length) return;

  const searchInput = document.querySelector("[data-exercise-search]");
  const levelFilter = document.querySelector("[data-level-filter]");
  const categoryButtons = Array.from(document.querySelectorAll("[data-category]"));
  const clearButton = document.querySelector("[data-clear-filters]");
  const toggleDetailsButton = document.querySelector("[data-toggle-details]");
  const resultCount = document.querySelector("[data-result-count]");
  const noResults = document.querySelector("[data-no-results]");
  const groups = Array.from(document.querySelectorAll("[data-group]"));
  const printButton = document.querySelector("[data-print-page]");

  let activeCategory = "all";

  const normalize = value => String(value || "")
    .toLocaleLowerCase("hu-HU")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const applyFilters = () => {
    const query = normalize(searchInput?.value);
    const level = levelFilter?.value || "all";
    let visible = 0;

    cards.forEach(card => {
      const matchesQuery = !query || normalize(card.dataset.search).includes(query);
      const matchesLevel = level === "all" || card.dataset.level === level;
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const show = matchesQuery && matchesLevel && matchesCategory;
      card.hidden = !show;
      if (show) visible += 1;
    });

    groups.forEach(group => {
      group.hidden = !group.querySelector("[data-exercise]:not([hidden])");
    });

    if (resultCount) resultCount.textContent = String(visible);
    if (noResults) noResults.hidden = visible !== 0;
  };

  searchInput?.addEventListener("input", applyFilters);
  levelFilter?.addEventListener("change", applyFilters);

  categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";
      categoryButtons.forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      applyFilters();
    });
  });

  clearButton?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (levelFilter) levelFilter.value = "all";
    activeCategory = "all";
    categoryButtons.forEach(item => {
      const active = item.dataset.category === "all";
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    applyFilters();
    searchInput?.focus();
  });

  toggleDetailsButton?.addEventListener("click", () => {
    const shouldOpen = toggleDetailsButton.getAttribute("aria-pressed") !== "true";
    document.querySelectorAll(".exercise-card:not([hidden]) details").forEach(details => {
      details.open = shouldOpen;
    });
    toggleDetailsButton.setAttribute("aria-pressed", String(shouldOpen));
    toggleDetailsButton.textContent = shouldOpen
      ? "Minden részlet becsukása"
      : "Minden részlet kinyitása";
  });

  printButton?.addEventListener("click", () => window.print());

  const openHashTarget = () => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(id);
    if (!target?.matches("[data-exercise]")) return;
    const details = target.querySelector("details");
    if (details) details.open = true;
  };

  window.addEventListener("hashchange", openHashTarget);
  openHashTarget();
  applyFilters();
})();
