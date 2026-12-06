const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// =====================================
// CORE
// =====================================

let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;

let score = 0;
let combo = 0;
let multiplier = 1;
let level = 1;

let highScore =
    localStorage.getItem("highscore") || 0;

let gameOver = false;

let particles = [];
let enemies = [];
let trails = [];
let warnings = [];

let spawnTimer = 0;
let intensity = 1;

let screenShake = 0;
let freezeFrames = 0;

let pulse = 0;

let gameSpeed = 1;

// =====================================
// PLAYER
// =====================================

const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 14,
    glow: 0
};

// =====================================
// INPUT
// =====================================

document.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// =====================================
// PARTICLES
// =====================================

function createParticles(x, y, count, color) {

    for(let i = 0; i < count; i++) {

        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12,
            size: Math.random() * 4 + 2,
            alpha: 1,
            color
        });
    }
}

// =====================================
// ENEMY
// =====================================

function spawnEnemy() {

    const side = Math.floor(Math.random() * 4);

    let x, y;

    if(side === 0) {
        x = Math.random() * canvas.width;
        y = -50;
    }

    if(side === 1) {
        x = canvas.width + 50;
        y = Math.random() * canvas.height;
    }

    if(side === 2) {
        x = Math.random() * canvas.width;
        y = canvas.height + 50;
    }

    if(side === 3) {
        x = -50;
        y = Math.random() * canvas.height;
    }

    const angle =
        Math.atan2(player.y - y, player.x - x);

    const speed =
        2 + intensity * 0.35;

    enemies.push({
        x,
        y,
        radius: 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        pulse: Math.random() * 100
    });

    warnings.push({
        x,
        y,
        alpha: 1
    });
}

// =====================================
// COLLISION
// =====================================

function distance(x1, y1, x2, y2) {

    return Math.hypot(x2 - x1, y2 - y1);
}

// =====================================
// GAME OVER
// =====================================

function endGame() {

    gameOver = true;

    if(score > highScore) {

        highScore = score;

        localStorage.setItem(
            "highscore",
            highScore
        );
    }
}

// =====================================
// UPDATE
// =====================================

function update() {

    if(gameOver) return;

    if(freezeFrames > 0) {
        freezeFrames--;
        return;
    }

    player.x += (mouseX - player.x) * 0.18;
    player.y += (mouseY - player.y) * 0.18;

    pulse += 0.05;

    spawnTimer++;

    intensity += 0.0004;

    if(spawnTimer > 60 / intensity) {

        spawnEnemy();

        spawnTimer = 0;
    }

    // ENEMIES

    enemies.forEach((enemy, index) => {

        enemy.x += enemy.vx;
        enemy.y += enemy.vy;

        enemy.pulse += 0.08;

        const dist =
            distance(
                player.x,
                player.y,
                enemy.x,
                enemy.y
            );

        // NEAR MISS

        if(
            dist <
            player.radius +
            enemy.radius +
            40
        ) {

            combo += 0.02;

            score += 0.2 * multiplier;

            pulse += 0.08;
        }

        // COLLISION

        if(
            dist <
            player.radius +
            enemy.radius
        ) {

            screenShake = 25;

            freezeFrames = 10;

            createParticles(
                player.x,
                player.y,
                80,
                "#ff004c"
            );

            endGame();
        }

        // REMOVE

        if(
            enemy.x < -100 ||
            enemy.x > canvas.width + 100 ||
            enemy.y < -100 ||
            enemy.y > canvas.height + 100
        ) {

            enemies.splice(index, 1);

            score += 10 * multiplier;

            combo++;

            multiplier =
                1 + combo * 0.03;

            createParticles(
                enemy.x,
                enemy.y,
                15,
                "#00f0ff"
            );
        }
    });

    // PARTICLES

    particles.forEach((p, i) => {

        p.x += p.vx;
        p.y += p.vy;

        p.alpha -= 0.02;

        p.size *= 0.98;

        if(p.alpha <= 0) {
            particles.splice(i, 1);
        }
    });

    // SHAKE

    if(screenShake > 0) {
        screenShake *= 0.9;
    }
}

// =====================================
// DRAW
// =====================================

function drawBackground() {

    const gradient =
        ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height / 2,
            0,
            canvas.width / 2,
            canvas.height / 2,
            canvas.width
        );

    gradient.addColorStop(0, "#0f0f1f");
    gradient.addColorStop(1, "#000");

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
}

function drawPlayer() {

    ctx.save();

    ctx.shadowBlur = 30;
    ctx.shadowColor = "#00f0ff";

    ctx.beginPath();

    ctx.arc(
        player.x,
        player.y,
        player.radius +
        Math.sin(pulse * 4) * 2,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#00f0ff";

    ctx.fill();

    ctx.restore();
}

function drawEnemies() {

    enemies.forEach(enemy => {

        ctx.save();

        ctx.shadowBlur = 25;
        ctx.shadowColor = "#ff004c";

        ctx.beginPath();

        ctx.arc(
            enemy.x,
            enemy.y,
            enemy.radius +
            Math.sin(enemy.pulse) * 2,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ff004c";

        ctx.fill();

        ctx.restore();
    });
}

function drawParticles() {

    particles.forEach(p => {

        ctx.save();

        ctx.globalAlpha = p.alpha;

        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    });
}

function drawUI() {

    ctx.fillStyle = "white";

    ctx.font = "bold 32px Arial";

    ctx.fillText(
        "SCORE: " + Math.floor(score),
        40,
        60
    );

    ctx.fillText(
        "HIGH: " + Math.floor(highScore),
        40,
        100
    );

    ctx.fillText(
        "COMBO x" +
        multiplier.toFixed(1),
        40,
        140
    );

    if(gameOver) {

        ctx.textAlign = "center";

        ctx.font = "bold 80px Arial";

        ctx.fillStyle = "#ff004c";

        ctx.fillText(
            "GAME OVER",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.font = "30px Arial";

        ctx.fillStyle = "white";

        ctx.fillText(
            "Refresh To Retry",
            canvas.width / 2,
            canvas.height / 2 + 60
        );
    }
}

// =====================================
// GAME LOOP
// =====================================

function gameLoop() {

    requestAnimationFrame(gameLoop);

    update();

    ctx.save();

    ctx.translate(
        (Math.random() - 0.5) * screenShake,
        (Math.random() - 0.5) * screenShake
    );

    drawBackground();

    drawParticles();

    drawEnemies();

    drawPlayer();

    drawUI();

    ctx.restore();
}

gameLoop();

// =====================================
// RESIZE
// =====================================

window.addEventListener(
    "resize",
    () => {

        canvas.width =
            window.innerWidth;

        canvas.height =
            window.innerHeight;
    }
);
