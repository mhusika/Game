const bgCanvas = document.getElementById("bgCanvas");
const ctx = bgCanvas.getContext("2d");

bgCanvas.width = window.innerWidth;
bgCanvas.height = window.innerHeight;

const colors = [
  "#E67EAA",
  "#9B59B6",
  "#3498DB",
  "#1ABC9C",
  "#F1C40F",
  "#E74C3C",
  "#F39C12",
  "#8E44AD",
];

const circles = [];

for (let i = 0; i < 30; i++) {
  let circle = {
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: 20 + Math.random() * 40,
    color: colors[Math.floor(Math.random() * colors.length)],
    dx: (Math.random() - 0.5) * 0.7,
    dy: (Math.random() - 0.5) * 0.7,
  };

  circles.push(circle);
}

function animateBG() {
  ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  for (let i = 0; i < circles.length; i++) {
    circles[i].x += circles[i].dx;
    circles[i].y += circles[i].dy; //pomjeram krugove

    if (
      circles[i].x + circles[i].r > bgCanvas.width ||
      circles[i].x - circles[i].r < 0
    ) {
      circles[i].dx = -circles[i].dx; //odbijanje od ivica canvasa
    }

    if (
      circles[i].y + circles[i].r > bgCanvas.height ||
      circles[i].y - circles[i].r < 0
    ) {
      circles[i].dy = -circles[i].dy;
    }

    // crtanje kruga
    ctx.beginPath();
    ctx.arc(circles[i].x, circles[i].y, circles[i].r, 0, Math.PI * 2);
    ctx.fillStyle = circles[i].color;
    ctx.fill();
  }

  requestAnimationFrame(animateBG);
}

animateBG();

const playBtn = document.getElementById("playBtn");
const instrBtn = document.getElementById("instr");
const aboutBtn = document.getElementById("about");

const instrPopup = document.getElementById("instrPopup");
const aboutPopup = document.getElementById("aboutPopup");
const errorPopup = document.getElementById("error");

const closeInstr = document.getElementById("closeInstr");
const closeAbout = document.getElementById("closeAbout");
const closeError = document.getElementById("close");

const playerNameInput = document.getElementById("playerName");
const playerColorInput = document.getElementById("playerColor");

playBtn.addEventListener("click", function () {
  let name = playerNameInput.value.trim();
  let color = playerColorInput.value;

  if (name === "") {
    errorPopup.style.display = "block";
    return;
  }

  window.location.href =
    "../igra/game.html?name=" +
    encodeURIComponent(name) +
    "&color=" +
    encodeURIComponent(color);
});

instrBtn.addEventListener("click", function () {
  instrPopup.style.display = "block";
});

aboutBtn.addEventListener("click", function () {
  aboutPopup.style.display = "block";
});

closeInstr.addEventListener("click", function () {
  instrPopup.style.display = "none";
});

closeAbout.addEventListener("click", function () {
  aboutPopup.style.display = "none";
});

closeError.addEventListener("click", function () {
  errorPopup.style.display = "none";
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    instrPopup.style.display = "none";
    aboutPopup.style.display = "none";
    errorPopup.style.display = "none";
  }
});
