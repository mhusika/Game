const urlParams = new URLSearchParams(window.location.search);
const playerName = urlParams.get("name") || "Player";
const playerColor = urlParams.get("color") || "#E74C3C";


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const eatSound = document.getElementById("eatSound");
const loseSound = document.getElementById("loseSound");
const bgSound = document.getElementById("bgSound");
bgSound.volume = 0.3;


// Privremeno utišaj zvuk
bgSound.muted = true;


bgSound.play()
  .then(function() {
    bgSound.muted = false;
  })
  .catch(function() {
    console.log("Autoplay is not allowed");
  });


const WORLD_WIDTH = 2200;
const WORLD_HEIGHT = 2200;
const SAFE_DISTANCE = 220;

const START_RADIUS = 30;
const GROWTH_RATE = 2;
const player = {
  x: WORLD_WIDTH / 2,
  y: WORLD_HEIGHT / 2,
  radius: START_RADIUS,
  speed: 5,
  color: playerColor,
  alive: true,
  name: playerName
};
let lastPlayerX = player.x;
let lastPlayerY = player.y;


const keys = {};

function keyDownHandler(event) {

  const key = event.key.toLowerCase();
  keys[key] = true;
}

function keyUpHandler(event) {
  const key = event.key.toLowerCase();
  keys[key] = false;
}

window.addEventListener("keydown", keyDownHandler);
window.addEventListener("keyup", keyUpHandler);


const TOTAL_CIRCLES = 90;
const circles = [];
const COLORS = ["#1ABC9C", "#F39C12", "#9B59B6", "#E67E22", "#E74C3C", "#F1C40F", "#E67EAA"];
let difficulty = 1;

let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
const startTime = Date.now();
let finalTime = 0;

function spawnAwayFromPlayer(radius) {
  let x, y;
  do {
    x = Math.random() * WORLD_WIDTH;
    y = Math.random() * WORLD_HEIGHT;
  } while (Math.hypot(x - player.x, y - player.y) < SAFE_DISTANCE + radius);
  return { x, y };
}

function createCircle() {
  const typeRoll = Math.random();
  let type, radius, speed;


  if (typeRoll < 0.3) {
    type = "slow-big";
    radius = player.radius + 25 + Math.random() * (40 + difficulty * 15);
    speed = 1 + difficulty * 0.5;
  } else if (typeRoll < 0.65) {
    type = "medium"; // srednji krug
    radius = player.radius * (0.7 + Math.random() * 0.4);
    speed = 1.5 + difficulty * 0.5;
  } else {
    type = "fast-small"; // mali i brz krug
    radius = 10 + Math.random() * 15;
    speed = 3 + difficulty * 1.5;
  }


  const pos = spawnAwayFromPlayer(radius);

  return {
    x: pos.x,
    y: pos.y,
    radius: radius,
    dx: (Math.random() - 0.5) * speed * 2,
    dy: (Math.random() - 0.5) * speed * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    type: type
  };
}


for (let i = 0; i < TOTAL_CIRCLES; i++) {
  const newCircle = createCircle();
  circles.push(newCircle);
}



const bubbles = [];
for (let i = 0; i < 120; i++) {
  bubbles.push({
    x: Math.random() * WORLD_WIDTH,
    y: Math.random() * WORLD_HEIGHT,
    r: 4 + Math.random() * 10,
    a: 0.05 + Math.random() * 0.08
  });
}

let showEatEffect = false;
let eatEffectRadius = 0;

let animationId;
let losingCircle = null;
let isPlayerBeingEaten = false;

function loop() {
  update();
  draw();
  animationId = requestAnimationFrame(loop);
}

function update() {
  movePlayer();
  moveCircles();
  checkCollisions();
  difficulty += 0.001;
}

function movePlayer() {
  if (!player.alive) return;
  if (keys["w"] || keys["arrowup"]) player.y -= player.speed;
  if (keys["s"] || keys["arrowdown"]) player.y += player.speed;
  if (keys["a"] || keys["arrowleft"]) player.x -= player.speed;
  if (keys["d"] || keys["arrowright"]) player.x += player.speed;

  player.x = Math.max(player.radius, Math.min(WORLD_WIDTH - player.radius, player.x));  //ograničavanje unutar granica igre
  player.y = Math.max(player.radius, Math.min(WORLD_HEIGHT - player.radius, player.y));
  lastPlayerX = player.x;
  lastPlayerY = player.y;
}

function moveCircles() {
  circles.forEach(c => {
    c.x += c.dx;
    c.y += c.dy;
    if (c.x < c.radius || c.x > WORLD_WIDTH - c.radius) c.dx *= -1;
    if (c.y < c.radius || c.y > WORLD_HEIGHT - c.radius) c.dy *= -1;
  });
}

function checkCollisions() {
  if (!player.alive) return;
  circles.forEach(c => {
    const dx = player.x - c.x;
    const dy = player.y - c.y;
    const dist = Math.hypot(dx, dy);
    if (dist < player.radius + c.radius) {
      if (c.radius < player.radius) {
        showEatEffect = true;
        eatEffectRadius = player.radius;
        eatSound.currentTime = 0;
        eatSound.play();
        player.radius += GROWTH_RATE;
        score += 10;
        if (score > highScore) {
          highScore = score;
          localStorage.setItem("highScore", highScore);
        }
        Object.assign(c, createCircle());
      } else {
        player.alive = false;
        finalTime = Math.floor((Date.now() - startTime)/1000);
        losingCircle = c;
        isPlayerBeingEaten = true;
        loseSound.currentTime = 0;
        loseSound.play();
      }
    }
  });
}


function draw() {
  ctx.fillStyle = "#2C3E50";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const offsetX = canvas.width / 2 - lastPlayerX;
  const offsetY = canvas.height / 2 - lastPlayerY;

  bubbles.forEach(b => {
    ctx.beginPath();
    ctx.arc(offsetX + b.x, offsetY + b.y, b.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(255,255,255,${b.a})`;
    ctx.fill();
  });

  // okvir svijeta
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 3;
  ctx.strokeRect(offsetX, offsetY, WORLD_WIDTH, WORLD_HEIGHT);

  // krugovi
  circles.forEach(c => {
    ctx.beginPath();
    ctx.arc(offsetX + c.x, offsetY + c.y, c.radius, 0, Math.PI*2);
    ctx.fillStyle = c.color;
    ctx.fill();
  });

  // player
  if (player.alive) {
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, player.radius, 0, Math.PI*2);
    ctx.fillStyle = player.color;
    ctx.fill();
  } else if (isPlayerBeingEaten) {
    ctx.fillStyle = "rgba(255,0,0,0.3)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    player.radius -= 1;
    losingCircle.radius += 1;
    if (player.radius <= 0) {
      isPlayerBeingEaten = false;
      showGameOver();
    }
  }

  if (showEatEffect) {
    ctx.beginPath();
    ctx.arc(canvas.width/2, canvas.height/2, eatEffectRadius, 0, Math.PI*2);
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 3;
    ctx.stroke();
    eatEffectRadius += 4;
    if (eatEffectRadius > player.radius + 30) showEatEffect = false;
  }

  ctx.fillStyle = "#fff";
  ctx.font = "24px Poppins";
  ctx.fillText(`Player: ${player.name}`, 20, 40);
  ctx.fillText("Score: " + score, 20, 70);
  ctx.fillText("High Score: " + highScore, 20, 100);
  const displayTime = player.alive ? Math.floor((Date.now() - startTime)/1000) : finalTime;
  ctx.fillText("Time: " + displayTime + "s", 20, 130);

  drawMiniMap();
}

function drawMiniMap() {
  const mapWidth = 200;
  const mapHeight = 200;
  const mapX = canvas.width - mapWidth - 20;
  const mapY = 20;

  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(mapX, mapY, mapWidth, mapHeight);

  const scaleX = mapWidth / WORLD_WIDTH;
  const scaleY = mapHeight / WORLD_HEIGHT;

  circles.forEach(c => {
    ctx.beginPath();
    ctx.arc(mapX + c.x*scaleX, mapY + c.y*scaleY, 2, 0, Math.PI*2);
    ctx.fillStyle = c.color;
    ctx.fill();
  });

  ctx.beginPath();
  ctx.arc(mapX + player.x*scaleX, mapY + player.y*scaleY, 4, 0, Math.PI*2);
  ctx.fillStyle = player.color;
  ctx.fill();
}

function showGameOver() {
  cancelAnimationFrame(animationId);
  document.getElementById("gameOverCard").style.display = "flex";
  document.getElementById("finalScore").innerText = `Score: ${score} | Time: ${finalTime}s`;
}
const restartBtn = document.getElementById("restartBtn");
restartBtn.onclick = function() {
  location.reload();
};

const backToStartBtn = document.getElementById("backToStartBtn");
backToStartBtn.onclick = function() {
  window.location.href = "../start/start.html";
};


const upBtn = document.getElementById("upBtn");
const downBtn = document.getElementById("downBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

// kada je pritisnuto, postavimo keys true
function addTouchControls(btn, key) {
  btn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    keys[key] = true;
  });
  btn.addEventListener("touchend", (e) => {
    e.preventDefault();
    keys[key] = false;
  });
}

// poveži tipke
addTouchControls(upBtn, "arrowup");
addTouchControls(downBtn, "arrowdown");
addTouchControls(leftBtn, "arrowleft");
addTouchControls(rightBtn, "arrowright");

loop();











