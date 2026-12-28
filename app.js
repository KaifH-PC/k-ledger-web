(() => {
  const OWNER_EMAIL = "kaif5.kh@gmail.com";
  const RELEASES_LIST_API = "https://api.github.com/repos/KaifH-PC/k-ledger-web/releases?per_page=5";
  const MAX_RELEASES_SHOWN = 3;
  const MAX_BULLETS_PER_RELEASE = 4;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ensure js-ready is set even on subpages without inline head snippet
  document.documentElement.classList.add("js-ready");

  // 1. Sticky header scroll state
  const header = document.getElementById("siteHeader");
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Weighted Scroll-Reveal Animations (IntersectionObserver)
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => revealObs.observe(el));
    }
  }

  // 4. Lazy-Hydrate Videos + Off-Screen Auto-Pause (Zero Initial Payload Bloat)
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  function hydrateVideoSource(vid) {
    if (!vid || vid.dataset.hydrated === "1") return;
    const src = vid.getAttribute("data-src");
    if (!src) return;
    vid.dataset.hydrated = "1";
    const source = document.createElement("source");
    source.src = src;
    source.type = "video/mp4";
    vid.insertBefore(source, vid.firstChild);
    vid.preload = "metadata";
    vid.load();
  }

  // 4a. Desktop-Only Deferred Hero Background Video (after window.load -> 0 LCP impact)
  const heroVideo = document.querySelector('video[data-desktop-only="1"]');
  if (heroVideo && !prefersReducedMotion && !saveData && window.innerWidth >= 768) {
    window.addEventListener("load", () => {
      const startHero = () => {
        heroVideo.addEventListener("canplay", () => {
          heroVideo.classList.add("is-loaded");
        }, { once: true });
        hydrateVideoSource(heroVideo);
        const p = heroVideo.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(startHero, { timeout: 1200 });
      } else {
        setTimeout(startHero, 350);
      }
    }, { once: true });
  }

  // 4b. Below-the-Fold Lazy Videos (Poster at 550px ahead, Stream & Autoplay at 220px, Pause off-screen)
  const lazyVideos = document.querySelectorAll('video[data-lazy-video="1"]');
  if (lazyVideos.length) {
    lazyVideos.forEach((vid) => {
      vid.dataset.autoPaused = "0";
      vid.dataset.userPaused = "0";
      vid.addEventListener("pause", () => {
        if (vid.dataset.autoPaused !== "1") vid.dataset.userPaused = "1";
      });
      vid.addEventListener("play", () => {
        vid.dataset.userPaused = "0";
        vid.dataset.autoPaused = "0";
      });
      // Fallback if user taps controls before observer fires
      vid.addEventListener("pointerdown", () => {
        if (vid.dataset.poster && !vid.poster) vid.poster = vid.dataset.poster;
        hydrateVideoSource(vid);
      }, { once: true, passive: true });
    });

    if ("IntersectionObserver" in window) {
      const posterObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const vid = entry.target;
            const pUrl = vid.getAttribute("data-poster");
            if (pUrl && !vid.poster) vid.poster = pUrl;
            obs.unobserve(vid);
          });
        },
        { rootMargin: "550px 0px" }
      );

      const playObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              const pUrl = vid.getAttribute("data-poster");
              if (pUrl && !vid.poster) vid.poster = pUrl;
              if (!saveData) hydrateVideoSource(vid);
              if (!prefersReducedMotion && !saveData && vid.dataset.userPaused !== "1" && vid.paused) {
                vid.dataset.autoPaused = "0";
                const p = vid.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
              }
            } else if (!vid.paused) {
              vid.dataset.autoPaused = "1";
              vid.pause();
            }
          });
        },
        { rootMargin: "220px 0px", threshold: 0.05 }
      );

      lazyVideos.forEach((vid) => {
        posterObs.observe(vid);
        playObs.observe(vid);
      });
    } else {
      lazyVideos.forEach((vid) => {
        const pUrl = vid.getAttribute("data-poster");
        if (pUrl) vid.poster = pUrl;
        hydrateVideoSource(vid);
      });
    }
  }

  // 5. Active Navbar Section Highlight + Handbook Sticky TOC Highlight
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length && "IntersectionObserver" in window) {
    const sectionMap = new Map();
    navLinks.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      const sec = id && document.getElementById(id);
      if (sec) sectionMap.set(sec, link);
    });

    if (sectionMap.size) {
      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navLinks.forEach((l) => l.classList.remove("active"));
              const active = sectionMap.get(entry.target);
              if (active) active.classList.add("active");
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
      );
      sectionMap.forEach((_, sec) => navObs.observe(sec));
    }
  }

  const tocLinks = Array.from(document.querySelectorAll('.hb-toc a[href^="#"]'));
  if (tocLinks.length && "IntersectionObserver" in window) {
    const tocMap = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute("href").slice(1);
      const sec = id && document.getElementById(id);
      if (sec) tocMap.set(sec, link);
    });

    if (tocMap.size) {
      const tocObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tocLinks.forEach((l) => l.classList.remove("active"));
              const active = tocMap.get(entry.target);
              if (active) active.classList.add("active");
            }
          });
        },
        { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
      );
      tocMap.forEach((_, sec) => tocObs.observe(sec));
    }
  }

  // Handbook Print / Save PDF button
  const printBtn = document.getElementById("printHandbookBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // 6. Smooth Accessible FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      item.classList.toggle("is-open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  // 7. Interactive Screen Explorer (Locked Stage, Multi-View Chips, Prev/Next + Arrow Keys)
  const SCREENS = {
    dashboard: {
      tag: "LIVE DASHBOARD, CREDIT ALERTS & GLOBAL SEARCH (Alt+1)",
      title: "Track today's sales, real profit, overdue credits, and expiry alerts at a glance.",
      desc: "Instant Cash/UPI/Card breakdown, live estimated profit margin, Owner & Manager Credit Pending Alerts (30d / 6m / Custom) with manual WhatsApp/SMS/Email follow-ups, batch expiry alerts, and global omnibox search (/).",
      views: [
        { src: "01_dashboard.webp", label: "Light Mode", dark: false },
        { src: "01b_dashboard_dark.webp", label: "Dark Mode", dark: true }
      ]
    },
    repairs: {
      tag: "UNIVERSAL MULTI-TRADE REPAIR DESK (Alt+3)",
      title: "Switch between Kanban Board, List views, and 5 customizable industry presets.",
      desc: "Track jobs across Received, Diagnosing, Waiting, In Repair, Ready, and Delivered with assigned technicians, shelf locations, local condition photos, unified Parts & Labor, and Serial/IMEI service history.",
      views: [
        { src: "04_repair_board.webp", label: "Kanban Board", dark: false },
        { src: "04b_repair_list.webp", label: "List (Light)", dark: false },
        { src: "04c_repair_list_dark.webp", label: "List (Dark)", dark: true },
        { src: "04g_repair_settings.webp", label: "Trade Presets & Alerts", dark: false }
      ]
    },
    gst: {
      tag: "CA-READY GSTR-1 V2.2, GSTR-2B & GSTR-3B SUITE (Ctrl+7)",
      title: "Complete 3-return GST compliance offline — ready for your CA in one click.",
      desc: "Export official 9-sheet GSTR-1 V2.2 (.xlsx) workbooks, GSTR-2B Purchase Registers for ITC matching, and GSTR-3B net liability summaries (Tables 3.1, 3.2, 4, 6.1) with pre-export HSN and GSTIN checks.",
      views: [
        { src: "10_gst_returns.webp", label: "Light Mode", dark: false },
        { src: "10b_gst_returns_dark.webp", label: "Dark Mode", dark: true }
      ]
    },
    billing: {
      tag: "INDIAN A4 GST INVOICES, ATOMIC EDIT BILL & ESTIMATES (F10)",
      title: "Clean A4 Tax Invoices with per-item warranties, plus quotations & proforma invoices.",
      desc: "Print HSN, CGST/SGST/IGST, serial numbers, and per-item warranty notes. Fix counter mistakes anytime using Atomic Edit Bill, or issue non-accounting quotations (QT-) and proforma invoices (PI-) that stay excluded from GST until converted.",
      views: [
        { src: "06_a4_gst_invoice.webp", label: "A4 Invoice Top", dark: false },
        { src: "06b_a4_gst_invoice_totals.webp", label: "Totals & Signatory", dark: false },
        { src: "06c_quotation.webp", label: "Quotation (F10)", dark: false },
        { src: "06d_proforma.webp", label: "Proforma (F10)", dark: false }
      ]
    },
    thermal: {
      tag: "DUAL-PRINTER 80MM & 58MM THERMAL SLIPS",
      title: "Dedicated thermal & A4 routing in one keypress — no Windows printer switching.",
      desc: "Configure your thermal receipt printer and A4 laser/inkjet printer independently. Prints item serials, optional warranty notes, and GST summaries with USB barcode scanner support right out of the box.",
      views: [
        { src: "05_thermal_bill.webp", label: "80mm Thermal Slip", dark: false }
      ]
    },
    analytics: {
      tag: "PRO · REVENUE ANALYTICS, NET PROFIT & UNIFIED ACTIVITY LOG (Alt+4)",
      title: "Daily, monthly & yearly Sales vs. Repair revenue — plus net profit after freight.",
      desc: "Switch between Pie and Bar charts, track Sales and Repair revenue side by side with transport deductions, or audit every bill, return, move, and stock count from the Bills & Activity ledger.",
      views: [
        { src: "05b_revenue_analytics.webp", label: "Analytics (Pie)", dark: true },
        { src: "05a_bills_activity.webp", label: "Bills & Activity", dark: true }
      ]
    },
    suppliers: {
      tag: "OWNER-ONLY SUPPLIERS, KHATA & PAYABLES (Alt+5)",
      title: "Track wholesaler bills, payouts, and pending balances in Tally style.",
      desc: "Switch between Bill-Wise and Item-Wise purchase entry (Ctrl+H) with duplicate bill blocking, compare supplier balances in Bar or Pie charts, store multiple bank/UPI accounts, and open any party's Khata ledger.",
      views: [
        { src: "02_suppliers_payables.webp", label: "Parties & Balances", dark: false },
        { src: "02c_suppliers_bar.webp", label: "Bar Chart", dark: false },
        { src: "02b_suppliers_pie.webp", label: "Pie Chart", dark: false }
      ]
    },
    banking: {
      tag: "OWNER-ONLY MULTI-BANK LEDGER & CHEQUE REGISTER (Alt+6)",
      title: "Track multiple bank accounts, UPI inflows, NEFT payouts, and cheques.",
      desc: "Monitor CURRENT, SAVINGS, and OD accounts side by side across B2C Collections, B2B Banking, and Cheque Register tabs — plus 1-click Deposit to Bank for counter cash transfers.",
      views: [
        { src: "09_bank_ledger.webp", label: "Bank Ledger", dark: false }
      ]
    },
    stock: {
      tag: "MULTI-GODOWN, SERIALS, RACKS & COUNTER PRIVACY (Alt+2)",
      title: "Split Shop Floor and Godown stock with per-unit Serial/IMEI tracking.",
      desc: "Move stock silently (Alt+M), organize shelves in the 2-Panel Rack Manager (Alt+L), enforce FEFO expiry blocks, and let Staff quote clear Sell Rates while keeping Min Rate floors and Valuation locked to the Owner.",
      views: [
        { src: "03_stock_catalog.webp", label: "Light Mode", dark: false },
        { src: "03b_stock_catalog_dark.webp", label: "Dark Mode", dark: true }
      ]
    },
    stickers: {
      tag: "OFFLINE RETAIL TAGS, RACK LABELS & PHONE QR LAN (Alt+B)",
      title: "Print leak-free Mall-Style product tags, rack labels, and connect phones over Wi-Fi.",
      desc: "Generate customer-facing Retail Tags (shop name, category, MRP, 1D/2D barcode) and scannable RACK shelf labels — or scan the local LAN QR code to pair a second PC or phone camera barcode scanner offline.",
      views: [
        { src: "08_barcode_stickers.webp", label: "Product Tags", dark: true },
        { src: "08b_rack_labels.webp", label: "Rack Labels", dark: false },
        { src: "07_connect_phone_qr.webp", label: "Phone QR & LAN", dark: false }
      ]
    }
  };

  const tabBtns = document.querySelectorAll(".tab-btn");
  const imgEl = document.getElementById("activeScreenImg");
  const visualWrap = document.getElementById("screenVisualWrap");
  const tagEl = document.getElementById("activeScreenTag");
  const titleEl = document.getElementById("activeScreenTitle");
  const descEl = document.getElementById("activeScreenDesc");
  const counterEl = document.getElementById("activeViewCounter");
  const chipsWrap = document.getElementById("screenViewChips");
  const prevBtn = document.getElementById("screenPrevBtn");
  const nextBtn = document.getElementById("screenNextBtn");

  const tabOrder = Array.from(tabBtns).map((b) => b.dataset.tab);
  let activeIdx = 0;
  let activeViewIdx = 0;
  let autoTimer = null;
  let isPaused = false;
  let swapToken = 0;

  function applyImage(view, altText) {
    if (!imgEl || !view) return;
    const tok = ++swapToken;
    if (visualWrap) visualWrap.classList.toggle("is-dark-bg", Boolean(view.dark));
    imgEl.style.opacity = "0.28";
    const loader = new Image();
    loader.onload = () => {
      if (tok !== swapToken) return;
      imgEl.src = view.src;
      imgEl.alt = altText;
      imgEl.style.opacity = "1";
    };
    loader.onerror = () => {
      if (tok !== swapToken) return;
      imgEl.src = view.src;
      imgEl.alt = altText;
      imgEl.style.opacity = "1";
    };
    loader.src = view.src;
  }

  function renderChips(data) {
    if (!chipsWrap || !counterEl) return;
    chipsWrap.innerHTML = "";
    const views = data.views || [];
    if (views.length <= 1) {
      counterEl.hidden = true;
      return;
    }
    counterEl.hidden = false;
    counterEl.textContent = `${activeViewIdx + 1} / ${views.length}`;
    views.forEach((v, vi) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "view-chip" + (vi === activeViewIdx ? " active" : "");
      btn.textContent = v.label;
      btn.addEventListener("click", () => {
        activeViewIdx = vi;
        applyImage(v, `${data.title} — ${v.label}`);
        renderChips(data);
        scheduleAuto(11000);
      });
      chipsWrap.appendChild(btn);
    });
  }

  function showTab(index, viewIndex = 0) {
    const key = tabOrder[index];
    const data = SCREENS[key];
    if (!data || !imgEl || !tagEl || !titleEl || !descEl) return;
    activeIdx = index;
    activeViewIdx = Math.max(0, Math.min(data.views.length - 1, viewIndex));

    tabBtns.forEach((b, i) => {
      const isCurrent = i === index;
      b.classList.toggle("active", isCurrent);
      b.setAttribute("aria-selected", String(isCurrent));
    });

    const v = data.views[activeViewIdx];
    applyImage(v, `${data.title} — ${v.label}`);
    tagEl.textContent = data.tag;
    titleEl.textContent = data.title;
    descEl.textContent = data.desc;
    renderChips(data);
  }

  function scheduleAuto(delayMs = 6000) {
    clearTimeout(autoTimer);
    if (tabOrder.length <= 1) return;
    autoTimer = setTimeout(() => {
      if (!isPaused) showTab((activeIdx + 1) % tabOrder.length, 0);
      scheduleAuto(6000);
    }, delayMs);
  }

  if (tabBtns.length && imgEl) {
    // Initialize chips on first load
    const initData = SCREENS[tabOrder[0]];
    if (initData) renderChips(initData);

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        showTab(idx, 0);
        scheduleAuto(11000);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        showTab((activeIdx - 1 + tabOrder.length) % tabOrder.length, 0);
        scheduleAuto(11000);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        showTab((activeIdx + 1) % tabOrder.length, 0);
        scheduleAuto(11000);
      });
    }

    const stageEl = document.querySelector(".screen-stage");
    if (stageEl) {
      stageEl.addEventListener("mouseenter", () => { isPaused = true; });
      stageEl.addEventListener("mouseleave", () => { isPaused = false; });
      stageEl.addEventListener("touchstart", () => { scheduleAuto(11000); }, { passive: true });
    }

    // Keyboard Left/Right navigation when explorer is in view and no modal/input is active
    window.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (!document.querySelector(".modal-backdrop:not([hidden])") && stageEl) {
        const rect = stageEl.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          showTab(
            e.key === "ArrowRight"
              ? (activeIdx + 1) % tabOrder.length
              : (activeIdx - 1 + tabOrder.length) % tabOrder.length,
            0
          );
          scheduleAuto(11000);
        }
      }
    });

    scheduleAuto(6000);
  }

  // 8. Modals (Download & Privacy-Safe Email Contact)
  const dlModal = document.getElementById("downloadModal");
  const ctModal = document.getElementById("contactModal");
  const reqPlan = document.getElementById("reqPlan");
  const reqShop = document.getElementById("reqShop");
  const reqCode = document.getElementById("reqCode");
  const reqNotes = document.getElementById("reqNotes");
  const reqMultiFy = document.getElementById("reqMultiFy");
  const mailtoSubmit = document.getElementById("mailtoSubmit");
  const copyBtn = document.getElementById("copyRequestBtn");

  const openModal = (el) => {
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeAllModals = () => {
    [dlModal, ctModal].forEach((m) => { if (m) m.hidden = true; });
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-download]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(dlModal));
  });

  document.querySelectorAll("[data-open-contact]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = btn.getAttribute("data-open-contact") || "";
      if (reqPlan && preset) {
        const p = preset.toLowerCase();
        const key = p.includes("standard") ? "standard"
          : p.includes("custom") ? "custom"
          : p.includes("renewal") || p.includes("fy") || p.includes("amc") ? "renewal"
          : p.includes("demo") || p.includes("support") || p.includes("extension") ? "demo"
          : "pro";
        for (const opt of reqPlan.options) {
          if (opt.value.toLowerCase().includes(key)) {
            reqPlan.value = opt.value;
            break;
          }
        }
        if (reqMultiFy) reqMultiFy.checked = false;
      }
      syncRequestMailto();
      openModal(ctModal);
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });

  [dlModal, ctModal].forEach((m) => {
    if (!m) return;
    m.addEventListener("click", (e) => {
      if (e.target === m) closeAllModals();
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  function buildRequestText() {
    const plan = reqPlan ? reqPlan.value : "K-Ledger License";
    const shop = (reqShop?.value || "").trim() || "[My Shop Name]";
    const code = (reqCode?.value || "").trim() || "[Not installed yet / Demo]";
    const notes = (reqNotes?.value || "").trim();
    const stackFy = reqMultiFy && reqMultiFy.checked;
    const lines = [
      "Hi Kaif,",
      "",
      `I would like to inquire about: ${plan}`,
      `Shop Name: ${shop}`,
      `Device Code: ${code}`
    ];
    if (stackFy && !plan.toLowerCase().includes("demo")) {
      lines.push("Advance FY Renewal Stacking: Yes, please quote for +1 extra Financial Year renewal in advance (₹1,200/FY)");
    }
    if (notes) lines.push("", `Additional Notes: ${notes}`);
    lines.push("", "Please share the next steps. Thank you!");
    return lines.join("\n");
  }

  function syncRequestMailto() {
    if (!mailtoSubmit) return;
    const subject = encodeURIComponent(`K-Ledger Inquiry — ${reqPlan?.value || "License"}`);
    const body = encodeURIComponent(buildRequestText());
    mailtoSubmit.href = `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
  }

  [reqPlan, reqShop, reqCode, reqNotes, reqMultiFy].forEach((el) => {
    if (el) {
      el.addEventListener("input", syncRequestMailto);
      el.addEventListener("change", syncRequestMailto);
    }
  });
  syncRequestMailto();

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const text = buildRequestText();
      try {
        await navigator.clipboard.writeText(text);
        const old = copyBtn.textContent;
        copyBtn.textContent = "Copied! Paste into your email to kaif5.kh@gmail.com";
        setTimeout(() => { copyBtn.textContent = old; }, 2600);
      } catch {
        window.prompt("Copy this request text:", text);
      }
    });
  }

  // 9. Automatic GitHub Releases Version & Changelog Sync (Zero Floor Block!)
  function appendFormattedText(parent, text) {
    const tokenRe = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
    let last = 0;
    let match;
    while ((match = tokenRe.exec(text)) !== null) {
      if (match.index > last) {
        parent.appendChild(document.createTextNode(text.slice(last, match.index)));
      }
      const tok = match[0];
      if (tok.startsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = tok.slice(2, -2);
        parent.appendChild(strong);
      } else if (tok.startsWith("`")) {
        const code = document.createElement("code");
        code.textContent = tok.slice(1, -1);
        parent.appendChild(code);
      } else {
        const em = document.createElement("em");
        em.textContent = tok.slice(1, -1);
        parent.appendChild(em);
      }
      last = tokenRe.lastIndex;
    }
    if (last < text.length) {
      parent.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  function parseReleaseBullets(body) {
    if (!body) return [];
    const bullets = [];
    let skippingInstall = false;
    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (/^#{1,4}\s+/i.test(line)) {
        skippingInstall = /how to install|install\s*\/\s*update|downloads?/i.test(line);
        continue;
      }
      if (skippingInstall) continue;
      const m = line.match(/^[-*•]\s+(.+)$/);
      if (m) bullets.push(m[1].trim());
    }
    return bullets.slice(0, MAX_BULLETS_PER_RELEASE);
  }

  function syncGitHubReleases() {
  fetch(RELEASES_LIST_API)
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      if (!Array.isArray(list)) return;
      const published = list.filter((r) => r && !r.draft && !r.prerelease && r.tag_name);
      if (!published.length) return;

      const latest = published[0];
      const latestVer = latest.tag_name.startsWith("v") ? latest.tag_name : `v${latest.tag_name}`;

      document.querySelectorAll("[data-version-badge]").forEach((el) => {
        el.textContent = latestVer;
      });
      document.querySelectorAll("[data-version-text]").forEach((el) => {
        el.textContent = `Version ${latestVer.replace(/^v/, "")}`;
      });

      const exeAsset = (latest.assets || []).find((a) => /\.exe$/i.test(a.name));
      const dlLink = document.getElementById("directDownloadLink");
      if (dlLink && exeAsset && exeAsset.browser_download_url) {
        dlLink.href = exeAsset.browser_download_url;
        dlLink.textContent = `Download ${exeAsset.name} (${latestVer})`;
      }

      const changelogEl = document.getElementById("changelogList");
      if (changelogEl) {
        const frag = document.createDocumentFragment();
        published.slice(0, MAX_RELEASES_SHOWN).forEach((rel, idx) => {
          const ver = rel.tag_name.startsWith("v") ? rel.tag_name : `v${rel.tag_name}`;
          const rawTitle = (rel.name || ver).replace(/^K-Ledger\s+v?[\d.]+\s*[—–-]\s*/i, "").trim();
          const title = rawTitle && rawTitle.toLowerCase() !== ver.toLowerCase()
            ? rawTitle
            : `K-Ledger ${ver} Release`;
          const bullets = parseReleaseBullets(rel.body);

          const article = document.createElement("article");
          article.className = "log-item reveal is-visible";

          const meta = document.createElement("div");
          meta.className = "log-meta mono";
          const verSpan = document.createElement("span");
          verSpan.className = "log-ver";
          verSpan.textContent = ver;
          meta.appendChild(verSpan);

          if (idx === 0) {
            const tagSpan = document.createElement("span");
            tagSpan.className = "log-tag";
            tagSpan.textContent = "LATEST";
            meta.appendChild(tagSpan);
          }

          const bodyDiv = document.createElement("div");
          bodyDiv.className = "log-body";
          const h3 = document.createElement("h3");
          h3.textContent = title;
          bodyDiv.appendChild(h3);

          if (bullets.length) {
            const ul = document.createElement("ul");
            bullets.forEach((b) => {
              const li = document.createElement("li");
              appendFormattedText(li, b);
              ul.appendChild(li);
            });
            bodyDiv.appendChild(ul);
          }

          article.appendChild(meta);
          article.appendChild(bodyDiv);
          frag.appendChild(article);
        });

        changelogEl.innerHTML = "";
        changelogEl.appendChild(frag);
      }
    })
    .catch(() => {});
  }

  const scheduleReleaseSync = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(syncGitHubReleases, { timeout: 1500 });
    } else {
      setTimeout(syncGitHubReleases, 450);
    }
  };
  if (document.readyState === "complete") {
    scheduleReleaseSync();
  } else {
    window.addEventListener("load", scheduleReleaseSync, { once: true });
  }
})();
