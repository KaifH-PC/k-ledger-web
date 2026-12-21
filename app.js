(() => {
  const OWNER_EMAIL = "kaif5.kh@gmail.com";
  const RELEASES_LIST_API = "https://api.github.com/repos/KaifH-PC/k-ledger-web/releases?per_page=5";
  const MAX_RELEASES_SHOWN = 3;
  const MAX_BULLETS_PER_RELEASE = 3;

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

  // 3. Interactive Feature Screen Explorer
  const SCREENS = {
    dashboard: {
      img: "01_dashboard.png",
      tag: "LIVE DASHBOARD & GLOBAL SEARCH",
      title: "Know today's sales, real profit, and alerts in one glance.",
      desc: "Instant Cash/UPI/Card breakdown, live estimated profit margin, low-stock reorder watchlist, and live global search across items, serials, and bills — updated the second a voucher is saved."
    },
    suppliers: {
      img: "02_suppliers_payables.png",
      tag: "OWNER-ONLY SUPPLIERS & BILL-WISE ENTRY",
      title: "Track wholesaler bills, payouts, and pending balances in Tally style.",
      desc: "Switch between Bill-Wise and Item-Wise purchase entry (Ctrl+H) with duplicate supplier bill blocking, compare Total Bought vs. Paid vs. Left to Pay, and open any party's Khata ledger in one click."
    },
    stock: {
      img: "03_stock_catalog.png",
      tag: "MULTI-GODOWN, SERIALS & COUNTER PRIVACY",
      title: "Split Shop Floor and Godown stock with per-unit Serial/IMEI tracking.",
      desc: "Move stock silently between Shop Floor and Godown (Alt+F7), quote customers using clear Sell Rates while keeping Min Rate and Stock Valuation locked to the Owner, and toggle MRP on or off in Settings."
    },
    repairs: {
      img: "04_repair_desk.png",
      tag: "CUSTOMER REPAIR DESK & HISTORY",
      title: "Isolated repair jobs with shop-stock parts and returning customer history.",
      desc: "Log incoming devices with accessories, shelf location, and advance payments. Pull replacement parts straight from shop stock with atomic deduction, filter by date range, and view past repairs for returning customers automatically."
    },
    a4: {
      img: "06_a4_gst_invoice.png",
      imgAlt: "06b_a4_gst_invoice_totals.png",
      tag: "CLASSIC INDIAN A4 GST INVOICE",
      title: "Clean A4 Portrait Tax Invoices with HSN, CGST/SGST & Serials.",
      desc: "Built for Indian retail counters: itemised serial numbers, warranty terms, exact 2-decimal GST math, whole-rupee round-off, optional MRP savings line, and Authorised Signatory."
    },
    thermal: {
      img: "05_thermal_bill.png",
      tag: "80MM & 58MM THERMAL SLIPS",
      title: "Instant counter receipts in one keypress.",
      desc: "Switch cleanly between 58mm, 80mm thermal, and A4 PDF without changing settings. Includes item serials, GST summary, and fast USB barcode scanner support right out of the box."
    },
    stickers: {
      img: "08_barcode_stickers.png",
      tag: "OFFLINE BARCODE & QR STICKERS",
      title: "Print shop-branded Code 128 or 2D QR labels for loose stock.",
      desc: "Generate A4 label sheets or 50mm thermal sticker rolls 100% offline for unlabelled cables, chargers, and accessories — complete with SKU, Sell Rate, and optional MRP."
    },
    lan: {
      img: "07_connect_phone_qr.png",
      tag: "PRO · MULTI-PC LAN, PHONE QR & CAMERA SCAN",
      title: "Connect Godown PCs and your phone over shop Wi-Fi — zero internet.",
      desc: "Point your phone camera at the local QR code to check live sales, scan barcodes using your phone or webcam, or let a second counter PC bill directly into your Main PC."
    }
  };

  const tabBtns = document.querySelectorAll(".tab-btn");
  const imgEl = document.getElementById("activeScreenImg");
  const tagEl = document.getElementById("activeScreenTag");
  const titleEl = document.getElementById("activeScreenTitle");
  const descEl = document.getElementById("activeScreenDesc");
  const a4Wrap = document.getElementById("a4ToggleWrap");
  const a4Btn = document.getElementById("toggleA4View");
  let a4Scrolled = false;

  const tabOrder = Array.from(tabBtns).map((b) => b.dataset.tab);
  let activeIdx = 0;
  let autoTimer = null;
  let isPaused = false;

  function showTab(index) {
    const key = tabOrder[index];
    const data = SCREENS[key];
    if (!data) return;
    activeIdx = index;

    tabBtns.forEach((b, i) => {
      const isCurrent = i === index;
      b.classList.toggle("active", isCurrent);
      b.setAttribute("aria-selected", String(isCurrent));
    });

    a4Scrolled = false;
    imgEl.style.transition = "opacity 0.22s ease";
    imgEl.style.opacity = "0.35";
    setTimeout(() => {
      imgEl.src = data.img;
      imgEl.alt = data.title;
      imgEl.style.opacity = "1";
    }, 110);

    tagEl.textContent = data.tag;
    titleEl.textContent = data.title;
    descEl.textContent = data.desc;

    if (key === "a4") {
      a4Wrap.hidden = false;
      a4Btn.textContent = "Show Scrolled Totals & Signatory ↓";
    } else {
      a4Wrap.hidden = true;
    }
  }

  function scheduleAuto(delayMs = 4500) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      if (!isPaused) showTab((activeIdx + 1) % tabOrder.length);
      scheduleAuto(4500);
    }, delayMs);
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      showTab(idx);
      scheduleAuto(8000);
    });
  });

  const stageEl = document.querySelector(".screen-stage");
  if (stageEl) {
    stageEl.addEventListener("mouseenter", () => { isPaused = true; });
    stageEl.addEventListener("mouseleave", () => { isPaused = false; });
    stageEl.addEventListener("touchstart", () => { scheduleAuto(8000); }, { passive: true });
  }

  if (tabOrder.length > 1) scheduleAuto(4500);

  if (a4Btn) {
    a4Btn.addEventListener("click", () => {
      a4Scrolled = !a4Scrolled;
      imgEl.src = a4Scrolled ? SCREENS.a4.imgAlt : SCREENS.a4.img;
      a4Btn.textContent = a4Scrolled
        ? "Show Top Buyer & Line Items ↑"
        : "Show Scrolled Totals & Signatory ↓";
      scheduleAuto(8000);
    });
  }

  // 4. Modals (Download & Privacy-Safe Email Contact)
  const dlModal = document.getElementById("downloadModal");
  const ctModal = document.getElementById("contactModal");
  const reqPlan = document.getElementById("reqPlan");
  const reqShop = document.getElementById("reqShop");
  const reqCode = document.getElementById("reqCode");
  const reqNotes = document.getElementById("reqNotes");
  const reqAmc = document.getElementById("reqAmc");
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
          : p.includes("amc") ? "amc"
          : p.includes("demo") || p.includes("support") || p.includes("extension") ? "demo"
          : "pro";
        for (const opt of reqPlan.options) {
          if (opt.value.toLowerCase().includes(key)) {
            reqPlan.value = opt.value;
            break;
          }
        }
        if (reqAmc) reqAmc.checked = false;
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
    const includeAmc = reqAmc && reqAmc.checked;
    const lines = [
      "Hi Kaif,",
      "",
      `I would like to inquire about: ${plan}`,
      `Shop Name: ${shop}`,
      `Device Code: ${code}`,
    ];
    if (includeAmc && !plan.toLowerCase().includes("amc")) {
      lines.push("Optional AMC (₹1,200/yr): Yes, please include Priority Support & Maintenance");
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

  [reqPlan, reqShop, reqCode, reqNotes, reqAmc].forEach((el) => {
    if (el) { el.addEventListener("input", syncRequestMailto); el.addEventListener("change", syncRequestMailto); }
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

  // Helper: safely render inline **bold** and `code` inside a DOM element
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

  // Helper: extract clean changelog bullets from GitHub Release markdown body (limited count)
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

  // 5. Auto-fetch GitHub Releases for version badges, direct .exe link, and concise Shipped Updates changelog
  fetch(RELEASES_LIST_API)
    .then((r) => (r.ok ? r.json() : null))
    .then((list) => {
      if (!Array.isArray(list)) return;
      const published = list.filter((r) => r && !r.draft && !r.prerelease && r.tag_name);
      if (!published.length) return;

      const latest = published[0];
      const latestVer = latest.tag_name.startsWith("v") ? latest.tag_name : `v${latest.tag_name}`;

      document.querySelectorAll("[data-version-badge]").forEach((el) => { el.textContent = latestVer; });
      document.querySelectorAll("[data-version-text]").forEach((el) => {
        el.textContent = `Version ${latestVer.replace(/^v/, "")}`;
      });

      const exeAsset = (latest.assets || []).find((a) => /\.exe$/i.test(a.name));
      const dlLink = document.getElementById("directDownloadLink");
      if (dlLink && exeAsset && exeAsset.browser_download_url) {
        dlLink.href = exeAsset.browser_download_url;
        dlLink.textContent = `Download ${exeAsset.name} (${latestVer})`;
      }

      // Auto-sync Shipped Updates section with live GitHub Releases (capped to latest 3 releases, 3 highlights each)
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
          article.className = "log-item";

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
    .catch(() => {
      // Fallback keeps static HTML changelog & latest GitHub Releases page cleanly
    });
})();
