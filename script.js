(() => {
  const $ = id => document.getElementById(id);
  const defaultMessage = "You started as my best friend and became one of the most important people in my life. Thank you for every laugh, every honest talk, and every time you’ve been there for me. I hope your birthday is full of the same warmth and happiness you bring to everyone around you. No matter where life takes us, you’ll always have me in your corner. I love you so much, today and every day.";
  const storageKey = "akka-birthday-letter-v1";
  const candles = [...document.querySelectorAll(".candle")];
  let toastTimer;
  function readSaved() { try { return JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch { return {}; } }
  function render(data = readSaved()) {
    const name = typeof data.name === "string" && data.name.trim() ? data.name.trim() : "my dear akka";
    $("letterName").textContent = name + ",";
    $("letterMessage").textContent = typeof data.message === "string" && data.message.trim() ? data.message.trim() : defaultMessage;
  }
  render();
  function toast(message) {
    $("toast").textContent = message; $("toast").classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2800);
  }
  const progress = $("progress");
  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  }
  addEventListener("scroll", updateProgress, { passive: true }); updateProgress();

  const canvas = $("confetti"), ctx = canvas.getContext("2d");
  let pieces = [], raf = 0;
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio;
    canvas.style.width = innerWidth + "px"; canvas.style.height = innerHeight + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  resize(); addEventListener("resize", resize, { passive: true });
  function confettiBurst(x = innerWidth / 2, y = innerHeight / 2) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#c96f62", "#e8c77f", "#b4a3c7", "#efb5a2", "#fff7eb"];
    for (let i = 0; i < 110; i++) pieces.push({
      x, y, vx: (Math.random() - .5) * 9, vy: -3 - Math.random() * 8,
      size: 3 + Math.random() * 5, rot: Math.random() * 6, spin: (Math.random() - .5) * .2,
      color: colors[i % colors.length], life: 1
    });
    if (!raf) draw();
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    pieces = pieces.filter(p => p.life > 0 && p.y < innerHeight + 20);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.vy += .13; p.rot += p.spin; p.life -= .012;
      ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.6); ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (pieces.length) raf = requestAnimationFrame(draw);
    else { raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function burstOn(element) {
    const rect = element.getBoundingClientRect();
    confettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }
  const welcome = $("welcome"), openSurprise = $("openSurprise");
  const mainContent = document.querySelector("main"), nav = document.querySelector(".nav"), footer = document.querySelector("footer");
  mainContent.inert = true; nav.inert = true; footer.inert = true;
  openSurprise.focus();
  function startReveal() {
    if (openSurprise.disabled) return;
    openSurprise.disabled = true;
    welcome.classList.add("counting");
    const number = $("countdownNumber");
    const headline = $("welcomeTitle");
    [2, 1, "✳"].forEach((value, index) => {
      setTimeout(() => {
        number.textContent = value;
        number.classList.remove("tick"); void number.offsetWidth; number.classList.add("tick");
        if (value === "✳") {
          headline.innerHTML = "Happy<br><em>birthday!</em>";
          headline.classList.add("birthday-callout");
          $("welcomeCaption").textContent = "HAPPY BIRTHDAY, MY DEAR AKKA";
        }
      }, (index + 1) * 850);
    });
    setTimeout(() => welcome.classList.add("leaving"), 3400);
    setTimeout(() => {
      welcome.classList.add("gone");
      mainContent.inert = false; nav.inert = false; footer.inert = false;
      document.querySelector(".nav-link").focus();
      confettiBurst(innerWidth / 2, innerHeight * .42);
    }, 4250);
  }
  openSurprise.addEventListener("click", startReveal);
  document.addEventListener("keydown", event => {
    if (!welcome.classList.contains("gone") && event.key === "Tab") {
      event.preventDefault();
      openSurprise.focus();
    }
  });
  function blow(candle) {
    if (candle.classList.contains("off")) return;
    candle.classList.add("off");
    const remaining = candles.filter(item => !item.classList.contains("off")).length;
    if (!remaining) { toast("Wish made, my dear akka! ✨"); burstOn(candle); }
  }
  candles.forEach(candle => candle.addEventListener("click", () => blow(candle)));
  $("wishButton").addEventListener("click", () => {
    candles.forEach(candle => candle.classList.add("off"));
    document.querySelector(".wish-flames").classList.add("blown");
    $("wishCaption").textContent = "wish sent with all my love ♡";
    burstOn($("wishButton")); toast("Your birthday wish is on its way! ✨");
  });
  const modal = $("modal");
  function openModal() {
    const data = readSaved();
    $("nameInput").value = data.name || "my dear akka";
    $("messageInput").value = data.message || defaultMessage;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; $("nameInput").focus();
  }
  function closeModal() {
    modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = ""; $("personalize").focus();
  }
  $("personalize").addEventListener("click", openModal);
  $("close").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
    if (event.key === "Tab" && modal.classList.contains("open")) {
      const focusables = [...modal.querySelectorAll("button,input,textarea")];
      if (event.shiftKey && document.activeElement === focusables[0]) { event.preventDefault(); focusables.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === focusables.at(-1)) { event.preventDefault(); focusables[0].focus(); }
    }
  });
  $("editForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = { name: $("nameInput").value.trim() || "my dear akka", message: $("messageInput").value.trim() || defaultMessage };
    try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch {}
    render(data); closeModal(); toast("Your letter is ready, sealed with love ♡");
  });
})();
