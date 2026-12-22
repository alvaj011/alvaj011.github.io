// Only load and run concert previews when the media panel is open and in view.
// The clips always loop silently until a visitor chooses to listen.
const concertPanel = document.querySelector("dialog .work");
const concertCards = [...document.querySelectorAll(".concert-clip")];
const concertVisible = new Set();
const minVisible = 0.15;
const concertMotion = matchMedia("(prefers-reduced-motion: reduce)");
let concertsActive = false;
let audibleConcert = null;
let soundAttempt = 0;

function concertVideo(card) { return card.querySelector("video"); }
function primeConcert(card) {
  const v = concertVideo(card);
  if (!v.hasAttribute("src")) {
    v.defaultMuted = true;
    v.muted = true;
    v.src = v.dataset.src;
  }
  return v;
}
function setSoundLabel(card, label, pressed) {
  card.querySelector(".concert-sound").textContent = label;
  card.setAttribute("aria-pressed", String(pressed));
}
function playSilent(card) {
  if (!concertsActive || document.hidden || !concertVisible.has(card) || concertMotion.matches || audibleConcert === card) return;
  const v = primeConcert(card);
  v.muted = true;
  v.play().catch(() => {});
}
function silenceConcert(card, resume = true) {
  if (audibleConcert === card) {
    audibleConcert = null;
    soundAttempt++;
  }
  concertVideo(card).muted = true;
  setSoundLabel(card, "", false);
  if (resume) playSilent(card);
}
async function listenToConcert(card) {
  if (!concertsActive || document.hidden || !concertVisible.has(card)) return;
  if (audibleConcert && audibleConcert !== card) silenceConcert(audibleConcert);
  const attempt = ++soundAttempt;
  const v = primeConcert(card);
  audibleConcert = card;
  v.muted = false;
  setSoundLabel(card, "Sound on", true);
  try {
    await v.play();
    if (attempt !== soundAttempt || audibleConcert !== card) return;
    if (v.paused || v.muted) throw new Error("Audio requires interaction");
  } catch {
    if (attempt !== soundAttempt || audibleConcert !== card) return;
    audibleConcert = null;
    v.muted = true;
    setSoundLabel(card, "Tap for sound", false);
    playSilent(card);
  }
}
const concertObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const card = entry.target;
    if (entry.isIntersecting && entry.intersectionRatio >= minVisible && concertsActive) {
      concertVisible.add(card);
      playSilent(card);
    } else {
      concertVisible.delete(card);
      silenceConcert(card, false);
      concertVideo(card).pause();
    }
  }
}, {root:concertPanel, threshold:[0, minVisible]});

function setConcertsActive(active) {
  if (concertsActive === active) return;
  concertsActive = active;
  if (active) {
    concertCards.forEach(card => concertObserver.observe(card));
  } else {
    concertObserver.disconnect();
    concertVisible.clear();
    for (const card of concertCards) {
      silenceConcert(card, false);
      concertVideo(card).pause();
    }
  }
}
for (const card of concertCards) {
  card.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && concertsActive) listenToConcert(card);
  });
  card.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") {
      silenceConcert(card);
      if (concertMotion.matches) concertVideo(card).pause();
    }
  });
  card.addEventListener("click", () => {
    if (audibleConcert === card && !concertVideo(card).muted) {
      silenceConcert(card);
      if (concertMotion.matches) concertVideo(card).pause();
    } else {
      listenToConcert(card);
    }
  });
  card.addEventListener("blur", () => {
    if (!card.matches(":hover") && audibleConcert === card) silenceConcert(card);
  });
}
concertMotion.addEventListener("change", () => {
  concertCards.forEach(card => {
    if (concertMotion.matches && audibleConcert !== card) concertVideo(card).pause();
    else playSilent(card);
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    concertCards.forEach(card => {
      silenceConcert(card, false);
      concertVideo(card).pause();
    });
  } else if (concertsActive) {
    concertVisible.forEach(playSilent);
  }
});
