/* ==========================================================================
   PoribarBondhu (পরিবারবন্ধু) — Admin Panel Script (Client-Side Demo)
   Uses localStorage so feedback submitted from index.html appears here live.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    session: "pb_admin_session",
    feedbacks: "pb_feedbacks",
    settings: "pb_settings"
  };

  const DEFAULT_SETTINGS = {
    supportEmail: "support@poribarbondhu.com",
    premiumPrice: "99",
    bkashActive: false,
    parentPlayUrl: "",
    kidsPlayUrl: ""
  };

  const SEED_FEEDBACKS = [
    {
      id: "fb-seed-1",
      name: "মো. রফিকুল ইসলাম",
      email: "rafiq.bd@example.com",
      topic: "নতুন ফিচার চাই",
      message: "পড়ার সময় শুধু শিক্ষামূলক অ্যাপগুলো খোলা রাখার সুবিধা যোগ করলে খুব উপকার হবে।",
      status: "new",
      createdAt: "2026-12-22T09:15:00+06:00"
    },
    {
      id: "fb-seed-2",
      name: "সালমা বেগম",
      email: "",
      topic: "অ্যাপ সম্পর্কে প্রশ্ন",
      message: "Walton ফোনে কি Kids App ঠিকমতো চলবে? ইন্টারনেট খরচ কেমন হবে?",
      status: "read",
      createdAt: "2026-12-21T19:40:00+06:00"
    },
    {
      id: "fb-seed-3",
      name: "তানভীর আহমেদ",
      email: "tanvir.family@example.com",
      topic: "কোনো সমস্যা / পরামর্শ",
      message: "bKash পেমেন্ট চালু হলে প্রিমিয়াম প্ল্যান নেব। খুব ভালো উদ্যোগ!",
      status: "resolved",
      createdAt: "2026-12-20T14:10:00+06:00"
    }
  ];

  const SAMPLE_FAMILIES = [
    { parent: "মো. করিম উদ্দিন", child: "রাফি (১২ বছর)", device: "Redmi 12C", screenTime: "৩ ঘ. ১৫ মি.", status: "active" },
    { parent: "নাসরিন আক্তার", child: "তানিয়া (১০ বছর)", device: "Walton Primo", screenTime: "১ ঘ. ৪৫ মি.", status: "active" },
    { parent: "সাইফুল ইসলাম", child: "সাকিব (১৪ বছর)", device: "Realme C53", screenTime: "৫ ঘ. ১০ মি.", status: "limit" },
    { parent: "ফারহানা ইয়াসমিন", child: "মেহেদী (১১ বছর)", device: "Samsung A05", screenTime: "২ ঘ. ২০ মি.", status: "active" },
    { parent: "জাহিদ হাসান", child: "আরিফ (১৩ বছর)", device: "Symphony Z60", screenTime: "৪ ঘ. ৩০ মি.", status: "limit" },
    { parent: "রুনা লায়লা", child: "নুসরাত (৯ বছর)", device: "Oppo A18", screenTime: "০ ঘ. ৫৫ মি.", status: "paused" }
  ];

  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  function toBn(value) {
    return String(value).replace(/\d/g, function (d) {
      return bnDigits[Number(d)];
    });
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function getFeedbacks() {
    const stored = safeReadJSON(STORAGE_KEYS.feedbacks, null);
    if (!Array.isArray(stored)) {
      safeWriteJSON(STORAGE_KEYS.feedbacks, SEED_FEEDBACKS);
      return SEED_FEEDBACKS.slice();
    }
    return stored;
  }

  function saveFeedbacks(list) {
    safeWriteJSON(STORAGE_KEYS.feedbacks, list);
  }

  function getSettings() {
    const stored = safeReadJSON(STORAGE_KEYS.settings, null);
    return Object.assign({}, DEFAULT_SETTINGS, stored || {});
  }

  function formatDateBn(isoString) {
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "আজ";
      const months = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
      return toBn(d.getDate()) + " " + months[d.getMonth()] + " " + toBn(d.getFullYear());
    } catch (err) {
      return "আজ";
    }
  }

  // ---------- Toast ----------
  const toast = document.getElementById("adminToast");
  const toastTitle = document.getElementById("toastTitle");
  const toastMessage = document.getElementById("toastMessage");
  const toastClose = document.getElementById("toastClose");
  let toastTimer = null;

  function showToast(title, message) {
    if (!toast || !toastTitle || !toastMessage) return;
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    toast.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 4000);
  }

  if (toastClose && toast) {
    toastClose.addEventListener("click", function () {
      toast.classList.remove("show");
      if (toastTimer) window.clearTimeout(toastTimer);
    });
  }

  // ---------- Auth Gate (Client-side Demo) ----------
  const authScreen = document.getElementById("adminAuth");
  const adminShell = document.getElementById("adminShell");
  const loginForm = document.getElementById("adminLoginForm");
  const emailInput = document.getElementById("adminEmail");
  const passInput = document.getElementById("adminPass");
  const authError = document.getElementById("authError");
  const quickDemoBtn = document.getElementById("quickDemoLogin");
  const logoutBtn = document.getElementById("adminLogout");

  function setLoggedIn(isIn) {
    try {
      if (isIn) {
        window.sessionStorage.setItem(STORAGE_KEYS.session, "demo");
      } else {
        window.sessionStorage.removeItem(STORAGE_KEYS.session);
      }
    } catch (err) {
      // Ignore storage errors
    }

    if (authScreen) authScreen.classList.toggle("hidden", isIn);
    if (adminShell) adminShell.classList.toggle("hidden", !isIn);

    if (isIn) {
      renderAll();
    }
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = emailInput ? emailInput.value.trim() : "";
      const pass = passInput ? passInput.value.trim() : "";
      if (email === "admin@poribarbondhu.com" && pass === "poribar2026") {
        if (authError) authError.classList.remove("show");
        setLoggedIn(true);
        showToast("স্বাগতম!", "ডেমো অ্যাডমিন ড্যাশবোর্ডে সফলভাবে প্রবেশ করেছেন।");
      } else if (authError) {
        authError.textContent = "ডেমো ইমেইল: admin@poribarbondhu.com এবং পাসওয়ার্ড: poribar2026 দিন (অথবা সরাসরি প্রবেশ বাটনে চাপুন)।";
        authError.classList.add("show");
      }
    });
  }

  if (quickDemoBtn) {
    quickDemoBtn.addEventListener("click", function () {
      if (authError) authError.classList.remove("show");
      setLoggedIn(true);
      showToast("স্বাগতম!", "ডেমো অ্যাডমিন ড্যাশবোর্ড খোলা হয়েছে।");
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      setLoggedIn(false);
    });
  }

  // ---------- Sidebar & Tabs ----------
  const sidebar = document.getElementById("adminSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const menuBtn = document.getElementById("adminMenuBtn");
  const closeBtn = document.getElementById("sidebarClose");
  const tabTitle = document.getElementById("topbarHeading");
  const tabSubtitle = document.getElementById("topbarSubheading");
  const tabLinks = document.querySelectorAll("[data-tab]");
  const panels = document.querySelectorAll(".admin-panel");

  const TAB_META = {
    overview: { title: "ওভারভিউ ড্যাশবোর্ড", sub: "আজকের সারাংশ ও দ্রুত কার্যক্রম" },
    feedback: { title: "মতামত ও ফিচার অনুরোধ", sub: "অভিভাবকদের পাঠানো বার্তা ব্যবস্থাপনা" },
    families: { title: "যুক্ত পরিবার তালিকা", sub: "শুধুমাত্র সংযোগের অবস্থা — কোনো মেসেজ বা কল নয়" },
    settings: { title: "প্ল্যান ও সাইট সেটিংস", sub: "যোগাযোগ, দাম, bKash ও Play Store লিংক" }
  };

  function toggleSidebar(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("open", open);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle("open", open);
  }

  function switchTab(tabName) {
    if (!TAB_META[tabName]) return;
    tabLinks.forEach(function (el) {
      if (el.classList.contains("sidebar-link")) {
        el.classList.toggle("active", el.getAttribute("data-tab") === tabName);
      }
    });
    panels.forEach(function (panel) {
      panel.classList.toggle("active", panel.id === "panel-" + tabName);
    });
    if (tabTitle) tabTitle.textContent = TAB_META[tabName].title;
    if (tabSubtitle) tabSubtitle.textContent = TAB_META[tabName].sub;
    toggleSidebar(false);
  }

  tabLinks.forEach(function (el) {
    el.addEventListener("click", function () {
      switchTab(el.getAttribute("data-tab"));
    });
  });

  if (menuBtn) menuBtn.addEventListener("click", function () { toggleSidebar(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { toggleSidebar(false); });
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", function () { toggleSidebar(false); });

  // ---------- Render Overview ----------
  function renderKPIs() {
    const feedbacks = getFeedbacks();
    const newCount = feedbacks.filter(function (f) { return f.status === "new"; }).length;

    const kpiNewFb = document.getElementById("kpiNewFeedback");
    const sidebarCount = document.getElementById("sidebarFbCount");
    const kpiTotalFb = document.getElementById("kpiTotalFeedback");

    if (kpiNewFb) kpiNewFb.textContent = toBn(newCount);
    if (kpiTotalFb) kpiTotalFb.textContent = "মোট " + toBn(feedbacks.length) + "টি বার্তা";
    if (sidebarCount) {
      sidebarCount.textContent = toBn(newCount);
      sidebarCount.classList.toggle("hidden", newCount === 0);
    }

    const recentList = document.getElementById("recentFeedbackList");
    if (recentList) {
      const latest = feedbacks.slice(0, 3);
      if (latest.length === 0) {
        recentList.innerHTML = '<div class="empty-state">এখনো কোনো মতামত জমা হয়নি।</div>';
      } else {
        recentList.innerHTML = latest.map(function (item) {
          const badgeCls = item.status === "new" ? "status-new-badge" : item.status === "read" ? "status-read-badge" : "status-resolved-badge";
          const badgeLabel = item.status === "new" ? "নতুন" : item.status === "read" ? "পড়া হয়েছে" : "সমাধান";
          return (
            '<div class="fb-item status-' + escapeHtml(item.status) + '">' +
              '<div class="fb-head">' +
                '<div class="fb-meta">' +
                  '<strong>' + escapeHtml(item.name || "অভিভাবক") + '</strong>' +
                  '<small>' + escapeHtml(item.topic || "মতামত") + '</small>' +
                '</div>' +
                '<span class="status-badge ' + badgeCls + '">' + badgeLabel + '</span>' +
              '</div>' +
              '<p class="fb-body">' + escapeHtml(item.message) + '</p>' +
            '</div>'
          );
        }).join("");
      }
    }
  }

  // ---------- Render Feedback Inbox ----------
  let activeFbFilter = "all";
  const fbFilterBtns = document.querySelectorAll("[data-fb-filter]");

  function renderFeedbacks() {
    const container = document.getElementById("feedbackList");
    if (!container) return;

    const all = getFeedbacks();
    const filtered = activeFbFilter === "all"
      ? all
      : all.filter(function (item) { return item.status === activeFbFilter; });

    if (filtered.length === 0) {
      container.innerHTML = '<div class="empty-state">এই বিভাগে কোনো মতামত নেই।</div>';
      return;
    }

    container.innerHTML = filtered.map(function (item) {
      const badgeCls = item.status === "new" ? "status-new-badge" : item.status === "read" ? "status-read-badge" : "status-resolved-badge";
      const badgeLabel = item.status === "new" ? "নতুন" : item.status === "read" ? "পড়া হয়েছে" : "সমাধান";
      const mailHref = item.email
        ? "mailto:" + encodeURIComponent(item.email) + "?subject=" + encodeURIComponent("উত্তর: " + (item.topic || "পরিবারবন্ধু মতামত"))
        : "";

      return (
        '<div class="fb-item status-' + escapeHtml(item.status) + '" data-fb-id="' + escapeHtml(item.id) + '">' +
          '<div class="fb-head">' +
            '<div class="fb-meta">' +
              '<strong>' + escapeHtml(item.name || "অভিভাবক") + '</strong>' +
              (item.email ? '<small>' + escapeHtml(item.email) + '</small>' : '<small>ইমেইল দেওয়া হয়নি</small>') +
              '<small>• ' + escapeHtml(item.topic || "মতামত") + '</small>' +
              '<small>• ' + escapeHtml(formatDateBn(item.createdAt)) + '</small>' +
            '</div>' +
            '<span class="status-badge ' + badgeCls + '">' + badgeLabel + '</span>' +
          '</div>' +
          '<p class="fb-body">' + escapeHtml(item.message) + '</p>' +
          '<div class="fb-actions">' +
            (item.status !== "read" ? '<button type="button" class="mini-btn" data-action="read">পড়া হয়েছে</button>' : '') +
            (item.status !== "resolved" ? '<button type="button" class="mini-btn" data-action="resolved">✓ সমাধান হয়েছে</button>' : '') +
            (mailHref ? '<a href="' + mailHref + '" class="mini-btn">ইমেইলে উত্তর দিন</a>' : '') +
            '<button type="button" class="mini-btn danger" data-action="delete">মুছুন</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  fbFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFbFilter = btn.getAttribute("data-fb-filter") || "all";
      fbFilterBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      renderFeedbacks();
    });
  });

  const feedbackListEl = document.getElementById("feedbackList");
  if (feedbackListEl) {
    feedbackListEl.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;
      const card = btn.closest("[data-fb-id]");
      if (!card) return;
      const id = card.getAttribute("data-fb-id");
      const action = btn.getAttribute("data-action");
      let list = getFeedbacks();

      if (action === "delete") {
        list = list.filter(function (f) { return f.id !== id; });
        saveFeedbacks(list);
        showToast("মুছে ফেলা হয়েছে", "মতামতটি তালিকা থেকে সরানো হয়েছে।");
      } else {
        list = list.map(function (f) {
          if (f.id === id) return Object.assign({}, f, { status: action });
          return f;
        });
        saveFeedbacks(list);
        showToast("আপডেট হয়েছে", "বার্তার অবস্থা পরিবর্তন করা হয়েছে।");
      }

      renderKPIs();
      renderFeedbacks();
    });
  }

  // ---------- Render Families Table ----------
  const familySearch = document.getElementById("familySearch");
  let activeFamilyFilter = "all";
  const familyFilterBtns = document.querySelectorAll("[data-family-filter]");

  function renderFamilies() {
    const tbody = document.getElementById("familyTableBody");
    if (!tbody) return;
    const query = familySearch ? familySearch.value.trim().toLowerCase() : "";

    const rows = SAMPLE_FAMILIES.filter(function (f) {
      const matchFilter = activeFamilyFilter === "all" || f.status === activeFamilyFilter;
      const matchText =
        !query ||
        f.parent.toLowerCase().includes(query) ||
        f.child.toLowerCase().includes(query) ||
        f.device.toLowerCase().includes(query);
      return matchFilter && matchText;
    });

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">কোনো মিল পাওয়া যায়নি।</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map(function (f) {
      let badge = '<span class="status-badge status-resolved-badge">সক্রিয়</span>';
      if (f.status === "limit") badge = '<span class="status-badge status-new-badge">সীমা অতিক্রম</span>';
      if (f.status === "paused") badge = '<span class="status-badge status-warn-badge">বিরতি</span>';
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(f.parent) + '</strong></td>' +
          '<td>' + escapeHtml(f.child) + '</td>' +
          '<td>' + escapeHtml(f.device) + '</td>' +
          '<td>' + escapeHtml(f.screenTime) + '</td>' +
          '<td>' + badge + '</td>' +
        '</tr>'
      );
    }).join("");
  }

  if (familySearch) {
    familySearch.addEventListener("input", renderFamilies);
  }

  familyFilterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFamilyFilter = btn.getAttribute("data-family-filter") || "all";
      familyFilterBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      renderFamilies();
    });
  });

  // ---------- Settings Form & Backup ----------
  const settingsForm = document.getElementById("settingsForm");
  const setEmail = document.getElementById("setEmail");
  const setPrice = document.getElementById("setPrice");
  const setBkash = document.getElementById("setBkash");
  const setParentUrl = document.getElementById("setParentUrl");
  const setKidsUrl = document.getElementById("setKidsUrl");
  const exportBtn = document.getElementById("exportJsonBtn");
  const resetBtn = document.getElementById("resetDemoBtn");

  function renderSettings() {
    const s = getSettings();
    if (setEmail) setEmail.value = s.supportEmail;
    if (setPrice) setPrice.value = s.premiumPrice;
    if (setBkash) setBkash.checked = Boolean(s.bkashActive);
    if (setParentUrl) setParentUrl.value = s.parentPlayUrl;
    if (setKidsUrl) setKidsUrl.value = s.kidsPlayUrl;
  }

  if (settingsForm) {
    settingsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const updated = {
        supportEmail: (setEmail && setEmail.value.trim()) || DEFAULT_SETTINGS.supportEmail,
        premiumPrice: (setPrice && setPrice.value.trim()) || DEFAULT_SETTINGS.premiumPrice,
        bkashActive: Boolean(setBkash && setBkash.checked),
        parentPlayUrl: (setParentUrl && setParentUrl.value.trim()) || "",
        kidsPlayUrl: (setKidsUrl && setKidsUrl.value.trim()) || ""
      };
      safeWriteJSON(STORAGE_KEYS.settings, updated);
      showToast("সংরক্ষিত হয়েছে!", "সেটিংস এই ব্রাউজারে সফলভাবে সংরক্ষণ করা হয়েছে।");
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", function () {
      const payload = {
        exportedAt: new Date().toISOString(),
        settings: getSettings(),
        feedbacks: getFeedbacks()
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "poribarbondhu-admin-backup.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("ব্যাকআপ তৈরি!", "poribarbondhu-admin-backup.json ডাউনলোড হচ্ছে।");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      saveFeedbacks(SEED_FEEDBACKS.slice());
      safeWriteJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
      renderAll();
      showToast("রিসেট সম্পন্ন", "ডেমো মতামত ও সেটিংস আগের অবস্থায় ফেরত আনা হয়েছে।");
    });
  }

  function renderAll() {
    renderKPIs();
    renderFeedbacks();
    renderFamilies();
    renderSettings();
  }

  // Restore session if active in this tab
  let hasSession = false;
  try {
    hasSession = window.sessionStorage.getItem(STORAGE_KEYS.session) === "demo";
  } catch (err) {
    hasSession = false;
  }
  setLoggedIn(hasSession);
})();
