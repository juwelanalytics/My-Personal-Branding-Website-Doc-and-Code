(function () {
  const GTM_CONTAINER_ID = ""; // যেমন: "GTM-XXXXXXX" বসালে সব পেজে ডাইনামিকভাবে GTM লোড হবে

  const body = document.body;
  const currentPage = parseInt(body.getAttribute("data-page") || "1", 10);
  const perPage = parseInt(body.getAttribute("data-per-page") || "7", 10);

  function injectGTM(containerId) {
    if (!containerId || !/^GTM-[A-Z0-9]+$/i.test(containerId)) return;
    if (document.getElementById("gtm-script-loader")) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });

    const script = document.createElement("script");
    script.id = "gtm-script-loader";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(
      containerId
    )}`;
    document.head.appendChild(script);

    const mountNoscript = () => {
      if (document.getElementById("gtm-noscript-fallback")) return;
      const noscript = document.createElement("noscript");
      noscript.id = "gtm-noscript-fallback";
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(
        containerId
      )}`;
      iframe.height = "0";
      iframe.width = "0";
      iframe.style.display = "none";
      iframe.style.visibility = "hidden";
      noscript.appendChild(iframe);
      document.body.prepend(noscript);
    };

    if (document.body) {
      mountNoscript();
    } else {
      window.addEventListener("DOMContentLoaded", mountNoscript, { once: true });
    }
  }

  injectGTM(GTM_CONTAINER_ID);

  function getSortedPosts(items) {
    return [...items]
      .map((post, originalIndex) => ({ post, originalIndex }))
      .sort((a, b) => {
        const pinDiff = (b.post.pinned ? 1 : 0) - (a.post.pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;

        const timeA = Date.parse(a.post.updatedAt || a.post.date || 0) || 0;
        const timeB = Date.parse(b.post.updatedAt || b.post.date || 0) || 0;
        if (timeB !== timeA) return timeB - timeA;

        return a.originalIndex - b.originalIndex;
      })
      .map((item) => item.post);
  }

  const rawPosts = Array.isArray(window.POSTS) ? window.POSTS : [];
  const posts = getSortedPosts(rawPosts);
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));

  const topPostSlot = document.getElementById("topPostSlot");
  const restPostsSlot = document.getElementById("restPostsSlot");
  const fallbackListView = document.getElementById("postListView");
  const detailView = document.getElementById("postDetailView");
  const searchBox = document.getElementById("searchBox");
  const clearSearch = document.getElementById("clearSearch");
  const filterBanner = document.getElementById("filterBanner");
  const filterStatusText = document.getElementById("filterStatusText");

  let activeCat = "All";
  let activeQuery = "";
  let activeType = "";
  let bannerDismissed = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyDetailReaderLayout(isDetailActive) {
    const leftSidebar = document.getElementById("leftSidebar");
    const scrollSection = document.getElementById("scrollSection");
    const mobileHeader = document.querySelector("header.lg\\:hidden");

    if (leftSidebar) {
      leftSidebar.classList.toggle("detail-reader-hidden", Boolean(isDetailActive));
      if (isDetailActive) {
        leftSidebar.classList.add("hidden");
        leftSidebar.classList.remove("fixed", "inset-y-0", "left-0", "w-72", "flex");
      }
    }

    if (scrollSection) {
      scrollSection.classList.toggle("lg:ml-72", !isDetailActive);
      scrollSection.classList.toggle("xl:ml-80", !isDetailActive);
      scrollSection.classList.toggle("w-full", Boolean(isDetailActive));
    }

    if (mobileHeader) {
      mobileHeader.classList.toggle("detail-reader-hidden", Boolean(isDetailActive));
    }

    document.body.classList.toggle("reading-detail-mode", Boolean(isDetailActive));
  }

  function getDetailSocialFooterHtml() {
    return `
      <div class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div class="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161B22] p-5 sm:p-6">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div class="space-y-1">
              <div class="text-xs font-mono uppercase tracking-wider text-purple-700 dark:text-purple-400 font-semibold">
                Connect with MD. Juwel Rana
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                First-Party Data Architect &bull; sGTM, GA4, Meta CAPI &amp; CRM Attribution
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Need help fixing cross-domain/iframe tracking, server-side GTM, or CRM offline conversion pipelines? Reach out directly or explore more technical notes.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="https://wa.link/h16xqx"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition"
              >
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onclick="copyEmail(this)"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-slate-800 dark:text-slate-200 hover:border-purple-600 transition"
              >
                <span>digitrackerbd@gmail.com</span>
              </button>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-slate-600 dark:text-slate-400">
            <a href="https://juwelanalytics.pages.dev/" target="_blank" rel="noopener noreferrer" class="hover:text-purple-700 dark:hover:text-purple-400 hover:underline">
              Portfolio
            </a>
            <span>&bull;</span>
            <a href="https://www.linkedin.com/in/analyticsfixer/" target="_blank" rel="noopener noreferrer" class="hover:text-purple-700 dark:hover:text-purple-400 hover:underline">
              LinkedIn (@analyticsfixer)
            </a>
            <span>&bull;</span>
            <a href="https://www.youtube.com/@analyticsfixer" target="_blank" rel="noopener noreferrer" class="hover:text-purple-700 dark:hover:text-purple-400 hover:underline">
              YouTube (@analyticsfixer)
            </a>
            <span>&bull;</span>
            <a href="https://www.facebook.com/analyticsfixer" target="_blank" rel="noopener noreferrer" class="hover:text-purple-700 dark:hover:text-purple-400 hover:underline">
              Facebook
            </a>
            <span>&bull;</span>
            <a href="https://x.com/juwelanalytics" target="_blank" rel="noopener noreferrer" class="hover:text-purple-700 dark:hover:text-purple-400 hover:underline">
              X (@juwelanalytics)
            </a>
          </div>
        </div>
      </div>
    `;
  }

  function getNewsletterBannerHtml() {
    if (bannerDismissed) return "";
    return `
      <div id="newsletterBanner" class="relative my-7 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 text-white px-4 py-3.5 sm:px-6 sm:py-4 shadow-sm">
        <button
          id="dismissNewsletterBanner"
          type="button"
          aria-label="Close banner"
          class="absolute top-2.5 right-3 text-white/80 hover:text-white text-sm leading-none font-bold px-1.5 py-0.5 rounded transition"
        >&times;</button>

        <div class="max-w-2xl mx-auto text-center">
          <h3 class="text-sm sm:text-base font-bold tracking-tight">Attribution &amp; Tracking Notes</h3>
          <p class="mt-1 text-xs text-purple-100 leading-snug">
            Stop Guessing. Scale Your Business with Maximum Accurate Data to make a data-driven decision for your highest business growth &mdash; from <span class="underline underline-offset-2 font-medium text-white">MD. Juwel Rana</span>.
          </p>

          <form id="newsletterBannerForm" class="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 max-w-lg mx-auto">
            <input
              id="newsletterEmailInput"
              type="email"
              required
              placeholder="Enter your email for field notes"
              class="flex-1 px-3.5 py-2 rounded-lg bg-white text-slate-800 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-white/80"
            />
            <button
              type="submit"
              class="px-4 py-2 rounded-lg bg-indigo-950/85 hover:bg-indigo-950 text-white text-xs sm:text-sm font-semibold transition shrink-0"
            >Notify Me</button>
          </form>
          <p id="newsletterFeedback" class="hidden mt-1.5 text-[11px] font-mono text-emerald-200"></p>
        </div>
      </div>
    `;
  }

  function mountNewsletterBanner() {
    if (!topPostSlot) return;
    document.getElementById("newsletterBanner")?.remove();
    if (!topPostSlot.querySelector("article") || bannerDismissed) return;

    topPostSlot.insertAdjacentHTML("afterend", getNewsletterBannerHtml());

    document.getElementById("dismissNewsletterBanner")?.addEventListener("click", () => {
      bannerDismissed = true;
      document.getElementById("newsletterBanner")?.remove();
    });

    document.getElementById("newsletterBannerForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("newsletterEmailInput");
      const feedback = document.getElementById("newsletterFeedback");
      if (!input || !input.value.trim()) return;
      if (feedback) {
        feedback.textContent = `Subscribed (${input.value.trim()}) — field notes coming soon.`;
        feedback.classList.remove("hidden");
      }
      input.value = "";
    });
  }

  function mountTopAttributionStrip() {
    const scrollSection = document.getElementById("scrollSection");
    if (!scrollSection) return;
    if (document.getElementById("topAttributionStrip")) return;

    const stripHtml = `
      <div id="topAttributionStrip" class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161B22] px-5 sm:px-8 py-2 text-center text-xs text-slate-600 dark:text-slate-400">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-purple-600 inline-block"></span>
          <span>2026 Attribution Notes: First-Party sGTM, CRM OCT, GA4 Custom Reporting &amp; BigQuery SQL &mdash;</span>
          <a href="/#aboutSection" onclick="if (typeof showSection === 'function') { showSection('about'); return false; }" class="text-purple-700 dark:text-purple-400 font-medium hover:underline">View Full Stack</a>
        </span>
      </div>
    `;

    scrollSection.insertAdjacentHTML("afterbegin", stripHtml);
  }

  function syncPaginationStrip(isFiltering) {
    const homeSection = document.getElementById("homeSection");
    if (!homeSection) return;

    const labels = Array.from(homeSection.querySelectorAll("span")).filter((el) =>
      /^page\s+\d+\s+of\s+\d+$/i.test(el.textContent.trim())
    );

    labels.forEach((el) => {
      el.textContent = `page ${currentPage} of ${totalPages}`;
      const strip = el.parentElement;
      if (strip) {
        strip.classList.toggle("hidden", Boolean(isFiltering));
      }
    });
  }

  function renderCardVisual(post, isDetail = false) {
    const v = post.visual || {};
    const mode = v.mode || (post.kind === "Tips" ? "tip" : "flow");
    const header = escapeHtml(
      v.header ||
        (post.kind === "Tips"
          ? "#TrackingTips &bull; Field Note"
          : post.thumbBadge || "LAB ARCHITECTURE")
    );
    const mainBox = escapeHtml(
      v.mainBox || post.thumbTitle || "sGTM / GA4 Pipeline"
    );
    const subCode = escapeHtml(
      v.subCode || "event_id: matched &bull; 200 OK"
    );
    const statusText = escapeHtml(
      v.statusText ||
        (mode === "problem"
          ? "??? MISMATCH"
          : mode === "dashboard"
          ? "KPI +38% ROAS"
          : "VERIFIED 200")
    );
    const footerNote = escapeHtml(
      v.footerNote || post.thumbTitle || "First-Party Attribution"
    );

    const sizeClass = isDetail
      ? "w-full max-w-2xl h-52 sm:h-60 my-5"
      : "w-full sm:w-64 h-36 sm:h-40 shrink-0";

    let badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-400/40";
    let accentBorder = "border-sky-400/35";
    let pointerColor = "#38bdf8";

    if (mode === "problem") {
      badgeClass = "bg-rose-500/25 text-rose-200 border-rose-400/60";
      accentBorder = "border-rose-400/60";
      pointerColor = "#fb7185";
    } else if (mode === "tip") {
      badgeClass = "bg-amber-400/20 text-amber-200 border-amber-300/50";
      accentBorder = "border-amber-300/45";
      pointerColor = "#f43f5e";
    } else if (mode === "dashboard") {
      badgeClass = "bg-indigo-400/25 text-indigo-200 border-indigo-300/50";
      accentBorder = "border-indigo-300/45";
      pointerColor = "#818cf8";
    }

    const isLightLab = mode === "tip" || mode === "problem";

    if (isLightLab) {
      return `
        <div class="relative ${sizeClass} rounded-xl overflow-hidden border border-slate-300/90 dark:border-slate-700 bg-slate-100 shadow-sm flex flex-col justify-between select-none">
          <div class="bg-[#163a63] text-white px-3.5 py-2 flex items-center justify-between gap-2">
            <span class="font-mono text-[10.5px] sm:text-xs font-bold tracking-tight truncate">${header}</span>
            <span class="w-2 h-2 rounded-full bg-rose-400 shrink-0"></span>
          </div>

          <div class="px-4 py-2 flex-1 flex flex-col justify-center bg-gradient-to-b from-white to-slate-100">
            <div class="bg-white border ${
              mode === "problem"
                ? "border-rose-400 ring-1 ring-rose-300/60"
                : "border-slate-300"
            } rounded-lg px-3.5 py-2.5 shadow-xs">
              <div class="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-mono text-slate-500 border-b border-slate-100 pb-1 mb-1.5">
                <span class="truncate font-semibold text-slate-700">${mainBox}</span>
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  mode === "problem"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-emerald-100 text-emerald-700"
                }">${statusText}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <code class="text-[10.5px] sm:text-xs font-mono font-semibold ${
                  mode === "problem" ? "text-rose-600" : "text-slate-800"
                } truncate">${subCode}</code>
                <svg class="w-7 h-4 shrink-0" viewBox="0 0 28 14" fill="none">
                  <path d="M26 7H4M4 7L9 2.5M4 7L9 11.5" stroke="${pointerColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white/95 border-t border-slate-200 px-3.5 py-1.5 flex items-center justify-between gap-2">
            <span class="text-[10.5px] sm:text-xs font-semibold text-slate-700 truncate">${footerNote}</span>
            <span class="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-900 text-white shrink-0">LAB</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="relative ${sizeClass} rounded-xl bg-gradient-to-br ${escapeHtml(
        post.thumbBg
      )} p-4 flex flex-col justify-between text-white overflow-hidden shadow-sm border border-white/10 select-none">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-rose-400/90 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-amber-300/90 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400/90 shrink-0"></span>
            <span class="ml-1 font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-white/85 truncate">${header}</span>
          </div>
          <span class="font-mono text-[9px] px-2 py-0.5 rounded border ${badgeClass} shrink-0">${statusText}</span>
        </div>

        <div class="my-auto bg-slate-950/55 border ${accentBorder} rounded-lg p-3 space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-[10.5px] sm:text-xs font-mono text-sky-200">
            <span class="truncate font-semibold">${mainBox}</span>
            <svg class="w-6 h-3.5 shrink-0" viewBox="0 0 24 12" fill="none">
              <path d="M2 6H20M20 6L15 2M20 6L15 10" stroke="${pointerColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="font-mono text-[10px] sm:text-[11px] text-slate-300 bg-black/35 rounded px-2 py-1 truncate border border-white/5">
            ${subCode}
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-white/95 leading-tight">
          <span class="truncate">${footerNote}</span>
          <span class="font-mono text-[9.5px] text-white/70 shrink-0">sGTM &bull; BI</span>
        </div>
      </div>
    `;
  }

  function renderCardHtml(post, isFirst) {
    return `
      <article class="${
        isFirst ? "pb-6" : "pb-7"
      } border-b border-slate-200/80 dark:border-slate-800 group">
        <a href="?post=${encodeURIComponent(post.id)}" data-post-id="${escapeHtml(
      post.id
    )}" class="post-link flex flex-col sm:flex-row gap-5 items-start">
          ${renderCardVisual(post, false)}
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 dark:text-slate-500 mb-1.5">
              <span>${escapeHtml(post.date)}</span>
              <span>&bull;</span>
              <span class="text-purple-700 dark:text-purple-400 font-medium">${escapeHtml(
                post.category
              )}</span>
            </div>
            <h2 class="text-lg sm:text-[19px] font-bold text-slate-800 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors leading-snug mb-2">
              ${escapeHtml(post.title)}
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-3">
              ${escapeHtml(post.summary)}
            </p>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500 font-mono">
              <div class="flex flex-wrap gap-1.5">
                ${(post.tags || [])
                  .map((t) => `<span>#${escapeHtml(t)}</span>`)
                  .join(" ")}
              </div>
              <span class="text-purple-700 dark:text-purple-400 group-hover:translate-x-0.5 transition-transform">Read more &rarr;</span>
            </div>
          </div>
        </a>
      </article>
    `;
  }

  function getPageUrl(pageNum) {
    return pageNum <= 1 ? "/" : `/page/${pageNum}/`;
  }

  function getPostPermalink(postId) {
    const base = getPageUrl(currentPage);
    return `${base}?post=${encodeURIComponent(postId)}`;
  }

  function getFilteredPosts() {
    return posts.filter((p) => {
      const matchCat = activeCat === "All" || p.category === activeCat;
      const matchType = !activeType || p.kind === activeType;
      const q = activeQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchType && matchQ;
    });
  }

  function bindPostLinks(container) {
    if (!container) return;
    container.querySelectorAll(".post-link").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const id = el.getAttribute("data-post-id");
        openPostDetail(id, true);
      });
    });
  }

  function renderPostList() { mountTopAttributionStrip();
    const isFiltering =
      activeCat !== "All" || activeQuery.trim() !== "" || activeType !== "";
    const filtered = getFilteredPosts();

    let visiblePosts = [];
    if (isFiltering) {
      visiblePosts = filtered;
      if (filterBanner && filterStatusText) {
        filterBanner.classList.remove("hidden");
        filterBanner.classList.add("flex");
        const parts = [];
        if (activeCat !== "All") parts.push(`Category: ${activeCat}`);
        if (activeType) parts.push(`Type: ${activeType}`);
        if (activeQuery.trim()) parts.push(`Search: "${activeQuery.trim()}"`);
        filterStatusText.textContent = `Showing ${filtered.length} matching post(s) across all pages (${parts.join(" &bull; ")})`;
      }
    } else {
      if (filterBanner) {
        filterBanner.classList.add("hidden");
        filterBanner.classList.remove("flex");
      }
      const start = (currentPage - 1) * perPage;
      visiblePosts = posts.slice(start, start + perPage);
    }

    if (topPostSlot && restPostsSlot) {
      if (!visiblePosts.length) {
        topPostSlot.innerHTML = `<div class="py-10 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800 rounded-xl">No matching posts found.</div>`;
        restPostsSlot.innerHTML = "";
      } else {
        topPostSlot.innerHTML = renderCardHtml(visiblePosts[0], true);
        restPostsSlot.innerHTML = visiblePosts
          .slice(1)
          .map((p) => renderCardHtml(p, false))
          .join("");
      }
      mountNewsletterBanner();
      syncPaginationStrip(isFiltering);
      bindPostLinks(topPostSlot);
      bindPostLinks(restPostsSlot);
    } else if (fallbackListView) {
      const cardsHtml = visiblePosts.length
        ? visiblePosts.map((p, idx) => renderCardHtml(p, idx === 0)).join("")
        : `<div class="py-12 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800 rounded-xl">No matching posts found.</div>`;

      const paginationHtml = isFiltering
        ? ""
        : `
        <nav aria-label="Pagination" class="pt-8 pb-4 flex items-center justify-between gap-4 font-mono text-xs">
          <div class="flex items-center gap-3">
            ${
              currentPage > 1
                ? `<a href="${getPageUrl(currentPage - 1)}" class="px-4 py-2.5 rounded border border-slate-300 dark:border-slate-700 text-purple-700 dark:text-purple-400">&lsaquo; NEWER POSTS</a>`
                : `<span class="px-4 py-2.5 rounded border border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700">&lsaquo; NEWER POSTS</span>`
            }
            ${
              currentPage < totalPages
                ? `<a href="${getPageUrl(currentPage + 1)}" class="px-4 py-2.5 rounded border border-slate-300 dark:border-slate-700 text-purple-700 dark:text-purple-400">OLDER POSTS &rsaquo;</a>`
                : `<span class="px-4 py-2.5 rounded border border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700">OLDER POSTS &rsaquo;</span>`
            }
          </div>
          <div class="text-slate-500 dark:text-slate-400">page ${currentPage} of ${totalPages}</div>
        </nav>
      `;
      fallbackListView.innerHTML = cardsHtml + paginationHtml;
      bindPostLinks(fallbackListView);
    }
  }

  function setListHidden(hidden) {
    if (topPostSlot) topPostSlot.classList.toggle("hidden", hidden);
    if (restPostsSlot) restPostsSlot.classList.toggle("hidden", hidden);
    const banner = document.getElementById("newsletterBanner");
    if (banner) banner.classList.toggle("hidden", hidden);
    if (fallbackListView) fallbackListView.classList.toggle("hidden", hidden);
  }

  function openPostDetail(postId, pushState) { mountTopAttributionStrip();
    const post = posts.find((p) => p.id === postId);
    if (!post || !detailView) return;

    const permalink = getPostPermalink(post.id);
    if (pushState) {
      window.history.pushState({ post: post.id }, "", permalink);
    }

    document.title = `${post.title} — MD. Juwel`;
    setListHidden(true);
    applyDetailReaderLayout(true);
    detailView.classList.remove("hidden");

    detailView.innerHTML = `
      <div class="mb-6 pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <button id="backToListBtn" type="button" class="inline-flex items-center gap-1.5 text-xs font-mono px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-purple-600 hover:text-purple-700 dark:hover:text-purple-400 transition">
          &larr; Back to Page ${currentPage}
        </button>
        <span class="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate">${escapeHtml(
          window.location.origin + permalink
        )}</span>
      </div>

      <article class="blog-article">
        <div class="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 dark:text-slate-500 mb-3">
          <span>${escapeHtml(post.date)}</span>
          <span>&bull;</span>
          <span class="text-purple-700 dark:text-purple-400 font-semibold">${escapeHtml(
            post.category
          )}</span>
          <span>&bull;</span>
          <span>${escapeHtml(post.kind)}</span>
        </div>

        ${renderCardVisual(post, true)}

        <div class="prose-content text-slate-700 dark:text-slate-300 leading-relaxed space-y-4 text-[15px] sm:text-base mt-5">
          ${post.body}
        </div>

        <div class="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          ${(post.tags || [])
            .map(
              (t) =>
                `<span class="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">#${escapeHtml(
                  t
                )}</span>`
            )
            .join("")}
        </div>

        ${getDetailSocialFooterHtml()}
      </article>
    `;

    document.getElementById("backToListBtn")?.addEventListener("click", () => {
      closePostDetail(true);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closePostDetail(pushState) {
    if (!detailView) return;
    detailView.classList.add("hidden");
    detailView.innerHTML = "";
    applyDetailReaderLayout(false);
    setListHidden(false);
    if (pushState) {
      window.history.pushState({}, "", getPageUrl(currentPage));
    }
  }

  window.filterQuery = function (q) {
    activeQuery = q || "";
    if (searchBox) searchBox.value = activeQuery;
    if (clearSearch) clearSearch.classList.toggle("hidden", !activeQuery.trim());
    closePostDetail(false);
    renderPostList();
  };

  window.filterType = function (type) {
    activeType = type || "";
    activeCat = "All";
    closePostDetail(false);
    renderPostList();
  };

  window.resetAll = function () {
    activeCat = "All";
    activeQuery = "";
    activeType = "";
    if (searchBox) searchBox.value = "";
    if (clearSearch) clearSearch.classList.add("hidden");
    document.querySelectorAll(".cat-pill").forEach((b) => {
      const isAll = b.getAttribute("data-cat") === "All";
      b.classList.toggle("bg-purple-700", isAll);
      b.classList.toggle("text-white", isAll);
    });
    closePostDetail(false);
    renderPostList();
  };

  if (searchBox) {
    searchBox.addEventListener("input", (e) => {
      activeQuery = e.target.value;
      if (clearSearch) {
        clearSearch.classList.toggle("hidden", !activeQuery.trim());
      }
      closePostDetail(false);
      renderPostList();
    });
  }

  if (clearSearch) {
    clearSearch.addEventListener("click", () => {
      window.filterQuery("");
    });
  }

  document.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.getAttribute("data-cat") || "All";
      activeType = "";
      document.querySelectorAll(".cat-pill").forEach((b) => {
        b.classList.remove("bg-purple-700", "text-white");
      });
      btn.classList.add("bg-purple-700", "text-white");
      closePostDetail(false);
      renderPostList();
    });
  });

  window.addEventListener("popstate", () => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("post");
    if (p) {
      openPostDetail(p, false);
    } else {
      closePostDetail(false);
      renderPostList();
    }
  });

  const initialParams = new URLSearchParams(window.location.search);
  const initialPost = initialParams.get("post");
  renderPostList();
  if (initialPost) {
    openPostDetail(initialPost, false);
  }
})();
