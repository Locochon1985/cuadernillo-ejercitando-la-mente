(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const deckSheet = document.getElementById("deck-sheet");
  const deckInner = deckSheet.querySelector(".deck-inner");
  const slideCounter = document.getElementById("slide-counter");
  const slideDotsEl = document.getElementById("slide-dots");
  const deckHint = document.getElementById("deck-hint");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnSound = document.getElementById("btn-sound");
  const btnOverview = document.getElementById("btn-overview");
  const btnCloseOverview = document.getElementById("btn-close-overview");
  const overviewModal = document.getElementById("overview-modal");
  const overviewList = document.getElementById("overview-list");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const btnRestartDeck = document.getElementById("btn-restart-deck");
  const cardImplicit = document.getElementById("card-implicit");
  const btnRevealImplicit = document.getElementById("btn-reveal-implicit");
  const implicitBody = document.getElementById("implicit-body");
  const workshopVideo = document.getElementById("workshop-video");

  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const btnCloseLightbox = document.getElementById("btn-close-lightbox");

  let currentIndex = 0;
  let touchStartX = null;

  function playEffect(kind) {
    window.TallerAudio?.play(kind);
  }

  function buildNavigation() {
    slideDotsEl.innerHTML = "";
    overviewList.innerHTML = "";

    slides.forEach((slide, idx) => {
      const title = slide.dataset.title || `Diapositiva ${idx + 1}`;

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slide-dot";
      dot.setAttribute("aria-label", `Ir a ${title}`);
      dot.title = `${idx + 1}. ${title}`;
      dot.addEventListener("click", () => goToSlide(idx));
      slideDotsEl.appendChild(dot);

      const item = document.createElement("button");
      item.type = "button";
      item.className = "overview-item";
      const itemNum = document.createElement("span");
      itemNum.textContent = `Diapositiva ${idx + 1}`;
      const itemTitle = document.createElement("strong");
      itemTitle.textContent = title;
      item.append(itemNum, itemTitle);
      item.addEventListener("click", () => {
        closeOverview();
        goToSlide(idx);
      });
      overviewList.appendChild(item);
    });
  }

  function pauseVideoIfNeeded(nextIdx) {
    if (!workshopVideo) return;
    const videoSlideIdx = slides.findIndex((s) => s.contains(workshopVideo));
    if (nextIdx !== videoSlideIdx && !workshopVideo.paused) {
      workshopVideo.pause();
    }
  }

  function goToSlide(index, { silent = false } = {}) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    pauseVideoIfNeeded(clamped);

    const isBackward = clamped < currentIndex;
    if (!silent && clamped !== currentIndex) {
      playEffect(isBackward ? "prev" : "next");
    }

    currentIndex = clamped;
    slides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === clamped);
    });

    const dots = Array.from(slideDotsEl.children);
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-current", idx === clamped);
      dot.classList.toggle("is-done", idx < clamped);
    });

    const overviewItems = Array.from(overviewList.children);
    overviewItems.forEach((item, idx) => {
      item.classList.toggle("is-current", idx === clamped);
    });

    const title = slides[clamped].dataset.title || "";
    slideCounter.textContent = `${clamped + 1} / ${slides.length}`;
    deckHint.textContent = `${title}`;
    btnPrev.disabled = clamped === 0;
    btnNext.disabled = clamped === slides.length - 1;

    if (!silent) {
      deckSheet.classList.remove("is-turning-next", "is-turning-prev");
      void deckSheet.offsetWidth;
      deckSheet.classList.add(isBackward ? "is-turning-prev" : "is-turning-next");
    }

    if (window.location.hash !== `#slide-${clamped + 1}`) {
      history.replaceState(null, "", `#slide-${clamped + 1}`);
    }

    requestAnimationFrame(fitActiveSlide);
  }

  function fitActiveSlide() {
    const activeSlide = slides[currentIndex];
    if (!activeSlide || !deckInner) return;
    activeSlide.style.zoom = "";
    const available = deckInner.clientHeight;
    const needed = activeSlide.scrollHeight;
    if (available > 0 && needed > available) {
      const ratio = Math.max(0.55, (available - 2) / needed);
      activeSlide.style.zoom = String(Number(ratio.toFixed(3)));
    }
  }

  function openOverview() {
    playEffect("open");
    overviewModal.classList.remove("is-hidden");
    btnOverview.setAttribute("aria-expanded", "true");
    btnCloseOverview.focus();
  }

  function closeOverview() {
    if (!overviewModal.classList.contains("is-hidden")) playEffect("close");
    overviewModal.classList.add("is-hidden");
    btnOverview.setAttribute("aria-expanded", "false");
  }

  function openLightbox(src, caption) {
    playEffect("open");
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightboxModal.classList.remove("is-hidden");
    btnCloseLightbox.focus();
  }

  function closeLightbox() {
    if (!lightboxModal.classList.contains("is-hidden")) playEffect("close");
    lightboxModal.classList.add("is-hidden");
    lightboxImg.src = "";
  }

  function toggleFullscreen() {
    playEffect("toggle");
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener("fullscreenchange", () => {
    const active = Boolean(document.fullscreenElement);
    btnFullscreen.setAttribute("aria-pressed", String(active));
    btnFullscreen.textContent = active ? "✕ Salir" : "⛶ Ampliar";
    requestAnimationFrame(fitActiveSlide);
  });

  btnPrev.addEventListener("click", () => goToSlide(currentIndex - 1));
  btnNext.addEventListener("click", () => goToSlide(currentIndex + 1));
  if (btnRestartDeck) {
    btnRestartDeck.addEventListener("click", () => goToSlide(0));
  }

    if (btnRevealImplicit && implicitBody && cardImplicit) {
    btnRevealImplicit.addEventListener("click", () => {
      const opening = implicitBody.classList.contains("is-hidden");
      implicitBody.classList.toggle("is-hidden", !opening);
      cardImplicit.classList.toggle("is-revealed", opening);
      cardImplicit.closest(".slide")?.classList.toggle("has-implicit-open", opening);
      btnRevealImplicit.setAttribute("aria-expanded", String(opening));
      btnRevealImplicit.textContent = opening ? "✓ Desplegada" : "📄 Destapar lo que ocurre";
      playEffect(opening ? "open" : "close");
    });
  }

  window.TallerAudio?.bindToggleButton(btnSound, { toggleEffect: "toggle" });

  btnOverview.addEventListener("click", openOverview);
  btnCloseOverview.addEventListener("click", closeOverview);
  overviewModal.addEventListener("click", (event) => {
    if (event.target === overviewModal) closeOverview();
  });

  btnFullscreen.addEventListener("click", toggleFullscreen);

  for (const tile of document.querySelectorAll(".photo-tile")) {
    tile.addEventListener("click", () => {
      openLightbox(tile.dataset.src, tile.dataset.caption || "");
    });
  }

  btnCloseLightbox.addEventListener("click", closeLightbox);
  lightboxModal.addEventListener("click", (event) => {
    if (event.target === lightboxModal) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightboxModal.classList.contains("is-hidden")) {
      if (event.key === "Escape") closeLightbox();
      return;
    }
    if (!overviewModal.classList.contains("is-hidden")) {
      if (event.key === "Escape") closeOverview();
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === "VIDEO" && event.key === " ") return;

    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goToSlide(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goToSlide(slides.length - 1);
    } else if (event.key === "f" || event.key === "F") {
      toggleFullscreen();
    }
  });

  deckSheet.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0]?.clientX ?? null;
  }, { passive: true });

  deckSheet.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX;
    const delta = endX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) < 48) return;
    if (delta < 0) goToSlide(currentIndex + 1);
    else goToSlide(currentIndex - 1);
  }, { passive: true });

  function getInitialSlideIndex() {
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    if (!match) return 0;
    const parsed = Number(match[1]) - 1;
    return Number.isInteger(parsed) && parsed >= 0 && parsed < slides.length ? parsed : 0;
  }

  buildNavigation();
  goToSlide(getInitialSlideIndex(), { silent: true });

  window.addEventListener("resize", () => requestAnimationFrame(fitActiveSlide));
  window.addEventListener("taller:fontchange", () => requestAnimationFrame(fitActiveSlide));

  window.addEventListener("hashchange", () => {
    const idx = getInitialSlideIndex();
    if (idx !== currentIndex) goToSlide(idx, { silent: true });
  });
})();
