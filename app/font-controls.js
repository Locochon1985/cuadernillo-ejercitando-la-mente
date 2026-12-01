(() => {
  const STORAGE_SCALE_KEY = "taller_font_scale";
  const STORAGE_BOLD_KEY = "taller_font_bold";
  const MIN_SCALE = 0.8;
  const MAX_SCALE = 1.4;
  const STEP = 0.1;

  let fontScale = 1;
  let isBold = false;

  try {
    const savedScale = parseFloat(localStorage.getItem(STORAGE_SCALE_KEY));
    if (!Number.isNaN(savedScale) && savedScale >= MIN_SCALE && savedScale <= MAX_SCALE) {
      fontScale = Math.round(savedScale * 10) / 10;
    }
    isBold = localStorage.getItem(STORAGE_BOLD_KEY) === "1";
  } catch (_) {
    // Ignorar errores de almacenamiento en modo privado
  }

  const btnDec = document.getElementById("btn-font-dec");
  const btnInc = document.getElementById("btn-font-inc");
  const btnBold = document.getElementById("btn-font-bold");

  function applySettings() {
    document.documentElement.style.fontSize = `${Math.round(fontScale * 100)}%`;
    document.documentElement.classList.toggle("is-bold-text", isBold);

    if (btnDec) btnDec.disabled = fontScale <= MIN_SCALE;
    if (btnInc) btnInc.disabled = fontScale >= MAX_SCALE;
    if (btnBold) {
      btnBold.setAttribute("aria-pressed", String(isBold));
      btnBold.title = isBold ? "Desactivar letra más gruesa" : "Activar letra más gruesa";
    }

    window.dispatchEvent(new CustomEvent("taller:fontchange"));
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SCALE_KEY, String(fontScale));
      localStorage.setItem(STORAGE_BOLD_KEY, isBold ? "1" : "0");
    } catch (_) {
      // Ignorar errores de almacenamiento
    }
  }

  if (btnDec) {
    btnDec.addEventListener("click", () => {
      if (fontScale <= MIN_SCALE) return;
      fontScale = Math.max(MIN_SCALE, Math.round((fontScale - STEP) * 10) / 10);
      applySettings();
      saveSettings();
      window.TallerAudio?.play("tap");
    });
  }

  if (btnInc) {
    btnInc.addEventListener("click", () => {
      if (fontScale >= MAX_SCALE) return;
      fontScale = Math.min(MAX_SCALE, Math.round((fontScale + STEP) * 10) / 10);
      applySettings();
      saveSettings();
      window.TallerAudio?.play("tap");
    });
  }

  if (btnBold) {
    btnBold.addEventListener("click", () => {
      isBold = !isBold;
      applySettings();
      saveSettings();
      window.TallerAudio?.play("tap");
    });
  }

  applySettings();
})();
