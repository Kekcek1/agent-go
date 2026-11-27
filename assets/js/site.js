(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TYPE_LABELS = {
    game: "Игра",
    study: "Учебная",
    experiment: "Эксперимент",
  };
  const TYPE_HASH = {
    game: "games",
    study: "study",
    experiment: "experiments",
  };
  const HASH_TYPES = {
    games: "game",
    game: "game",
    study: "study",
    experiments: "experiment",
    experiment: "experiment",
  };

  const grid = $("#projects-grid");
  const searchInput = $("#project-search");
  const filterButtons = $$("[data-filter]");
  const resultNode = $("[data-result]");
  const emptyNode = $("[data-empty]");
  const resetButtons = $$("[data-reset]");

  let projects = [];
  let activeType = "all";
  let query = "";

  const plural = (n, forms) => {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  };

  const normalize = (value) =>
    String(value).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case "&": return "&amp;";
        case "<": return "&lt;";
        case ">": return "&gt;";
        case '"': return "&quot;";
        default: return "&#39;";
      }
    });

  const isExternal = (url) => /^https?:\/\//i.test(String(url));

  const tagMarkup = (tags) =>
    tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("");

  const typeLabel = (type) => TYPE_LABELS[type] || type;

  const cardMarkup = (project, index) => {
    const external = isExternal(project.url);
    const badges = [
      `<span class="badge">${escapeHtml(typeLabel(project.type))}</span>`,
      project.featured ? '<span class="badge-featured">Избранное</span>' : "",
      '<span class="card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg></span>',
    ].join("");
    const statusClass = project.status === "Онлайн" ? "online" : "repo";
    const tags = Array.isArray(project.tags) ? project.tags.slice(0, 4) : [];

    return `
      <article class="card card--${escapeHtml(project.type)}${project.featured ? " card--featured" : ""}" style="--i:${Math.min(index, 8)}">
        <a class="card-link" href="${escapeHtml(project.url)}"${external ? ' target="_blank" rel="noopener"' : ""}>
          <div class="card-media">
            <img src="${escapeHtml(project.preview)}" alt="" loading="${index < 3 ? "eager" : "lazy"}" decoding="async">
            ${badges}
          </div>
          <div class="card-body">
            <p class="card-meta">
              <span>${escapeHtml(project.year)}</span>
              <span class="dot" aria-hidden="true"></span>
              <span class="card-status card-status--${statusClass}">${escapeHtml(project.status)}</span>
            </p>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.description)}</p>
            <ul class="tags">${tagMarkup(tags)}</ul>
          </div>
        </a>
      </article>`;
  };

  const matches = (project) => {
    if (activeType !== "all" && project.type !== activeType) return false;
    if (!query) return true;
    const haystack = normalize(
      [
        project.title,
        project.description,
        typeLabel(project.type),
        project.status,
        project.year,
        ...(Array.isArray(project.tags) ? project.tags : []),
      ].join(" ")
    );
    return query.split(" ").every((word) => haystack.includes(word));
  };

  const syncFilterButtons = () => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === activeType;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  const updateChrome = (visibleCount) => {
    syncFilterButtons();

    const hasFilters = activeType !== "all" || query.length > 0;
    resetButtons.forEach((button) => {
      button.hidden = !hasFilters;
    });

    if (emptyNode) {
      emptyNode.hidden = visibleCount !== 0 || projects.length === 0;
    }
  };

  const updateCounts = () => {
    $$("[data-count]").forEach((node) => {
      const key = node.dataset.count;
      const value = key === "all"
        ? projects.length
        : projects.filter((project) => project.type === key).length;
      node.textContent = String(value);
    });

    const games = projects.filter((project) => project.type === "game").length;
    const online = projects.filter((project) => project.status === "Онлайн").length;
    const stats = { total: projects.length, games, online };
    Object.keys(stats).forEach((key) => {
      const node = $(`[data-stat="${key}"]`);
      if (node) node.textContent = String(stats[key]);
    });
  };

  const render = () => {
    if (!grid || !projects.length) return;
    const visible = projects.filter(matches);
    grid.innerHTML = visible.map(cardMarkup).join("");
    grid.setAttribute("aria-busy", "false");

    if (resultNode) {
      const total = projects.length;
      const count = visible.length;
      if (!query && activeType === "all") {
        resultNode.textContent = `${count} ${plural(count, ["проект", "проекта", "проектов"])}`;
      } else {
        resultNode.textContent = count === 0
          ? `Ничего не найдено · ${total} ${plural(total, ["проект", "проекта", "проектов"])} в каталоге`
          : `Найдено ${count} из ${total}`;
      }
    }

    updateChrome(visible.length);
  };

  const setType = (type, updateHash) => {
    activeType = TYPE_LABELS[type] ? type : "all";
    syncFilterButtons();
    if (updateHash && window.history && typeof window.history.replaceState === "function") {
      const hash = activeType === "all" ? "" : `#${TYPE_HASH[activeType]}`;
      const next = hash || `${window.location.pathname}${window.location.search}`;
      try {
        window.history.replaceState(null, "", next);
      } catch (error) {
        /* file:// и некоторые встроенные браузеры не разрешают replaceState */
      }
    }
    render();
  };

  const applyQuery = () => {
    query = normalize(searchInput ? searchInput.value : "");
    render();
  };

  const resetFilters = () => {
    query = "";
    if (searchInput) searchInput.value = "";
    setType("all", true);
  };

  if (filterButtons.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        setType(button.dataset.filter || "all", true);
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyQuery);
    searchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      searchInput.value = "";
      applyQuery();
    });
  }

  resetButtons.forEach((button) => {
    button.addEventListener("click", resetFilters);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (!target || target.isContentEditable) return;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!searchInput) return;
    event.preventDefault();
    searchInput.focus();
  });

  const hashType = HASH_TYPES[window.location.hash.replace(/^#\/?/, "")];
  if (hashType) {
    activeType = hashType;
    syncFilterButtons();
  }

  window.addEventListener("hashchange", () => {
    const type = HASH_TYPES[window.location.hash.replace(/^#\/?/, "")];
    if (type) setType(type, false);
  });

  /* ---------- Данные ---------- */
  const isValidProject = (project) =>
    project &&
    typeof project.id === "string" &&
    typeof project.title === "string" &&
    typeof project.description === "string" &&
    typeof project.url === "string" &&
    typeof project.preview === "string" &&
    typeof project.status === "string" &&
    typeof project.featured === "boolean" &&
    Array.isArray(project.tags) &&
    Object.prototype.hasOwnProperty.call(TYPE_LABELS, project.type) &&
    typeof project.year === "number";

  const showLoadError = () => {
    if (!grid) return;
    grid.innerHTML = `
      <div class="load-error">
        <h3>Каталог не загрузился</h3>
        <p>Проверьте соединение и обновите страницу. Данные лежат в <code>projects.json</code>.</p>
        <button class="btn btn-primary" type="button" data-reload>Обновить страницу</button>
      </div>`;
    grid.setAttribute("aria-busy", "false");
    if (resultNode) resultNode.textContent = "Каталог недоступен";
    if (emptyNode) emptyNode.hidden = true;
    resetButtons.forEach((button) => {
      button.hidden = true;
    });
    const button = $("[data-reload]", grid);
    if (button) button.addEventListener("click", () => window.location.reload());
  };

  if (grid) {
    fetch("projects.json", { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) throw new Error(`projects.json: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        projects = (Array.isArray(data) ? data : [])
          .filter(isValidProject)
          .sort((a, b) =>
            Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
            b.year - a.year ||
            a.title.localeCompare(b.title, "ru")
          );
        if (!projects.length) {
          showLoadError();
          return;
        }
        updateCounts();
        render();
      })
      .catch(showLoadError);
  }

  /* ---------- Шапка и год ---------- */
  const header = $("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  $$("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Звёздный фон ---------- */
  const canvas = $("#stars");
  if (!canvas || reduceMotion) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  let width = 0;
  let height = 0;
  let stars = [];
  let frame = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  const buildStars = () => {
    const density = Math.round((width * height) / 30000);
    const count = Math.max(30, Math.min(80, density));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: random(0.3, 1.2),
      alpha: random(0.12, 0.5),
      phase: random(0, Math.PI * 2),
      speed: random(0.004, 0.018),
    }));
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    buildStars();
  };

  const draw = (time) => {
    context.clearRect(0, 0, width, height);
    for (const star of stars) {
      const twinkle = 0.62 + 0.38 * Math.sin(time * 0.0006 + star.phase);
      const alpha = Math.min(0.7, star.alpha * twinkle);
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(205, 220, 255, ${alpha})`;
      context.fill();

      star.y -= star.speed;
      if (star.y < -2) {
        star.y = height + 2;
        star.x = Math.random() * width;
      }
    }
    frame = window.requestAnimationFrame(draw);
  };

  const start = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(draw);
  };

  const stop = () => {
    if (!frame) return;
    window.cancelAnimationFrame(frame);
    frame = 0;
  };

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  resize();
  start();
})();
