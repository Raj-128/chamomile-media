const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".primary-nav");
const header = document.querySelector(".site-header");
const processSteps = Array.from(document.querySelectorAll(".process-step"));
const blurOverlay = document.querySelector(".process-blur-overlay");
const statNumbers = Array.from(document.querySelectorAll(".stat-number"));
const statCards = Array.from(document.querySelectorAll(".stat-card"));
const rotatingValue = document.querySelector(".hero-rotator__value");
const heroInquiryForm = document.querySelector("#hero-inquiry-form");
const workCards = Array.from(document.querySelectorAll(".work-card"));
const interactiveCards = Array.from(document.querySelectorAll(".interactive-card"));
const serviceCards = Array.from(document.querySelectorAll(".service-card"));
const servicesShowcase = document.querySelector("[data-services-showcase]");
const serviceNavItems = Array.from(document.querySelectorAll("[data-service-item]"));
const serviceStage = {
  panel: document.querySelector("[data-service-stage]"),
  kicker: document.querySelector("[data-service-kicker]"),
  title: document.querySelector("[data-service-title]"),
  copy: document.querySelector("[data-service-copy]"),
  chips: document.querySelector("[data-service-chips]"),
  count: document.querySelector("[data-service-count]"),
  progress: document.querySelector("[data-service-progress]"),
};
const isMobileViewport = () => window.matchMedia("(max-width: 900px)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const supportsPointerTilt =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion;

if (heroInquiryForm) {
  const heroInquiryStatus = heroInquiryForm.querySelector(".hero-inquiry-status");
  const submitButton = heroInquiryForm.querySelector('button[type="submit"]');
  const usesAppsScript = Boolean(heroInquiryForm.dataset.appsScriptUrl?.trim());

  heroInquiryForm.addEventListener("submit", (event) => {
    if (!usesAppsScript && ["127.0.0.1", "localhost", ""].includes(window.location.hostname)) {
      event.preventDefault();
      if (heroInquiryStatus) {
        heroInquiryStatus.textContent =
          "Local preview only: publish this site on Netlify to receive inquiry submissions.";
        heroInquiryStatus.dataset.state = "error";
      }
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }
    if (heroInquiryStatus) {
      heroInquiryStatus.textContent = "Sending your inquiry to Chamomile Media...";
      heroInquiryStatus.dataset.state = "pending";
    }
  });
}

if (toggle && nav) {
  const closeNavigation = () => {
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    document.body.classList.toggle("menu-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("open")) {
      return;
    }

    const clickedInsideNav = nav.contains(event.target);
    const clickedToggle = toggle.contains(event.target);

    if (!clickedInsideNav && !clickedToggle) {
      closeNavigation();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavigation();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeNavigation();
    }
  });
}

if (header) {
  const syncHeaderState = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });
}

if (processSteps.length && blurOverlay) {
  const showBlur = () => {
    blurOverlay.classList.add("is-visible");
  };

  const hideBlur = () => {
    blurOverlay.classList.remove("is-visible");
  };

  processSteps.forEach((step) => {
    step.addEventListener("mouseenter", showBlur);
    step.addEventListener("focus", showBlur);
    step.addEventListener("mouseleave", hideBlur);
    step.addEventListener("blur", hideBlur);
  });
}

if (statNumbers.length) {
  const formatValue = (value, suffix) => `${value}${suffix ?? ""}`;

  const animateCounter = (element) => {
    const target = Number(element.dataset.count || 0);
    const suffix = element.dataset.suffix || "";
    const duration = 1400;
    const startTime = performance.now();
    const card = element.closest(".stat-card");

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = formatValue(value, suffix);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = formatValue(target, suffix);
        card?.classList.add("is-animated");
      }
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach((stat) => observer.observe(stat));
}

if (rotatingValue) {
  const phrases = JSON.parse(rotatingValue.dataset.rotate || "[]");
  let currentIndex = 0;

  if (phrases.length > 1 && !prefersReducedMotion) {
    const swapDuration = 460;

    setInterval(() => {
      currentIndex = (currentIndex + 1) % phrases.length;

      const swap = rotatingValue.animate(
        [
          { opacity: 1, transform: "translateY(0)" },
          { opacity: 0, transform: "translateY(-10px)", offset: 0.42 },
          { opacity: 0, transform: "translateY(10px)", offset: 0.58 },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: swapDuration,
          easing: "ease-in-out",
        }
      );

      /*
       * Swap the words at the invisible midpoint of the fade, not up
       * front. Setting the text first shows the new phrase fading out,
       * and leaves the line blank for the whole gap.
       */
      window.setTimeout(() => {
        rotatingValue.textContent = phrases[currentIndex];
      }, swapDuration * 0.5);

      // A dropped animation must never leave the phrase invisible.
      swap.addEventListener("cancel", () => {
        rotatingValue.textContent = phrases[currentIndex];
      });
    }, 3600);
  }
}

if (interactiveCards.length) {
  interactiveCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;

      card.style.setProperty("--spotlight-x", `${x}%`);
      card.style.setProperty("--spotlight-y", `${y}%`);
    });

    card.addEventListener("touchstart", (event) => {
      const touch = event.touches[0];

      if (!touch) {
        return;
      }

      const bounds = card.getBoundingClientRect();
      const x = ((touch.clientX - bounds.left) / bounds.width) * 100;
      const y = ((touch.clientY - bounds.top) / bounds.height) * 100;

      card.style.setProperty("--spotlight-x", `${x}%`);
      card.style.setProperty("--spotlight-y", `${y}%`);
    }, { passive: true });
  });
}

const motionSurfaces = Array.from(
  new Set(
    [
      ...interactiveCards,
      ...document.querySelectorAll(
        ".service-detail-card, .testimonial-card, .proof-strip__item, .work-spotlight"
      ),
    ]
  )
);

if (supportsPointerTilt && motionSurfaces.length) {
  const resetSurfaceTilt = (surface) => {
    surface.style.removeProperty("transform");
  };

  motionSurfaces.forEach((surface) => {
    surface.addEventListener("mousemove", (event) => {
      const bounds = surface.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const intensity = 6.5;
      const lift = -8;
      const rotateY = (x - 0.5) * intensity * 2;
      const rotateX = (0.5 - y) * intensity * 2;

      surface.style.transform =
        `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) ` +
        `rotateY(${rotateY.toFixed(2)}deg) translateY(${lift}px)`;
    });

    surface.addEventListener("mouseleave", () => {
      resetSurfaceTilt(surface);
    });

    surface.addEventListener("blur", () => {
      resetSurfaceTilt(surface);
    });
  });
}

if (servicesShowcase && serviceNavItems.length && serviceStage.panel) {
  const totalServices = serviceNavItems.length;
  const serviceCycleDuration = 5200;
  let activeServiceIndex = 0;
  let serviceCycleId = 0;

  const restartServiceProgress = () => {
    if (!serviceStage.progress) {
      return;
    }

    serviceStage.progress.style.transition = "none";
    serviceStage.progress.style.transform = "scaleX(0)";
    serviceStage.progress.getBoundingClientRect();
    serviceStage.progress.style.transition = `transform ${serviceCycleDuration}ms linear`;
    serviceStage.progress.style.transform = "scaleX(1)";
  };

  const stopServiceCycle = () => {
    if (serviceCycleId) {
      window.clearTimeout(serviceCycleId);
      serviceCycleId = 0;
    }

    if (serviceStage.progress) {
      const computedTransform = window.getComputedStyle(serviceStage.progress).transform;

      if (computedTransform && computedTransform !== "none") {
        const matrix = new DOMMatrixReadOnly(computedTransform);
        serviceStage.progress.style.transform = `scaleX(${matrix.m11})`;
      }

      serviceStage.progress.style.transition = "none";
    }
  };

  const queueNextService = () => {
    // Always cycles, even under reduced-motion settings, so every service gets shown.
    stopServiceCycle();
    restartServiceProgress();
    serviceCycleId = window.setTimeout(() => {
      activateService((activeServiceIndex + 1) % totalServices);
    }, serviceCycleDuration);
  };

  const updateServiceStage = (item, index) => {
    const serviceTags = (item.dataset.serviceTags || "")
      .split("|")
      .map((tag) => tag.trim())
      .filter(Boolean);

    serviceNavItems.forEach((navItem, navIndex) => {
      navItem.classList.toggle("is-active", navIndex === index);
      navItem.setAttribute("aria-pressed", String(navIndex === index));
    });

    serviceStage.kicker.textContent = item.dataset.serviceKicker || "";
    serviceStage.title.textContent = item.dataset.serviceTitle || "";
    serviceStage.copy.textContent = item.dataset.serviceCopy || "";
    serviceStage.chips.innerHTML = serviceTags.map((tag) => `<span>${tag}</span>`).join("");
    serviceStage.count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(totalServices).padStart(2, "0")}`;

    if (!prefersReducedMotion && serviceStage.panel.animate) {
      serviceStage.panel.animate(
        [
          { opacity: 0.62, transform: "translateY(12px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 360,
          easing: "ease-out",
        }
      );
    }
  };

  function activateService(index) {
    activeServiceIndex = index;
    const activeItem = serviceNavItems[activeServiceIndex];

    updateServiceStage(activeItem, activeServiceIndex);

    queueNextService();
  }

  serviceNavItems.forEach((item, index) => {
    const activate = () => activateService(index);

    item.addEventListener("click", activate);
    item.addEventListener("focus", activate);

    item.addEventListener("mouseenter", () => {
      if (!isMobileViewport()) {
        activate();
      }
    });
  });

  window.addEventListener("resize", () => {
    queueNextService();
  });

  activateService(0);
}

const processPanel = {
  element: document.querySelector(".process-panel"),
  title: document.querySelector(".process-panel__title"),
  body: document.querySelector(".process-panel__body"),
  pill: document.querySelector(".process-panel__pill"),
  stat: document.querySelector(".process-panel__stat"),
  note: document.querySelector(".process-panel__note"),
};

const setActiveProcessStep = (step) => {
  if (!step || !processPanel.title) {
    return;
  }

  processSteps.forEach((item) => item.classList.remove("is-active"));
  step.classList.add("is-active");
  processSteps.forEach((item) => item.setAttribute("aria-pressed", String(item === step)));

  const title = step.querySelector("h3")?.textContent?.trim() || "";

  processPanel.title.textContent = title;
  processPanel.body.textContent = step.dataset.detail || "";
  processPanel.pill.textContent = step.dataset.panelLabel || "";
  processPanel.stat.textContent = step.dataset.panelStat || "";
  processPanel.note.textContent = step.dataset.panelNote || "";

  if (!prefersReducedMotion && processPanel.element?.animate) {
    processPanel.element.animate(
      [
        { opacity: 0.68, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 280, easing: "ease-out" }
    );
  }
};

if (processSteps.length && processPanel.title) {
  setActiveProcessStep(processSteps[0]);

  processSteps.forEach((step) => {
    const activate = () => {
      setActiveProcessStep(step);

      if (isMobileViewport()) {
        document.querySelector(".process-visual")?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "nearest",
        });
      }
    };

    step.addEventListener("mouseenter", activate);
    step.addEventListener("focus", activate);
    step.addEventListener("click", activate);
    step.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

const workSpotlight = {
  title: document.querySelector(".work-spotlight__title"),
  metric: document.querySelector(".work-spotlight__metric strong"),
  metricLabel: document.querySelector(".work-spotlight__metric span"),
  summary: document.querySelector(".work-spotlight__summary"),
  category: document.querySelector(".work-spotlight__category"),
  tags: document.querySelector(".work-spotlight__tags"),
};

const setActiveWorkCard = (card) => {
  if (!card || !workSpotlight.title) {
    return;
  }

  workCards.forEach((item) => item.classList.remove("is-active"));
  card.classList.add("is-active");
  workCards.forEach((item) => item.setAttribute("aria-pressed", String(item === card)));

  workSpotlight.title.textContent = card.dataset.client || "";
  workSpotlight.metric.textContent = card.dataset.metric || "";
  workSpotlight.metricLabel.textContent = card.dataset.metricLabel || "";
  workSpotlight.summary.textContent = card.dataset.summary || "";
  workSpotlight.category.textContent = card.dataset.category || "";

  const tags = (card.dataset.services || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  workSpotlight.tags.innerHTML = tags
    .map((tag) => `<span>${tag}</span>`)
    .join("");
};

if (workCards.length && workSpotlight.title) {
  setActiveWorkCard(workCards[0]);

  workCards.forEach((card) => {
    const activate = () => {
      setActiveWorkCard(card);

      if (isMobileViewport()) {
        document.querySelector(".work-spotlight")?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "nearest",
        });
      }
    };

    card.addEventListener("mouseenter", activate);
    card.addEventListener("focus", activate);
    card.addEventListener("click", activate);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(document.querySelectorAll(".primary-nav a[href^='#']"));

if (sections.length && navLinks.length) {
  const linkMap = new Map(
    navLinks.map((link) => [link.getAttribute("href")?.slice(1), link])
  );
  const setActiveNavLink = (sectionId) => {
    navLinks.forEach((link) => link.classList.remove("is-active"));
    linkMap.get(sectionId)?.classList.add("is-active");
  };

  const getCurrentSectionId = () => {
    const headerOffset = (header?.offsetHeight || 0) + 36;
    const scrollPosition = window.scrollY + headerOffset;
    let currentSectionId = sections[0]?.id;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        currentSectionId = section.id;
      }
    });

    return currentSectionId;
  };

  const syncActiveNavLink = () => {
    const currentSectionId = getCurrentSectionId();

    if (currentSectionId) {
      setActiveNavLink(currentSectionId);
    }
  };

  syncActiveNavLink();
  window.addEventListener("scroll", syncActiveNavLink, { passive: true });
  window.addEventListener("resize", syncActiveNavLink);
  window.addEventListener("load", syncActiveNavLink);
  window.addEventListener("hashchange", syncActiveNavLink);
}

const videoModal = document.querySelector("[data-video-modal]");
const videoPicker = document.querySelector("[data-video-picker]");
const videoLibraryElement = document.querySelector("[data-video-library]");

if (videoModal) {
  const player = videoModal.querySelector("video");
  const pickerTitle = videoPicker?.querySelector("[data-video-picker-title]");
  const pickerOptions = videoPicker?.querySelector("[data-video-picker-options]");
  let videoLibrary = {};

  try {
    videoLibrary = JSON.parse(videoLibraryElement?.textContent || "{}");
  } catch (error) {
    console.error("Could not read the video choices.", error);
  }

  const openDialogAtCurrentScroll = (dialog) => {
    const scrollLeft = window.scrollX;
    const scrollTop = window.scrollY;
    dialog.showModal();
    window.requestAnimationFrame(() => {
      if (window.scrollX !== scrollLeft || window.scrollY !== scrollTop) {
        window.scrollTo({ left: scrollLeft, top: scrollTop, behavior: "instant" });
      }
    });
  };

  const playVideo = (source) => {
    if (!source) {
      return;
    }

    if (videoModal.open) {
      videoModal.close();
    }

    player.src = source;
    openDialogAtCurrentScroll(videoModal);
    player.play().catch(() => {});
  };

  document.querySelectorAll("[data-video-group]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!videoPicker || !pickerTitle || !pickerOptions) {
        return;
      }

      const videos = videoLibrary[button.dataset.videoGroup] || [];
      if (!videos.length) {
        return;
      }

      const category = button.closest(".video-format-card")?.querySelector("h3")?.textContent.trim();
      pickerTitle.textContent = category ? `Choose a ${category} video` : "Choose a sample";
      pickerOptions.replaceChildren();

      videos.forEach((video) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "video-picker__option";
        option.setAttribute("aria-label", `Play ${video.title}`);

        const poster = document.createElement("img");
        poster.src = video.poster;
        poster.alt = "";
        poster.width = 360;
        poster.height = 640;
        poster.loading = "lazy";
        poster.decoding = "async";

        const label = document.createElement("span");
        label.textContent = video.title;

        option.append(poster, label);
        option.addEventListener("click", () => {
          videoPicker.close();
          playVideo(video.src);
        });
        pickerOptions.append(option);
      });

      if (!videoPicker.open) {
        openDialogAtCurrentScroll(videoPicker);
      }
    });
  });

  document.querySelectorAll("[data-video]").forEach((button) => {
    button.addEventListener("click", () => {
      playVideo(button.dataset.video);
    });
  });

  // Close on backdrop click; stop playback whenever the dialog closes.
  videoModal.addEventListener("click", (event) => {
    if (event.target === videoModal) {
      videoModal.close();
    }
  });

  videoPicker?.addEventListener("click", (event) => {
    if (event.target === videoPicker) {
      videoPicker.close();
    }
  });

  videoModal.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  });
}
