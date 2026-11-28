(() => {
  const SCREENS = [
    { id: "screen-0", label: "Cuadernillo N.° 1 · Reconquista" },
    { id: "screen-1", label: "Actividad 1 · Empatía física" },
    { id: "screen-2", label: "Actividad 2 · Vínculos simétricos" },
    { id: "screen-3", label: "Actividad 3 · Vínculo asimétrico" },
    { id: "screen-4", label: "Cierre · La trama vincular" }
  ];

  // Grilla 8x8 con palabras reales del taller: AMISTAD, ROSI, MATE, GRUPO, TALLER, VINCULOS, MESA, ABRAZOS
  const WORD_GRID_ROWS = [
    "AMISTADE",
    "ROSILPQU",
    "CMATEVNZ",
    "GRUPOBKL",
    "TALLERJH",
    "VINCULOS",
    "MESAPARD",
    "ABRAZOSX"
  ];

  const TARGET_WORDS = [
    { word: "AMISTAD", row: 0, startCol: 0, length: 7 },
    { word: "ROSI", row: 1, startCol: 0, length: 4 },
    { word: "MATE", row: 2, startCol: 1, length: 4 },
    { word: "GRUPO", row: 3, startCol: 0, length: 5 }
  ];

  // Frase de la Actividad 2: las posiciones con "_" se ocultan inicialmente
  const TARGET_PHRASE = "Compartir el mate y la palabra nos hace sentir acompañados.";
  const HIDDEN_INDICES = new Set([
    1, 4, 7, 11, 14, 16, 18, 22, 25, 28, 32, 36, 40, 44, 48, 52, 55
  ]);

  let currentScreen = 0;
  let glassesOn = false;
  let teresaHelped = false;
  let rosiHelped = false;
  let dodgeAttempts = 0;
  let fillTimer = null;
  let prevFoundCount = 0;
  let couponStamped = false;

  const peekState = {
    movedDistance: 0,
    lastX: null,
    lastY: null,
    hintShown: false,
    suppressNextClick: false
  };

  const metaLabel = document.getElementById("meta-label");
  const btnSound = document.getElementById("btn-sound");
  const dots = Array.from(document.querySelectorAll("#progress-dots .dot"));
  const paperSheet = document.querySelector(".paper-sheet");

  const photocopyBox = document.getElementById("photocopy-box");
  const blurContainer = document.getElementById("blur-container");
  const sharpPeephole = document.getElementById("sharp-peephole");
  const tapHint1 = document.getElementById("tap-hint-1");
  const wordGridEl = document.getElementById("word-grid");
  const wordChips = Array.from(document.querySelectorAll(".word-chip"));
  const wordProgress = document.getElementById("word-progress");
  const squintFeedback = document.getElementById("squint-feedback");
  const btnGlasses = document.getElementById("btn-glasses");
  const lucasChat = document.getElementById("lucas-chat");
  const blurPopup = document.getElementById("blur-popup");
  const btnCloseBlurPopup = document.getElementById("btn-close-blur-popup");
  const note1 = document.getElementById("note-1");
  const next1 = document.getElementById("next-1");

  const misprintBanner = document.getElementById("misprint-banner");
  const tonerSmudge = document.getElementById("toner-smudge");
  const tapHint2 = document.getElementById("tap-hint-2");
  const incompleteTextEl = document.getElementById("incomplete-text");
  const btnTeresa = document.getElementById("btn-teresa");
  const teresaChat = document.getElementById("teresa-chat");
  const note2 = document.getElementById("note-2");
  const next2 = document.getElementById("next-2");

  const tinyArena = document.getElementById("tiny-arena");
  const btnTinyGoogle = document.getElementById("btn-tiny-google");
  const techStatus = document.getElementById("tech-status");
  const btnRosi = document.getElementById("btn-rosi");
  const rosiChat = document.getElementById("rosi-chat");
  const defCard = document.getElementById("def-card");
  const note3 = document.getElementById("note-3");
  const next3 = document.getElementById("next-3");

  const reflectionButtons = Array.from(document.querySelectorAll(".btn-reflection"));
  const reflectionReply = document.getElementById("reflection-reply");
  const closureReveal = document.getElementById("closure-reveal");
  const keepsakeCoupon = document.getElementById("keepsake-coupon");
  const closureQuote = document.getElementById("closure-quote");
  const btnStampCoupon = document.getElementById("btn-stamp-coupon");
  const btnCopyQuote = document.getElementById("btn-copy-quote");
  const couponStatus = document.getElementById("coupon-status");

  function vibrate(pattern) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  }

  function playSound(kind) {
    window.TallerAudio?.play(kind);
  }

  function showScreen(index) {
    currentScreen = index;
    SCREENS.forEach((screen, idx) => {
      const el = document.getElementById(screen.id);
      el.classList.toggle("is-active", idx === index);
    });

    metaLabel.textContent = SCREENS[index].label;
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-current", idx === index);
      dot.classList.toggle("is-done", idx < index);
    });

    paperSheet.classList.remove("is-turning");
    void paperSheet.offsetWidth;
    paperSheet.classList.add("is-turning");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --- Pantalla 1: Sopa de letras ---
  function openBlurPopup() {
    playSound("error");
    blurPopup.classList.remove("is-hidden");
    btnCloseBlurPopup.focus();
  }

  function closeBlurPopup() {
    blurPopup.classList.add("is-hidden");
  }

  let gridCells = [];

  function updateFoundWords() {
    gridCells.flat().forEach((cell) => cell.classList.remove("is-found"));
    wordChips.forEach((chip) => chip.classList.remove("is-found"));

    let foundCount = 0;
    TARGET_WORDS.forEach(({ word, row, startCol, length }) => {
      const cells = Array.from({ length }, (_, offset) => gridCells[row]?.[startCol + offset]).filter(Boolean);
      if (cells.length === length && cells.every((cell) => cell.classList.contains("is-marked"))) {
        foundCount += 1;
        cells.forEach((cell) => cell.classList.add("is-found"));
        const chip = wordChips.find((el) => el.textContent.trim() === word);
        if (chip) chip.classList.add("is-found");
      }
    });

    if (foundCount > prevFoundCount) {
      vibrate(25);
      playSound(foundCount === TARGET_WORDS.length ? "success" : "word");
    }
    prevFoundCount = foundCount;

    wordProgress.textContent =
      foundCount === TARGET_WORDS.length
        ? "¡Encontraron las 4 palabras! Ya podés pasar a la siguiente hoja."
        : `Encontradas: ${foundCount} / ${TARGET_WORDS.length}`;
    wordProgress.classList.toggle("is-complete", foundCount === TARGET_WORDS.length);
  }

  function syncPeepholeLayer() {
    if (!sharpPeephole) return;
    sharpPeephole.innerHTML = "";
    const clone = blurContainer.cloneNode(true);
    clone.removeAttribute("id");
    clone.classList.remove("blur-target");
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    sharpPeephole.appendChild(clone);
  }

  function updateLensPosition(clientX, clientY, { trackMove = true } = {}) {
    if (glassesOn || !photocopyBox) return;
    const rect = photocopyBox.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
    photocopyBox.style.setProperty("--lens-x", `${Math.round(x)}px`);
    photocopyBox.style.setProperty("--lens-y", `${Math.round(y)}px`);
    if (sharpPeephole) {
      // `.sharp-peephole` tiene inset: 12px, compensar el origen para alinear 1:1 con #blur-container
      sharpPeephole.style.setProperty("--lens-x", `${Math.round(x - 12)}px`);
      sharpPeephole.style.setProperty("--lens-y", `${Math.round(y - 12)}px`);
    }
    photocopyBox.classList.add("is-peeking");

    if (trackMove && peekState.lastX !== null) {
      peekState.movedDistance += Math.hypot(x - peekState.lastX, y - peekState.lastY);
      if (peekState.movedDistance > 16) {
        peekState.suppressNextClick = true;
      }
      if (peekState.movedDistance > 36 && !peekState.hintShown) {
        peekState.hintShown = true;
        btnGlasses.classList.remove("is-hidden");
        squintFeedback.textContent = "Apenas se distingue por partes... mejor pedirle los lentes a Lucas.";
      }
    }
    peekState.lastX = x;
    peekState.lastY = y;
  }

  function clearLensHover() {
    if (!photocopyBox) return;
    photocopyBox.classList.remove("is-peeking");
    peekState.lastX = null;
    peekState.lastY = null;
  }

  function buildWordGrid() {
    wordGridEl.innerHTML = "";
    gridCells = WORD_GRID_ROWS.map((row) =>
      row.split("").map((letter) => {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "word-cell";
        cell.textContent = letter;
        cell.setAttribute("aria-label", `Letra ${letter}`);
        cell.addEventListener("click", () => {
          if (!glassesOn) {
            if (peekState.suppressNextClick) {
              peekState.suppressNextClick = false;
              return;
            }
            btnGlasses.classList.remove("is-hidden");
            openBlurPopup();
            return;
          }
          cell.classList.toggle("is-marked");
          playSound("tap");
          updateFoundWords();
        });
        wordGridEl.appendChild(cell);
        return cell;
      })
    );
    syncPeepholeLayer();
  }

  function putOnGlasses() {
    if (glassesOn) return;
    glassesOn = true;
    playSound("focus");
    photocopyBox.classList.remove("is-peeking");
    photocopyBox.classList.add("is-clear");
    tapHint1.classList.add("is-hidden");
    squintFeedback.textContent = "¡Ahora sí! Ya podés marcar las letras con Lucas.";
    squintFeedback.style.color = "#2d6a4f";
    btnGlasses.classList.add("is-hidden");
    lucasChat.classList.remove("is-hidden");
    note1.classList.remove("is-hidden");
    next1.classList.remove("is-hidden");
  }

  // --- Pantalla 2: Caracteres faltantes ---
  function buildIncompleteText() {
    incompleteTextEl.innerHTML = "";
    let currentWord = null;

    TARGET_PHRASE.split("").forEach((char, idx) => {
      if (char === " ") {
        currentWord = null;
        incompleteTextEl.appendChild(document.createTextNode(" "));
        return;
      }

      if (!currentWord) {
        currentWord = document.createElement("span");
        currentWord.className = "word-token";
        incompleteTextEl.appendChild(currentWord);
      }

      if (HIDDEN_INDICES.has(idx)) {
        const slot = document.createElement("span");
        slot.className = "char-slot";
        slot.dataset.char = char;
        slot.textContent = "_";
        currentWord.appendChild(slot);
      } else {
        currentWord.appendChild(document.createTextNode(char));
      }
    });
  }

  function revealTeresaPrompt() {
    if (teresaHelped) return;
    playSound("error");
    misprintBanner.classList.remove("is-hidden");
    btnTeresa.classList.remove("is-hidden");
    tapHint2.classList.add("is-hidden");
  }

  function askTeresa() {
    if (teresaHelped) return;
    teresaHelped = true;
    playSound("tap");
    btnTeresa.classList.add("is-hidden");
    teresaChat.classList.remove("is-hidden");

    const slots = Array.from(incompleteTextEl.querySelectorAll(".char-slot"));
    let i = 0;
    fillTimer = window.setInterval(() => {
      if (i >= slots.length) {
        window.clearInterval(fillTimer);
        fillTimer = null;
        playSound("success");
        note2.classList.remove("is-hidden");
        next2.classList.remove("is-hidden");
        return;
      }
      const slot = slots[i];
      slot.textContent = slot.dataset.char;
      slot.classList.add("is-filled");
      playSound("type");
      i += 1;
    }, 65);
  }

  // --- Pantalla 3: Botón tecnológico esquivo y Rosi ---
  function dodgeTinyButton(event) {
    if (rosiHelped) return;
    if (event) event.preventDefault();
    dodgeAttempts += 1;
    vibrate([20, 30, 20]);
    playSound("error");

    const offsetX = Math.round((Math.random() - 0.5) * 140);
    const offsetY = Math.round((Math.random() - 0.5) * 26);
    btnTinyGoogle.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

    if (dodgeAttempts === 1) {
      techStatus.textContent = "¡Uy! El botón es muy chiquito y se corrió.";
    } else if (dodgeAttempts === 2) {
      techStatus.textContent = "Otra vez... qué frustrante cuando la pantalla no responde.";
    } else {
      techStatus.textContent = "Pedile una mano a Rosi para destrabarlo.";
      btnRosi.classList.remove("is-hidden");
      btnRosi.classList.add("is-pulsing");
    }
  }

  function askRosi() {
    if (rosiHelped) return;
    rosiHelped = true;
    playSound("success");
    btnRosi.classList.remove("is-pulsing");
    btnRosi.classList.add("is-hidden");
    btnTinyGoogle.style.transform = "translate(0, 0)";
    tinyArena.classList.add("is-hidden");
    techStatus.textContent = "";
    techStatus.classList.add("is-hidden");
    rosiChat.classList.remove("is-hidden");
    defCard.classList.remove("is-hidden");
    note3.classList.remove("is-hidden");
    next3.classList.remove("is-hidden");
  }

  // --- Reinicio completo ---
  function resetApp() {
    if (fillTimer) {
      window.clearInterval(fillTimer);
      fillTimer = null;
    }

    glassesOn = false;
    teresaHelped = false;
    rosiHelped = false;
    dodgeAttempts = 0;
    prevFoundCount = 0;
    couponStamped = false;
    peekState.movedDistance = 0;
    peekState.lastX = null;
    peekState.lastY = null;
    peekState.hintShown = false;
    peekState.suppressNextClick = false;

    photocopyBox.classList.remove("is-clear", "is-peeking");
    photocopyBox.style.removeProperty("--lens-x");
    photocopyBox.style.removeProperty("--lens-y");
    if (sharpPeephole) {
      sharpPeephole.style.removeProperty("--lens-x");
      sharpPeephole.style.removeProperty("--lens-y");
    }
    tapHint1.classList.remove("is-hidden");
    squintFeedback.textContent = "";
    squintFeedback.style.color = "";
    closeBlurPopup();
    btnGlasses.classList.add("is-hidden");
    lucasChat.classList.add("is-hidden");
    note1.classList.add("is-hidden");
    next1.classList.add("is-hidden");
    wordChips.forEach((chip) => chip.classList.remove("is-found"));
    wordProgress.textContent = `Encontradas: 0 / ${TARGET_WORDS.length}`;
    wordProgress.classList.remove("is-complete");
    buildWordGrid();

    misprintBanner.classList.add("is-hidden");
    btnTeresa.classList.add("is-hidden");
    tapHint2.classList.remove("is-hidden");
    teresaChat.classList.add("is-hidden");
    note2.classList.add("is-hidden");
    next2.classList.add("is-hidden");
    buildIncompleteText();

    tinyArena.classList.remove("is-hidden");
    btnTinyGoogle.style.transform = "translate(0, 0)";
    techStatus.textContent = "";
    techStatus.classList.remove("is-hidden");
    btnRosi.classList.add("is-hidden");
    btnRosi.classList.remove("is-pulsing");
    rosiChat.classList.add("is-hidden");
    defCard.classList.add("is-hidden");
    note3.classList.add("is-hidden");
    next3.classList.add("is-hidden");

    reflectionButtons.forEach((btn) => {
      btn.classList.remove("is-selected");
      btn.disabled = false;
    });
    reflectionReply.classList.add("is-hidden");
    reflectionReply.textContent = "";
    keepsakeCoupon.classList.remove("is-stamped");
    btnStampCoupon.classList.remove("is-stamped");
    btnStampCoupon.setAttribute("aria-pressed", "false");
    btnStampCoupon.textContent = "🔖 Estampar ficha del taller";
    couponStatus.textContent = "";
    closureReveal.classList.add("is-hidden");

    showScreen(0);
  }

  function stampKeepsakeCoupon() {
    if (couponStamped) {
      playSound("stamp");
      return;
    }
    couponStamped = true;
    vibrate(25);
    playSound("stamp");
    keepsakeCoupon.classList.add("is-stamped");
    btnStampCoupon.classList.add("is-stamped");
    btnStampCoupon.setAttribute("aria-pressed", "true");
    btnStampCoupon.textContent = "✓ Ficha estampada";
    couponStatus.textContent = "Ficha sellada. ¡Gracias por compartir el taller!";
  }

  function copyClosureQuote() {
    const text = closureQuote.textContent.replace(/\s+/g, " ").trim();
    const finish = (ok) => {
      playSound("tap");
      if (ok) {
        couponStatus.textContent = "¡Frase copiada al portapapeles!";
        return;
      }
      selectQuoteText();
      couponStatus.textContent = "¡Frase seleccionada! Usá Copiar para guardarla.";
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(() => finish(true)).catch(() => fallbackCopy(text, finish));
      return;
    }
    fallbackCopy(text, finish);
  }

  function selectQuoteText() {
    try {
      const sel = window.getSelection?.();
      if (!sel) return;
      const range = document.createRange();
      range.selectNodeContents(closureQuote);
      sel.removeAllRanges();
      sel.addRange(range);
    } catch {
      // Ignorar si la selección no está disponible
    }
  }

  function fallbackCopy(text, cb) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.focus();
      area.select();
      area.setSelectionRange(0, text.length);
      const copied = document.execCommand("copy");
      area.remove();
      cb(copied);
    } catch {
      cb(false);
    }
  }

  // Eventos
  window.TallerAudio?.bindToggleButton(btnSound, { toggleEffect: "tap" });

  document.getElementById("btn-start").addEventListener("click", () => {
    playSound("page");
    showScreen(1);
  });

  photocopyBox.addEventListener("pointerdown", (event) => {
    if (glassesOn) return;
    peekState.movedDistance = 0;
    peekState.suppressNextClick = false;
    peekState.lastX = null;
    peekState.lastY = null;
    updateLensPosition(event.clientX, event.clientY, { trackMove: false });
  });
  photocopyBox.addEventListener("pointermove", (event) => {
    if (glassesOn) return;
    updateLensPosition(event.clientX, event.clientY, { trackMove: true });
  });
  photocopyBox.addEventListener("touchstart", (event) => {
    if (glassesOn || !event.touches[0]) return;
    peekState.movedDistance = 0;
    peekState.suppressNextClick = false;
    peekState.lastX = null;
    peekState.lastY = null;
    updateLensPosition(event.touches[0].clientX, event.touches[0].clientY, { trackMove: false });
  }, { passive: true });
  photocopyBox.addEventListener("touchmove", (event) => {
    if (glassesOn || !event.touches[0]) return;
    updateLensPosition(event.touches[0].clientX, event.touches[0].clientY, { trackMove: true });
  }, { passive: true });
  photocopyBox.addEventListener("pointerleave", clearLensHover);

  blurContainer.addEventListener("click", (event) => {
    if (!glassesOn && !event.target.closest(".word-cell")) {
      if (peekState.suppressNextClick) {
        peekState.suppressNextClick = false;
        return;
      }
      btnGlasses.classList.remove("is-hidden");
      openBlurPopup();
    }
  });
  btnCloseBlurPopup.addEventListener("click", () => {
    playSound("tap");
    closeBlurPopup();
  });
  blurPopup.addEventListener("click", (event) => {
    if (event.target === blurPopup) closeBlurPopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !blurPopup.classList.contains("is-hidden")) {
      closeBlurPopup();
    }
  });
  btnGlasses.addEventListener("click", putOnGlasses);
  next1.addEventListener("click", () => {
    playSound("page");
    showScreen(2);
  });

  tonerSmudge.addEventListener("click", revealTeresaPrompt);
  tonerSmudge.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      revealTeresaPrompt();
    }
  });
  btnTeresa.addEventListener("click", askTeresa);
  next2.addEventListener("click", () => {
    playSound("page");
    showScreen(3);
  });

  btnTinyGoogle.addEventListener("mouseenter", dodgeTinyButton);
  btnTinyGoogle.addEventListener("touchstart", dodgeTinyButton, { passive: false });
  btnTinyGoogle.addEventListener("click", dodgeTinyButton);
  btnRosi.addEventListener("click", askRosi);
  next3.addEventListener("click", () => {
    playSound("page");
    showScreen(4);
  });

  document.querySelectorAll(".btn-prev").forEach((btn) =>
    btn.addEventListener("click", () => {
      playSound("page");
      showScreen(Number(btn.dataset.prev));
    })
  );

  const REFLECTION_REPLIES = {
    memoria: "¡Ojo! Incluso con buena memoria, sin lentes, sin la hoja de Teresa y sin Rosi la tarea quedaba trabada.",
    ayuda: "¡Exacto! Solo cuando aparecieron Lucas, Teresa y Rosi pudiste avanzar."
  };

  reflectionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      playSound("success");
      reflectionButtons.forEach((other) => {
        other.classList.toggle("is-selected", other === btn);
        other.disabled = true;
      });
      reflectionReply.textContent = REFLECTION_REPLIES[btn.dataset.choice] || "";
      reflectionReply.classList.remove("is-hidden");
      closureReveal.classList.remove("is-hidden");
    });
  });

  btnStampCoupon.addEventListener("click", stampKeepsakeCoupon);
  btnCopyQuote.addEventListener("click", copyClosureQuote);

  document.getElementById("btn-restart").addEventListener("click", () => {
    playSound("page");
    resetApp();
  });

  // Inicialización
  buildWordGrid();
  buildIncompleteText();
  showScreen(0);
})();
