/* ==========================================================================
   Portfolio interactions
   No dependencies. No build step. Just the browser.
   ========================================================================== */

(function () {
  "use strict";

  const config = typeof PORTFOLIO_CONFIG !== "undefined" ? PORTFOLIO_CONFIG : {};
  const projectSource = typeof PORTFOLIO_PROJECTS !== "undefined" ? PORTFOLIO_PROJECTS : [];
  const categories = typeof PORTFOLIO_CATEGORIES !== "undefined" ? PORTFOLIO_CATEGORIES : { all: "All work" };

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    localProjects: Array.isArray(projectSource) ? projectSource.slice() : [],
    remoteProjects: [],
    allProjects: [],
    filter: "all",
    query: "",
    githubRepos: [],
    showAllRepos: false,
    githubLoaded: false
  };

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return entities[character];
    });

  const safeUrl = (value) => {
    const url = String(value ?? "").trim();
    if (!url) return "";
    if (/^(https?:\/\/|mailto:|#|\/)/i.test(url)) return escapeHTML(url);
    return "";
  };

  const escapeAttribute = (value) => escapeHTML(value).replace(/`/g, "&#96;");

  const safeColor = (value) => {
    const color = String(value ?? "").trim();
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ? color : "#d8ff5f";
  };

  const hexToRgb = (hex) => {
    let value = safeColor(hex).slice(1);
    if (value.length === 3) {
      value = value.split("").map((character) => character + character).join("");
    }
    const number = parseInt(value, 16);
    return `${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}`;
  };

  const icon = (name, className = "icon") =>
    `<svg class="${className}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

  const socialIcon = (name) => {
    const supported = ["github", "linkedin", "x", "mail"];
    return supported.includes(name) ? name : "arrow-up-right";
  };

  const categoryLabel = (category, fallback) =>
    categories[category] || fallback || String(category || "Project").replace(/-/g, " ");

  const projectIndex = (index) => String(index + 1).padStart(2, "0");

  function formatRepoName(name) {
    return String(name || "Untitled")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (character) => character.toUpperCase());
  }

  function timeAgo(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "recently";
    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    const divisions = [
      { amount: 60, unit: "second" },
      { amount: 60, unit: "minute" },
      { amount: 24, unit: "hour" },
      { amount: 7, unit: "day" },
      { amount: 4.345, unit: "week" },
      { amount: 12, unit: "month" },
      { amount: Infinity, unit: "year" }
    ];
    let duration = seconds;
    for (const division of divisions) {
      if (Math.abs(duration) < division.amount) {
        const value = Math.round(duration);
        try {
          return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(value, division.unit);
        } catch (error) {
          return `${Math.abs(value)} ${division.unit}${Math.abs(value) === 1 ? "" : "s"} ago`;
        }
      }
      duration /= division.amount;
    }
    return "recently";
  }

  /* ------------------------------------------------------------------------
     Config / content binding
     ------------------------------------------------------------------------ */
  function applyConfig() {
    const identity = config.identity || {};
    const hero = config.hero || {};
    const seo = config.seo || {};

    if (identity.name) {
      $$("[data-name]").forEach((node) => { node.textContent = identity.name; });
      document.title = seo.title || `${identity.name} — ${identity.role || "Portfolio"}`;
    }

    if (identity.initials) {
      $$("[data-initials]").forEach((node) => { node.textContent = identity.initials; });
      $$("[data-avatar]").forEach((node) => { node.textContent = identity.initials; });
    }

    if (identity.location) {
      $$("[data-location]").forEach((node) => { node.textContent = identity.location; });
    }

    if (identity.email) {
      $$("[data-email]").forEach((node) => { node.textContent = identity.email; });
      $$("[data-email-link]").forEach((node) => {
        node.setAttribute("href", `mailto:${identity.email}`);
      });
    }

    if (identity.availability) {
      $$("[data-availability]").forEach((node) => { node.textContent = identity.availability; });
    }

    $$("[data-panel-status]").forEach((node) => {
      node.textContent = identity.available === false ? "Booked" : "Available";
    });

    if (hero.heading) {
      const heading = $("[data-hero-heading]");
      if (heading) heading.innerHTML = hero.heading;
    }

    if (hero.intro) {
      const intro = $("[data-hero-intro]");
      if (intro) intro.textContent = hero.intro;
    }

    if (hero.primaryCta) {
      const primary = $("[data-primary-cta]");
      if (primary) primary.textContent = hero.primaryCta.label;
      const primaryLink = $(".hero-actions .button-primary");
      if (primaryLink) primaryLink.setAttribute("href", hero.primaryCta.href || "#work");
    }

    if (hero.secondaryCta) {
      const secondary = $("[data-secondary-cta]");
      if (secondary) secondary.textContent = hero.secondaryCta.label;
      const secondaryLink = $(".hero-actions .button-ghost");
      if (secondaryLink) secondaryLink.setAttribute("href", hero.secondaryCta.href || "#contact");
    }

    if (hero.eyebrow) {
      $$("[data-eyebrow]").forEach((node) => { node.textContent = hero.eyebrow; });
    }

    const about = config.about || {};
    if (about.heading) {
      const aboutTitle = $("#about-title");
      if (aboutTitle) aboutTitle.innerHTML = about.heading;
    }
    if (about.lead) {
      const aboutLead = $("[data-about-lead]");
      if (aboutLead) aboutLead.textContent = about.lead;
    }
    if (Array.isArray(about.paragraphs) && about.paragraphs.length) {
      const aboutCopy = $("[data-about-copy]");
      if (aboutCopy) {
        aboutCopy.innerHTML = about.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("");
      }
    }

    renderPrinciples(about.principles || []);
    renderStack(config.stack || []);
    renderMarquee(config.skills || []);
    renderSocials();

    const socialLinks = (config.socials || []).filter((social) => social.href);
    const githubSocial = socialLinks.find((social) => social.icon === "github");
    const githubProfileUrl = (config.github && config.github.profileUrl) || (githubSocial && githubSocial.href) || "";

    if (githubProfileUrl) {
      $$("[data-github-profile]").forEach((node) => {
        node.setAttribute("href", githubProfileUrl);
      });
    }

    if (seo.description) {
      const metaDescription = $('meta[name="description"]');
      if (metaDescription) metaDescription.setAttribute("content", seo.description);
      const ogDescription = $('meta[property="og:description"]');
      if (ogDescription) ogDescription.setAttribute("content", seo.description);
    }

    if (seo.title) {
      const ogTitle = $('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", seo.title);
    }

    if (seo.url && seo.ogImage) {
      const ogImage = $('meta[property="og:image"]');
      if (ogImage) ogImage.setAttribute("content", new URL(seo.ogImage, seo.url).href);
    }

    document.documentElement.lang = "en";
    $$("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });

    addStructuredData();
  }

  function renderSocials() {
    const socials = (config.socials || []).filter((social) => social.href);
    const markup = socials
      .map(
        (social) =>
          `<a class="social-link" href="${safeUrl(social.href)}" target="_blank" rel="noreferrer" aria-label="${escapeAttribute(social.label)}">
            ${icon(socialIcon(social.icon), "icon")}
            <span class="social-label">${escapeHTML(social.label)}</span>
          </a>`
      )
      .join("");
    $$("[data-socials]").forEach((container) => { container.innerHTML = markup; });
  }

  function renderMarquee(skills) {
    const marquee = $("#skill-marquee");
    if (!marquee || !skills.length) return;
    const item = (skill) => `<span class="marquee-item">${escapeHTML(skill)}${icon("spark")}</span>`;
    const sequence = skills.map(item).join("");
    marquee.innerHTML = sequence + sequence;
  }

  function renderPrinciples(principles) {
    const container = $("#principles");
    if (!container) return;
    container.innerHTML = principles
      .map(
        (principle) =>
          `<div class="principle reveal">
            <span class="principle-number">${escapeHTML(principle.number)}</span>
            <div>
              <h3>${escapeHTML(principle.title)}</h3>
              <p>${escapeHTML(principle.text)}</p>
            </div>
          </div>`
      )
      .join("");
  }

  function renderStack(stack) {
    const container = $("#stack-grid");
    if (!container) return;
    container.innerHTML = stack
      .map(
        (group) =>
          `<div class="stack-column reveal">
            <span class="mono">${escapeHTML(group.label)}</span>
            <ul>${(group.items || []).map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
          </div>`
      )
      .join("");
  }

  function addStructuredData() {
    const identity = config.identity || {};
    const json = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: identity.name,
      jobTitle: identity.role,
      email: identity.email ? `mailto:${identity.email}` : undefined,
      url: (config.seo && config.seo.url) || undefined,
      sameAs: (config.socials || []).map((social) => social.href).filter(Boolean)
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(json);
    document.head.appendChild(script);
  }

  /* ------------------------------------------------------------------------
     Generated project artwork
     ------------------------------------------------------------------------ */
  function artBody(project, type) {
    if (type === "editor") {
      return `<div class="art-window">
        <div class="art-window-bar"><i></i><i></i><i></i><span>LUMEN / RESEARCH</span></div>
        <div class="art-window-body">
          <div class="art-rail"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="art-doc">
            <span class="art-kicker">SYNTHESIS / 04</span>
            <div class="art-line w-90"></div>
            <div class="art-line w-75"></div>
            <div class="art-line faint w-60"></div>
            <div class="art-line w-90"></div>
            <div class="art-line w-45"></div>
            <div class="art-citation"><b>↗</b><span>SOURCE 03 · JOURNAL OF DESIGN</span></div>
          </div>
        </div>
      </div>`;
    }

    if (type === "components") {
      return `<div class="component-stage">
        <div class="component-card component-main">
          <span class="art-kicker">ORBIT / BUTTON</span>
          <div class="art-line w-75"></div>
          <div class="art-line faint w-45"></div>
          <div class="component-pill-row"><span>Primary</span><span>Ghost</span><span>Icon</span></div>
        </div>
        <div class="component-card component-toggle"><i></i><span>ENABLED</span></div>
        <div class="component-card component-avatar"><i></i><span></span></div>
      </div>`;
    }

    if (type === "dashboard") {
      const heights = [34, 48, 28, 62, 54, 74, 46, 83, 67, 94, 76, 100, 58, 88, 72, 92];
      return `<div class="art-dashboard">
        <div class="dashboard-head"><span>NORTHSTAR / ACTIVATION</span><b>+24.8%</b></div>
        <div class="dashboard-chart">${heights.map((height) => `<i style="--h:${height}%"></i>`).join("")}</div>
        <div class="dashboard-stats">
          <span>VISITORS<b>124.8K</b></span>
          <span>ACTIVATION<b>68.2%</b></span>
          <span>RETENTION<b>41.9%</b></span>
        </div>
      </div>`;
    }

    if (type === "map") {
      return `<div class="art-map">
        <svg viewBox="0 0 160 105" fill="none" aria-hidden="true">
          <path d="M12 87C30 80 28 58 47 54c21-5 17 21 37 13 18-7 30-23 27-38" stroke="rgba(255,255,255,.13)" stroke-width="1.2"/>
          <path d="M21 71c16-7 20-24 34-24 17 1 21 22 37 19 18-4 27-20 42-24" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="4 4"/>
          <circle cx="21" cy="71" r="2.6" fill="var(--accent)"/>
          <circle cx="92" cy="66" r="2.2" fill="rgba(255,255,255,.5)"/>
          <circle cx="134" cy="42" r="2.2" fill="rgba(255,255,255,.5)"/>
          <path d="M0 19h160M0 47h160M0 76h160M27 0v105M62 0v105M97 0v105M132 0v105" stroke="rgba(255,255,255,.035)"/>
        </svg>
        <span class="map-pin"><span>+</span></span>
        <div class="map-card"><small>DAY 04 / LISBON</small><div class="art-line w-90"></div><div class="art-line faint w-60"></div></div>
      </div>`;
    }

    if (type === "terminal") {
      return `<div class="art-terminal">
        <div class="art-window-bar"><i></i><i></i><i></i><span>RELAY / LIVE</span></div>
        <div class="terminal-body">
          <p><span class="prompt">$</span> <span class="command">relay listen --forward localhost:3000</span></p>
          <p class="muted">› tunnel ready</p>
          <p><span class="ok">200</span> <span class="muted">POST /v1/events</span></p>
          <div class="terminal-event"><span>stripe.invoice.paid</span><b>2.4ms ↗</b></div>
          <p class="muted">› waiting for events_</p>
        </div>
      </div>`;
    }

    if (type === "mobile") {
      return `<div class="art-phone-copy"><span>make<br>space.</span><small>FOCUS / 25:00</small></div>
        <div class="art-phone">
          <span class="phone-notch"></span>
          <div class="phone-screen">
            <div class="timer-ring"><b>25:00</b></div>
            <span class="phone-state">DEEP WORK<br>IN PROGRESS</span>
          </div>
        </div>`;
    }

    return `<div class="mesh-core">
      <div class="mesh-glyph"><span>${escapeHTML((project.title || "P").slice(0, 2).toUpperCase())}</span></div>
      <span class="mesh-label">${escapeHTML(project.subtitle || "Open source")}</span>
    </div>`;
  }

  function projectArt(project, options = {}) {
    const accent = safeColor(project.accent);
    const type = ["editor", "components", "dashboard", "map", "terminal", "mobile", "mesh"].includes(project.art)
      ? project.art
      : "mesh";
    const year = project.year || "";
    const tags = Array.isArray(project.tags) ? project.tags.slice(0, 2).join(" / ") : "";
    const sourceLabel = project.source === "github" ? "GITHUB REPO" : "CASE STUDY";

    return `<div class="project-art art-${type}" style="--accent:${accent};--accent-rgb:${hexToRgb(accent)}" aria-hidden="true">
      <div class="art-grid"></div>
      <div class="art-glow"></div>
      <span class="art-monogram">${escapeHTML((project.title || "P").charAt(0))}</span>
      <div class="art-top"><span>${sourceLabel}</span><span>${escapeHTML(year)}</span></div>
      ${artBody(project, type)}
      <span class="art-foot">${escapeHTML(tags)}</span>
      ${options.showArrow === false ? "" : `<span class="art-arrow">${icon("arrow-up-right")}</span>`}
    </div>`;
  }

  /* ------------------------------------------------------------------------
     Project grid
     ------------------------------------------------------------------------ */
  function refreshProjects() {
    state.allProjects = state.localProjects.concat(state.remoteProjects);
    renderFilters();
    renderProjects();
  }

  function renderFilters() {
    const container = $("#project-filters");
    if (!container) return;

    const counts = state.allProjects.reduce((accumulator, project) => {
      accumulator[project.category] = (accumulator[project.category] || 0) + 1;
      return accumulator;
    }, {});

    const orderedCategories = Object.keys(categories).filter((category) => category === "all" || counts[category]);
    Object.keys(counts).forEach((category) => {
      if (!orderedCategories.includes(category)) orderedCategories.push(category);
    });

    if (!orderedCategories.includes(state.filter)) state.filter = "all";

    container.innerHTML = orderedCategories
      .map((category) => {
        const count = category === "all" ? state.allProjects.length : counts[category] || 0;
        return `<button class="filter-button" type="button" data-filter="${escapeAttribute(category)}" aria-pressed="${state.filter === category}">
          ${escapeHTML(categoryLabel(category))}<span>${String(count).padStart(2, "0")}</span>
        </button>`;
      })
      .join("");
  }

  function filteredProjects() {
    const query = state.query.trim().toLowerCase();
    return state.allProjects.filter((project) => {
      const matchesCategory = state.filter === "all" || project.category === state.filter;
      if (!matchesCategory) return false;
      if (!query) return true;
      const haystack = [
        project.title,
        project.subtitle,
        project.description,
        project.longDescription,
        project.category,
        ...(project.tags || [])
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }

  function renderProjects() {
    const grid = $("#project-grid");
    const empty = $("#projects-empty");
    if (!grid) return;

    const projects = filteredProjects();
    const projectPositions = new Map(state.allProjects.map((project, index) => [project.id, index]));

    grid.innerHTML = projects.map((project) => {
      const index = projectPositions.get(project.id) || 0;
      return projectCard(project, index);
    }).join("");

    if (empty) empty.hidden = projects.length !== 0;
    grid.hidden = projects.length === 0;
    grid.setAttribute("aria-busy", "false");
  }

  function projectCard(project, index) {
    const label = categoryLabel(project.category);
    const sourceLabel =
      project.source === "github" ? "GitHub" : project.featured ? "Featured" : "Case study";
    return `<article class="project-card">
      <a class="project-link" href="#project/${encodeURIComponent(project.id)}" data-project-id="${escapeAttribute(project.id)}">
        <span class="sr-only">View case study:</span>
        ${projectArt(project)}
        <div class="project-body">
          <div class="project-meta-top">
            <span class="project-category">${escapeHTML(label)}</span>
            <span class="project-year">${escapeHTML(project.year || "")}</span>
          </div>
          <div class="project-heading">
            <h3 class="project-title">${escapeHTML(project.title)}</h3>
            <span class="project-arrow">${icon("arrow-up-right")}</span>
          </div>
          <p class="project-description">${escapeHTML(project.description || "")}</p>
          <div class="project-footer">
            <ul class="project-tags">
              ${(project.tags || []).slice(0, 4).map((tag) => `<li class="project-tag">${escapeHTML(tag)}</li>`).join("")}
            </ul>
            <span class="project-source">
              ${project.source === "github" ? icon("github", "icon") : icon("code", "icon")}
              ${sourceLabel}
            </span>
          </div>
        </div>
      </a>
    </article>`;
  }

  function updateProjectFilters() {
    $$(".filter-button", $("#project-filters")).forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
    });
  }

  function bindProjectControls() {
    const filterContainer = $("#project-filters");
    if (filterContainer) {
      filterContainer.addEventListener("click", (event) => {
        const button = event.target.closest("[data-filter]");
        if (!button) return;
        state.filter = button.dataset.filter;
        updateProjectFilters();
        renderProjects();
      });
    }

    const search = $("#project-search");
    if (search) {
      search.addEventListener("input", () => {
        state.query = search.value;
        renderProjects();
      });
      search.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          search.value = "";
          state.query = "";
          search.blur();
          renderProjects();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tagName = target && target.tagName ? target.tagName.toLowerCase() : "";
      if (["input", "textarea", "select"].includes(tagName) || (target && target.isContentEditable)) return;
      if (!search) return;
      event.preventDefault();
      search.focus();
    });

    const clear = $("#clear-project-filters");
    if (clear) {
      clear.addEventListener("click", () => {
        state.filter = "all";
        state.query = "";
        if (search) search.value = "";
        updateProjectFilters();
        renderProjects();
      });
    }

    const grid = $("#project-grid");
    if (grid) {
      grid.addEventListener("click", (event) => {
        const link = event.target.closest("[data-project-id]");
        if (!link) return;
        event.preventDefault();
        openProject(link.dataset.projectId);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Project dialog
     ------------------------------------------------------------------------ */
  function openProject(id) {
    const dialog = $("#project-dialog");
    const project = state.allProjects.find((item) => item.id === id);
    if (!dialog || !project) return;

    const index = state.allProjects.findIndex((item) => item.id === id);
    const dialogArt = $("#dialog-art");
    const title = $("#dialog-title");
    const subtitle = $("#dialog-subtitle");
    const description = $("#dialog-description");
    const details = $("#dialog-details");
    const highlightsWrap = $(".dialog-highlights-wrap");
    const highlights = $("#dialog-highlights");
    const tags = $("#dialog-tags");
    const actions = $("#dialog-actions");

    if (dialogArt) dialogArt.innerHTML = projectArt(project, { showArrow: false });
    if (title) title.textContent = project.title;
    if (subtitle) subtitle.textContent = project.subtitle || categoryLabel(project.category);
    if (description) {
      description.textContent = project.longDescription || project.description || "A project built with care.";
    }
    if ($("#dialog-index")) {
      $("#dialog-index").textContent = `${project.source === "github" ? "OPEN SOURCE" : "CASE STUDY"} / ${projectIndex(index)}`;
    }
    if ($("#dialog-year")) $("#dialog-year").textContent = project.year || "";

    if (details) {
      const detailItems = (project.details || []).slice(0, 3);
      details.innerHTML = detailItems
        .map(
          (detail) =>
            `<div class="dialog-detail"><span>${escapeHTML(detail.label)}</span><strong>${escapeHTML(detail.value)}</strong></div>`
        )
        .join("");
      details.hidden = detailItems.length === 0;
    }

    if (highlights && highlightsWrap) {
      const items = Array.isArray(project.highlights) ? project.highlights : [];
      highlights.innerHTML = items.map((item) => `<li>${escapeHTML(item)}</li>`).join("");
      highlightsWrap.hidden = items.length === 0;
    }

    if (tags) {
      tags.innerHTML = (project.tags || [])
        .map((tag) => `<li class="project-tag">${escapeHTML(tag)}</li>`)
        .join("");
    }

    if (actions) {
      const links = project.links || {};
      const repoUrl = safeUrl(links.repo || project.repo);
      const liveUrl = safeUrl(links.live || project.live);
      const actionMarkup = [];

      if (liveUrl) {
        actionMarkup.push(
          `<a class="button button-primary" href="${liveUrl}" target="_blank" rel="noreferrer">View live ${icon("arrow-up-right", "icon icon-xs")}</a>`
        );
      }
      if (repoUrl) {
        actionMarkup.push(
          `<a class="button button-ghost" href="${repoUrl}" target="_blank" rel="noreferrer">${icon("github", "icon icon-sm")} View source</a>`
        );
      }
      if (!actionMarkup.length) {
        actionMarkup.push(
          `<button class="button button-primary" type="button" data-ask-project>Ask me about this project ${icon("arrow-right", "icon icon-xs")}</button>`
        );
      }
      actionMarkup.push(
        `<a class="text-link" href="#contact" data-project-contact>Start a conversation ${icon("arrow-up-right", "icon icon-xs")}</a>`
      );
      actions.innerHTML = actionMarkup.join("");
    }

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    document.body.classList.add("dialog-open");
    try {
      history.replaceState(null, "", `#project/${encodeURIComponent(project.id)}`);
    } catch (error) {}

    const closeButton = $("#dialog-close");
    if (closeButton) {
      window.setTimeout(() => closeButton.focus({ preventScroll: true }), 30);
    }
  }

  function closeProject() {
    const dialog = $("#project-dialog");
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function bindDialog() {
    const dialog = $("#project-dialog");
    if (!dialog) return;

    $("#dialog-close")?.addEventListener("click", closeProject);

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeProject();

      if (event.target.closest("[data-project-contact]") || event.target.closest("[data-ask-project]")) {
        event.preventDefault();
        closeProject();
        window.setTimeout(() => {
          $("#contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }, 80);
      }
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      if (window.location.hash.startsWith("#project/")) {
        try {
          history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        } catch (error) {}
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dialog.open) closeProject();
    });

    const hash = window.location.hash;
    if (hash.startsWith("#project/")) {
      const id = decodeURIComponent(hash.replace("#project/", ""));
      if (state.allProjects.some((project) => project.id === id)) {
        window.setTimeout(() => openProject(id), 120);
      }
    }
  }

  /* ------------------------------------------------------------------------
     GitHub integration
     ------------------------------------------------------------------------ */
  function cacheKey(username) {
    return `portfolio-github-v1:${username}`;
  }

  function readGitHubCache(username) {
    try {
      const raw = sessionStorage.getItem(cacheKey(username));
      if (!raw) return null;
      const cached = JSON.parse(raw);
      const maxAge = (config.github.cacheMinutes || 20) * 60 * 1000;
      if (!cached || !cached.savedAt || Date.now() - cached.savedAt > maxAge) return null;
      return cached.data;
    } catch (error) {
      return null;
    }
  }

  function writeGitHubCache(username, data) {
    try {
      sessionStorage.setItem(cacheKey(username), JSON.stringify({ savedAt: Date.now(), data }));
    } catch (error) {}
  }

  async function fetchGitHub(username) {
    const profileUrl = `https://api.github.com/users/${encodeURIComponent(username)}`;
    const reposUrl = `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`;
    const response = await fetch(profileUrl, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub profile request failed (${response.status})`);
    const profile = await response.json();

    const reposResponse = await fetch(reposUrl, { headers: { Accept: "application/vnd.github+json" } });
    if (!reposResponse.ok) throw new Error(`GitHub repository request failed (${reposResponse.status})`);
    const repos = await reposResponse.json();

    return {
      profile,
      repos: Array.isArray(repos) ? repos : []
    };
  }

  function githubAccent(name) {
    const palette = ["#d8ff5f", "#b9a7ff", "#7ae7d4", "#ffb86b", "#ff9074", "#f2da83"];
    let hash = 0;
    for (const character of String(name)) {
      hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
    }
    return palette[hash % palette.length];
  }

  function repoToProject(repo) {
    const topics = Array.isArray(repo.topics) ? repo.topics : [];
    const tags = [repo.language, ...topics.slice(0, 4), "Open source"].filter(Boolean);
    return {
      id: `gh-${repo.id}`,
      title: formatRepoName(repo.name),
      subtitle: "Open-source on GitHub",
      category: "open-source",
      year: String(new Date(repo.pushed_at || repo.updated_at || Date.now()).getFullYear()),
      featured: false,
      art: "mesh",
      accent: githubAccent(repo.name),
      description: repo.description || "An open-source project built and maintained in public.",
      longDescription:
        repo.description ||
        "An open-source project built and maintained in public. Explore the repository for the full story, source code and commit history.",
      role: "Open-source maintainer",
      tags: tags.slice(0, 4),
      highlights: topics.length ? [`Topics: ${topics.slice(0, 5).join(", ")}`] : [],
      details: [
        { label: "Language", value: repo.language || "Mixed" },
        { label: "Stars", value: String(repo.stargazers_count || 0) },
        { label: "Updated", value: timeAgo(repo.pushed_at || repo.updated_at) }
      ],
      links: {
        live: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : "",
        repo: repo.html_url
      },
      source: "github",
      repo: repo.html_url
    };
  }

  function renderGitHub(profile, repos) {
    const section = $("#open-source");
    if (section) section.hidden = false;

    const name = profile.name || profile.login;
    const avatar = $("#gh-avatar");
    if (avatar) {
      avatar.src = profile.avatar_url || "";
      avatar.alt = `${name}'s GitHub avatar`;
      avatar.addEventListener("error", () => { avatar.hidden = true; }, { once: true });
    }

    if ($("#gh-name")) $("#gh-name").textContent = name;
    if ($("#gh-handle")) {
      $("#gh-handle").textContent = `@${profile.login}`;
      $("#gh-handle").href = profile.html_url;
    }
    if ($("#gh-bio")) $("#gh-bio").textContent = profile.bio || "Building useful things in public.";
    if ($("#gh-repo-count")) $("#gh-repo-count").textContent = profile.public_repos ?? repos.length;
    if ($("#gh-followers")) $("#gh-followers").textContent = profile.followers ?? "—";
    if ($("#gh-stars")) {
      const stars = repos.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
      $("#gh-stars").textContent = stars;
    }

    const profileCard = $("#github-profile");
    const skeleton = $("#github-profile-skeleton");
    if (profileCard) profileCard.hidden = false;
    if (skeleton) skeleton.hidden = true;

    const excluded = new Set((config.github.exclude || []).map((repo) => repo.toLowerCase()));
    const filteredRepos = (repos || [])
      .filter((repo) => !repo.fork)
      .filter((repo) => !excluded.has(String(repo.name).toLowerCase()))
      .filter((repo) => !repo.archived)
      .sort((a, b) => {
        const aFeatured = (a.topics || []).includes(config.github.featuredTopic);
        const bFeatured = (b.topics || []).includes(config.github.featuredTopic);
        if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;
        return new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0);
      });

    state.githubRepos = filteredRepos;

    const heroAvatar = $("[data-avatar]");
    if (heroAvatar && profile.avatar_url) {
      heroAvatar.style.backgroundImage = `url("${String(profile.avatar_url).replace(/"/g, "%22")}")`;
      heroAvatar.classList.add("has-image");
    }

    const featuredTopic = config.github.featuredTopic;
    if (featuredTopic) {
      const featuredRepos = filteredRepos.filter((repo) => (repo.topics || []).includes(featuredTopic));
      const existingRepoUrls = new Set(
        state.localProjects
          .map((project) => (project.links && project.links.repo) || project.repo)
          .filter(Boolean)
      );
      state.remoteProjects = featuredRepos
        .filter((repo) => !existingRepoUrls.has(repo.html_url))
        .map(repoToProject);
      refreshProjects();
    }

    renderRepoList();
  }

  function renderRepoList() {
    const list = $("#repo-list");
    const empty = $("#repo-empty");
    const button = $("#show-all-repos");
    if (!list) return;

    const repos = state.githubRepos;
    if (!repos.length) {
      list.innerHTML = "";
      list.hidden = true;
      if (empty) empty.hidden = false;
      if (button) button.hidden = true;
      return;
    }

    if (empty) empty.hidden = true;
    list.hidden = false;

    const limit = Math.max(1, Number(config.github.repoLimit) || 6);
    const visible = state.showAllRepos ? repos : repos.slice(0, limit);

    list.innerHTML = visible.map((repo, index) => {
      const topics = Array.isArray(repo.topics) ? repo.topics : [];
      const featured = topics.includes(config.github.featuredTopic);
      const description = repo.description || "A public repository on GitHub.";
      const stars = repo.stargazers_count || 0;
      const language = repo.language;
      return `<a class="repo-row" href="${safeUrl(repo.html_url)}" target="_blank" rel="noreferrer">
        <span class="repo-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="repo-name-wrap">
          <span class="repo-name">${escapeHTML(repo.name)}</span>
          ${featured ? '<span class="repo-topic">Featured</span>' : ""}
        </span>
        <span class="repo-desc">${escapeHTML(description)}</span>
        <span class="repo-meta">
          ${language ? `<span class="repo-lang" style="--lang-color:${safeColor(repoLanguageColor(language))}">${escapeHTML(language)}</span>` : ""}
          ${stars ? `<span>★ ${stars}</span>` : ""}
          <span>${timeAgo(repo.pushed_at || repo.updated_at)}</span>
        </span>
        <span class="repo-arrow">${icon("arrow-up-right")}</span>
      </a>`;
    }).join("");

    if (button) {
      button.hidden = state.showAllRepos || repos.length <= limit;
      const label = button.querySelector("span");
      if (label) label.textContent = `Show all ${repos.length} repositories`;
    }
  }

  function repoLanguageColor(language) {
    const colors = {
      TypeScript: "#3178c6",
      JavaScript: "#f1e05a",
      Python: "#3572A5",
      Go: "#00ADD8",
      Rust: "#dea584",
      HTML: "#e34c26",
      CSS: "#563d7c",
      Svelte: "#ff3e00",
      Vue: "#41b883",
      Astro: "#ff5a03",
      "C++": "#f34b7d",
      C: "#555555",
      Java: "#b07219",
      Ruby: "#701516",
      PHP: "#4F5D95",
      Shell: "#89e051"
    };
    return colors[language] || "#8b9585";
  }

  async function initGitHub() {
    const github = config.github || {};
    const username = String(github.username || "").trim();
    const section = $("#open-source");

    if (!username || !section) {
      $$("[data-github-nav]").forEach((link) => { link.hidden = true; });
      if (section) section.hidden = true;
      return;
    }

    section.hidden = false;
    $$("[data-github-nav]").forEach((link) => { link.hidden = false; });
    if (github.profileUrl) {
      $$("[data-github-profile]").forEach((link) => link.setAttribute("href", github.profileUrl));
    }

    const cached = readGitHubCache(username);
    if (cached && cached.profile && cached.repos) {
      renderGitHub(cached.profile, cached.repos);
    } else {
      try {
        const data = await fetchGitHub(username);
        writeGitHubCache(username, data);
        renderGitHub(data.profile, data.repos);
      } catch (error) {
        const skeleton = $("#github-profile-skeleton");
        if (skeleton) skeleton.hidden = true;
        const empty = $("#repo-empty");
        if (empty) empty.hidden = false;
        if (section) section.hidden = false;
      }
    }

    const showAll = $("#show-all-repos");
    if (showAll) {
      showAll.addEventListener("click", () => {
        state.showAllRepos = true;
        renderRepoList();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Theme, header, menu
     ------------------------------------------------------------------------ */
  function setTheme(theme, persist = true) {
    document.documentElement.dataset.theme = theme;
    const themeButton = $(".theme-toggle");
    const nextTheme = theme === "dark" ? "light" : "dark";
    if (themeButton) {
      themeButton.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      themeButton.setAttribute("title", `Switch to ${nextTheme} theme`);
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0c08" : "#f2f0e6");
    if (persist) {
      try {
        localStorage.setItem("portfolio-theme", theme);
      } catch (error) {}
    }
  }

  function initTheme() {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current, false);
    $(".theme-toggle")?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  function initHeader() {
    const header = $("#site-header");
    const progress = $("#scroll-progress-bar");
    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("is-scrolled", scrollTop > 16);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const value = max > 0 ? Math.min(100, (scrollTop / max) * 100) : 0;
        progress.style.width = `${value}%`;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  function initMobileMenu() {
    const menu = $("#mobile-menu");
    const toggle = $(".menu-toggle");
    if (!menu || !toggle) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("menu-open", open);
      if (open) {
        const firstLink = $(".mobile-nav a", menu);
        if (firstLink) window.setTimeout(() => firstLink.focus({ preventScroll: true }), 160);
      }
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024 && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
      }
    });
  }

  function initReveal() {
    const elements = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
  }

  function initClock() {
    const target = $("#local-time");
    if (!target) return;
    const timeZone = (config.identity && config.identity.timeZone) || undefined;
    const formatter = new Intl.DateTimeFormat("en", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone
    });
    const update = () => {
      try {
        target.textContent = formatter.format(new Date());
      } catch (error) {
        target.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    };
    update();
    window.setInterval(update, 30000);
  }

  function initCopyEmail() {
    const button = $("#copy-email");
    if (!button) return;
    const email = config.identity && config.identity.email;
    if (!email) {
      button.hidden = true;
      return;
    }

    let toastTimer;
    const showToast = (message) => {
      const toast = $("#toast");
      const messageNode = $("#toast-message");
      if (!toast) return;
      if (messageNode) messageNode.textContent = message;
      toast.classList.add("is-visible");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    };

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    };

    button.addEventListener("click", async () => {
      const label = button.querySelector("span");
      try {
        await copyText(email);
        if (label) label.textContent = "Copied";
        showToast("Email copied to clipboard");
      } catch (error) {
        if (label) label.textContent = "Press ⌘C";
        showToast(`Copy failed — email is ${email}`);
      }
      window.setTimeout(() => {
        if (label) label.textContent = "Copy email";
      }, 2400);
    });
  }

  function initDialogFocusStyles() {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const dialog = $("#project-dialog");
      if (!dialog || !dialog.open) return;
      const focusable = $$(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        dialog
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    applyConfig();
    initTheme();
    initHeader();
    initMobileMenu();
    refreshProjects();
    bindProjectControls();
    bindDialog();
    initReveal();
    initClock();
    initCopyEmail();
    initDialogFocusStyles();
    initGitHub();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
