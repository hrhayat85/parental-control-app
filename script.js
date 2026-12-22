/* ==========================================================================
   PoribarBondhu (পরিবারবন্ধু) — Lightweight Interactive Script
   No heavy libraries, vanilla JS
   ========================================================================== */

(function () {
  "use strict";

  // ---------- Sticky Header Shadow ----------
  const header = document.getElementById("siteHeader");
  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  // ---------- Mobile Hamburger Menu ----------
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const menuBackdrop = document.getElementById("menuBackdrop");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"
    );
    mobileMenu.classList.toggle("open", isOpen);
    if (menuBackdrop) {
      menuBackdrop.classList.toggle("open", isOpen);
    }
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    if (menuBackdrop) {
      menuBackdrop.addEventListener("click", function () {
        setMenuOpen(false);
      });
    }

    // Close menu when clicking any link inside it
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    // Close on Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });

    // Reset if viewport grows to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    });
  }

  // ---------- Active Nav Link on Scroll (Home page) ----------
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".desktop-nav .nav-link");

  if (sections.length > 0 && navLinks.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              const href = link.getAttribute("href");
              link.classList.toggle("active", href === "#" + id);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // ---------- FAQ Accordion ----------
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    const button = item.querySelector(".faq-question");
    if (!button) return;

    button.addEventListener("click", function () {
      const isOpen = item.classList.contains("open");

      // Close others for a cleaner reading flow
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-question");
        if (otherBtn) {
          otherBtn.setAttribute("aria-expanded", "false");
        }
      });

      if (!isOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  // ---------- Smooth Anchor Scroll Fallback ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      if (anchor.hasAttribute("data-notice")) return;
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      const headerOffset = header ? header.offsetHeight + 12 : 84;
      const top =
        target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth"
      });
    });
  });

  // ---------- Friendly Toast for Coming-Soon Actions ----------
  const toast = document.getElementById("appToast");
  const toastTitle = document.getElementById("toastTitle");
  const toastMessage = document.getElementById("toastMessage");
  const toastClose = document.getElementById("toastClose");
  let toastTimer = null;

  function showToast(title, message) {
    if (!toast || !toastTitle || !toastMessage) return;
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    toast.classList.add("show");

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 5500);
  }

  if (toastClose && toast) {
    toastClose.addEventListener("click", function () {
      toast.classList.remove("show");
      if (toastTimer) {
        window.clearTimeout(toastTimer);
      }
    });
  }

  document.querySelectorAll("[data-notice]").forEach(function (el) {
    el.addEventListener("click", function (event) {
      event.preventDefault();
      const title = el.getAttribute("data-notice-title") || "তথ্য";
      const message = el.getAttribute("data-notice") || "";
      showToast(title, message);
    });
  });

  // ---------- Helper: English digits to Bangla digits ----------
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  function toBanglaNumber(num) {
    return String(num).replace(/\d/g, function (d) {
      return bnDigits[Number(d)];
    });
  }

  function formatDurationBn(totalMinutes) {
    const mins = Math.max(0, Math.round(totalMinutes));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return toBanglaNumber(m) + " মিনিট";
    if (m === 0) return toBanglaNumber(h) + " ঘণ্টা";
    return toBanglaNumber(h) + " ঘণ্টা " + toBanglaNumber(m) + " মি.";
  }

  // ---------- Interactive Screen Time Demo ----------
  const demoSlider = document.getElementById("demoSlider");
  if (demoSlider) {
    const DAILY_LIMIT = 240; // 4 hours in minutes
    const sliderReadout = document.getElementById("demoSliderReadout");
    const heroCard = document.getElementById("demoHeroCard");
    const statusPill = document.getElementById("demoStatusPill");
    const totalTimeEl = document.getElementById("demoTotalTime");
    const progressFill = document.getElementById("demoProgressFill");
    const limitNoteEl = document.getElementById("demoLimitNote");
    const phoneAlert = document.getElementById("demoPhoneAlert");
    const phoneAlertText = document.getElementById("demoPhoneAlertText");
    const sideNote = document.getElementById("demoLiveNote");
    const sideNoteTitle = document.getElementById("demoLiveNoteTitle");
    const sideNoteDesc = document.getElementById("demoLiveNoteDesc");
    const presetButtons = document.querySelectorAll(".demo-preset-btn");

    const appConfig = [
      { timeId: "demoAppYtTime", barId: "demoAppYtBar", ratio: 0.44 },
      { timeId: "demoAppFfTime", barId: "demoAppFfBar", ratio: 0.28 },
      { timeId: "demoAppChTime", barId: "demoAppChBar", ratio: 0.16 },
      { timeId: "demoAppWaTime", barId: "demoAppWaBar", ratio: 0.12 }
    ];

    const stateClasses = ["state-warn", "state-over", "state-danger"];
    function applyStateClass(el, stateClass) {
      if (!el) return;
      stateClasses.forEach(function (cls) {
        el.classList.remove(cls);
      });
      if (stateClass) el.classList.add(stateClass);
    }

    function updateDemo(rawMinutes) {
      const minutes = Number(rawMinutes);
      const minVal = Number(demoSlider.min) || 30;
      const maxVal = Number(demoSlider.max) || 480;
      const sliderPercent = ((minutes - minVal) / (maxVal - minVal)) * 100;
      const limitPercent = Math.min(100, Math.round((minutes / DAILY_LIMIT) * 100));

      let stateClass = "";
      let trackColor = "#16a34a";
      let statusLabel = "স্বাভাবিক";
      let phoneMsg = "খুব ভালো! আজকের ব্যবহার নিয়ন্ত্রণের মধ্যে আছে।";
      let noteTitle = "স্বাভাবিক ব্যবহার";
      let noteDesc = "পড়াশোনা ও খেলার পাশাপাশি সীমিত ফোন ব্যবহার হচ্ছে। কোনো সতর্কবার্তার প্রয়োজন নেই।";

      if (minutes >= 360) {
        stateClass = "state-danger";
        trackColor = "#be123c";
        statusLabel = "জরুরি সতর্কতা!";
        phoneMsg = "সতর্কবার্তা: ৬+ ঘণ্টা ব্যবহার! ঘুম ও পড়ার মোড চালু করুন।";
        noteTitle = "জরুরি সতর্কবার্তা (অতিরিক্ত ব্যবহার)";
        noteDesc = "দৈনিক সীমার চেয়ে অনেক বেশি সময় ফোন চলছে। Parent App থেকে এখনই ফোন বিরতি বা পড়ার মোড চালু করার পরামর্শ দেওয়া হচ্ছে।";
      } else if (minutes >= 240) {
        stateClass = "state-over";
        trackColor = "#ea580c";
        statusLabel = "সীমা অতিক্রম";
        phoneMsg = "সতর্কবার্তা: আজকের ৪ ঘণ্টার সীমা শেষ হয়েছে!";
        noteTitle = "দৈনিক সীমা অতিক্রম করেছে";
        noteDesc = "আপনার ফোনে সাথে সাথে নোটিফিকেশন যাবে। চাইলে গেম ও বিনোদন অ্যাপে বিরতি দিন এবং সন্তানের সাথে কথা বলুন।";
      } else if (minutes >= 180) {
        stateClass = "state-warn";
        trackColor = "#d97706";
        statusLabel = "সীমার কাছাকাছি";
        phoneMsg = "মনে করিয়ে দিন: আজকের সীমা শেষ হতে আর বেশি বাকি নেই।";
        noteTitle = "সীমার কাছাকাছি পৌঁছেছে";
        noteDesc = "সন্তান ৪ ঘণ্টার দৈনিক সীমার কাছাকাছি ব্যবহার করেছে। পড়ার সময়ের আগে ফোন রাখতে মনে করিয়ে দিন।";
      }

      demoSlider.style.background =
        "linear-gradient(90deg, " +
        trackColor +
        " 0%, " +
        trackColor +
        " " +
        sliderPercent +
        "%, #e2e8f0 " +
        sliderPercent +
        "%, #e2e8f0 100%)";

      const durationText = formatDurationBn(minutes);
      if (sliderReadout) sliderReadout.textContent = durationText;
      if (totalTimeEl) totalTimeEl.textContent = durationText;
      if (statusPill) statusPill.textContent = statusLabel;
      if (progressFill) progressFill.style.width = limitPercent + "%";
      if (phoneAlertText) phoneAlertText.textContent = phoneMsg;
      if (sideNoteTitle) sideNoteTitle.textContent = noteTitle;
      if (sideNoteDesc) sideNoteDesc.textContent = noteDesc;

      if (limitNoteEl) {
        if (minutes <= DAILY_LIMIT) {
          const left = DAILY_LIMIT - minutes;
          limitNoteEl.textContent =
            left === 0 ? "সীমা পূর্ণ হয়েছে" : "বাকি: " + formatDurationBn(left);
        } else {
          const over = minutes - DAILY_LIMIT;
          limitNoteEl.textContent = "বেশি: " + formatDurationBn(over);
        }
      }

      applyStateClass(sliderReadout, stateClass);
      applyStateClass(heroCard, stateClass);
      applyStateClass(statusPill, stateClass);
      applyStateClass(phoneAlert, stateClass);
      applyStateClass(sideNote, stateClass);

      // Update proportional app usage rows
      let allocated = 0;
      appConfig.forEach(function (app, index) {
        const isLast = index === appConfig.length - 1;
        const appMinutes = isLast
          ? Math.max(0, minutes - allocated)
          : Math.round(minutes * app.ratio);
        allocated += appMinutes;

        const timeEl = document.getElementById(app.timeId);
        const barEl = document.getElementById(app.barId);
        if (timeEl) timeEl.textContent = formatDurationBn(appMinutes);
        if (barEl) {
          const barPct = Math.min(100, Math.round((appMinutes / 220) * 100));
          barEl.style.width = Math.max(6, barPct) + "%";
        }
      });

      presetButtons.forEach(function (btn) {
        btn.classList.toggle(
          "active",
          Number(btn.getAttribute("data-minutes")) === minutes
        );
      });
    }

    demoSlider.addEventListener("input", function () {
      updateDemo(demoSlider.value);
    });

    presetButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const mins = btn.getAttribute("data-minutes");
        if (!mins) return;
        demoSlider.value = mins;
        updateDemo(mins);
      });
    });

    // Initialize default live state
    updateDemo(demoSlider.value);
  }

  // ---------- Load Optional Admin Settings (localStorage) ----------
  let siteSettings = {
    supportEmail: "support@poribarbondhu.com",
    premiumPrice: "99",
    bkashActive: false,
    parentPlayUrl: "",
    kidsPlayUrl: ""
  };

  try {
    const savedSettings = window.localStorage.getItem("pb_settings");
    if (savedSettings) {
      siteSettings = Object.assign(siteSettings, JSON.parse(savedSettings));
    }
  } catch (err) {
    // Ignore storage errors
  }

  // Apply saved settings dynamically when present
  if (siteSettings.supportEmail && siteSettings.supportEmail !== "support@poribarbondhu.com") {
    document.querySelectorAll('a[href^="mailto:support@poribarbondhu.com"]').forEach(function (a) {
      a.setAttribute("href", "mailto:" + siteSettings.supportEmail);
      if (a.textContent.trim() === "support@poribarbondhu.com") {
        a.textContent = siteSettings.supportEmail;
      }
    });
  }

  if (siteSettings.premiumPrice && siteSettings.premiumPrice !== "99") {
    const featuredAmount = document.querySelector(".pricing-card.featured .plan-amount");
    if (featuredAmount) {
      featuredAmount.textContent = "৳" + toBanglaNumber(siteSettings.premiumPrice);
    }
  }

  if (siteSettings.bkashActive) {
    const bkashNote = document.querySelector(".bkash-note span:last-child");
    if (bkashNote) {
      bkashNote.textContent = "bKash পেমেন্ট এখন চালু আছে!";
    }
  }

  if (siteSettings.parentPlayUrl) {
    document.querySelectorAll('[data-notice-title="Parent App — Google Play"]').forEach(function (a) {
      a.setAttribute("href", siteSettings.parentPlayUrl);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
      a.removeAttribute("data-notice");
    });
  }

  if (siteSettings.kidsPlayUrl) {
    document.querySelectorAll('[data-notice-title="Kids App — Google Play"]').forEach(function (a) {
      a.setAttribute("href", siteSettings.kidsPlayUrl);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
      a.removeAttribute("data-notice");
    });
  }

  // ---------- Motamot Pathan (Feedback Form -> localStorage + mailto + copy fallback) ----------
  const feedbackForm = document.getElementById("feedbackForm");
  if (feedbackForm) {
    const nameInput = document.getElementById("fbName");
    const emailInput = document.getElementById("fbEmail");
    const topicSelect = document.getElementById("fbTopic");
    const messageInput = document.getElementById("fbMessage");
    const errorBox = document.getElementById("fbError");
    const resultBox = document.getElementById("fbResult");
    const reopenBtn = document.getElementById("fbReopenMail");
    const copyBtn = document.getElementById("fbCopyText");
    let latestMailto = "";
    let latestPlainText = "";

    feedbackForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const message = messageInput ? messageInput.value.trim() : "";
      if (message.length < 5) {
        if (errorBox) {
          errorBox.textContent = "অনুগ্রহ করে আপনার মতামত বা পছন্দের ফিচারটি সংক্ষেপে লিখুন।";
          errorBox.classList.add("show");
        }
        if (messageInput) messageInput.focus();
        return;
      }

      if (errorBox) errorBox.classList.remove("show");

      const rawName = nameInput ? nameInput.value.trim() : "";
      const rawEmail = emailInput ? emailInput.value.trim() : "";
      const name = rawName || "অভিভাবক";
      const email = rawEmail || "উল্লেখ করা হয়নি";
      const topic = topicSelect ? topicSelect.value : "মতামত / নতুন ফিচার";

      // Save locally so it also appears inside admin.html feedback inbox
      try {
        const rawList = window.localStorage.getItem("pb_feedbacks");
        const list = rawList ? JSON.parse(rawList) : [];
        if (Array.isArray(list)) {
          list.unshift({
            id: "fb-" + Date.now(),
            name: name,
            email: rawEmail,
            topic: topic,
            message: message,
            status: "new",
            createdAt: new Date().toISOString()
          });
          window.localStorage.setItem("pb_feedbacks", JSON.stringify(list));
        }
      } catch (err) {
        // Ignore storage errors
      }

      const subject = "[পরিবারবন্ধু মতামত] " + topic + " — " + name;
      const bodyLines = [
        "নাম: " + name,
        "ইমেইল: " + email,
        "বিষয়: " + topic,
        "",
        "মতামত / ফিচার অনুরোধ:",
        message,
        "",
        "— পরিবারবন্ধু ওয়েবসাইট থেকে পাঠানো হয়েছে"
      ];
      latestPlainText = bodyLines.join("\n");
      latestMailto =
        "mailto:" +
        encodeURIComponent(siteSettings.supportEmail) +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(latestPlainText);

      if (reopenBtn) reopenBtn.setAttribute("href", latestMailto);
      if (resultBox) resultBox.classList.add("show");

      showToast(
        "ইমেইল প্রস্তুত হয়েছে!",
        "মতামতটি সংরক্ষিত হয়েছে এবং আপনার ইমেইল অ্যাপ খোলা হচ্ছে।"
      );
      window.location.href = latestMailto;
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!latestPlainText) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(latestPlainText)
            .then(function () {
              showToast(
                "কপি হয়েছে!",
                "লেখাটি কপি করা হয়েছে। এখন support@poribarbondhu.com ঠিকানায় পাঠাতে পারবেন।"
              );
            })
            .catch(function () {
              showToast(
                "ইমেইল ঠিকানা",
                "সরাসরি support@poribarbondhu.com ঠিকানায় আপনার মতামত পাঠান।"
              );
            });
        } else {
          showToast(
            "ইমেইল ঠিকানা",
            "সরাসরি support@poribarbondhu.com ঠিকানায় আপনার মতামত পাঠান।"
          );
        }
      });
    }
  }

  // ---------- Scroll Progress Bar & Back-to-Top Button ----------
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTopBtn = document.getElementById("backToTop");
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress) {
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = pct.toFixed(2) + "%";
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("show", scrollTop > 460);
    }

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------- Progressive Scroll Reveal (Respects Reduced Motion) ----------
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".section-header, .feature-card, .transparency-banner, .step-card, .demo-controls, .demo-phone-wrap, .gallery-item, .safety-card, .compare-wrapper, .pricing-card, .tip-card, .faq-item, .feedback-card, .download-box, .hero-metrics"
    );

    if (revealTargets.length > 0) {
      document.body.classList.add("reveal-ready");

      const revealObserver = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -36px 0px"
        }
      );

      revealTargets.forEach(function (el) {
        el.classList.add("reveal");
        revealObserver.observe(el);
      });
    }
  }
})();
