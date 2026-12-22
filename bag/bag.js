// Swap the chosen object with the one in the big spot.
let current = 2;

function pick(number) {
  if (number === current) {
    document.querySelector(".story").scrollIntoView({block: "nearest"});
    return;
  }

  const big = document.getElementById("item" + current);
  const chosen = document.getElementById("item" + number);
  const smallSpot = chosen.parentElement;
  const bigSpot = big.parentElement;
  smallSpot.append(big);
  bigSpot.append(chosen);

  document.getElementById("story" + current).hidden = true;
  document.getElementById("story" + number).hidden = false;
  current = number;
}

function surprise() {
  const jump = 1 + Math.floor(Math.random() * 12);
  pick((current - 1 + jump) % 13 + 1);
}

/* Scale to the actual available desktop viewport without changing the mobile
   composition. The longest story determines the height, so clicks do not
   zoom the poster. Very short screens may scroll to keep text legible. */
function fitDesktopPoster() {
  const root = document.documentElement;
  if (!window.matchMedia("(min-width: 761px)").matches) {
    root.style.removeProperty("--poster-unit");
    return;
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const minWidth = Math.min(width, 800);
  const poster = document.querySelector("main");
  root.style.setProperty("--poster-unit", width / 100 + "px");
  const naturalHeight = poster.getBoundingClientRect().height;
  if (naturalHeight > 0) {
    const fittedWidth = Math.max(minWidth, Math.min(width, width * (height - 8) / naturalHeight));
    root.style.setProperty("--poster-unit", fittedWidth / 100 + "px");
    // Correct for small rounding differences in font measurement.
    if (poster.getBoundingClientRect().height > height - 2 && fittedWidth > minWidth) {
      const adjustedWidth = Math.max(minWidth, fittedWidth * (height - 8) / poster.getBoundingClientRect().height);
      root.style.setProperty("--poster-unit", adjustedWidth / 100 + "px");
    }
  }
}
fitDesktopPoster();
window.addEventListener("resize", fitDesktopPoster);
window.addEventListener("load", fitDesktopPoster);
if (document.fonts) document.fonts.ready.then(fitDesktopPoster);
