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
