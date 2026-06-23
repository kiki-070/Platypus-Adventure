const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const levelCompleteScreen = document.getElementById('levelCompleteScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const levelElement = document.getElementById('level');
const finalScoreElement = document.getElementById('finalScore');
const levelScoreElement = document.getElementById('levelScore');

canvas.width = 500;
canvas.height = 600;

let gameRunning = false;
let score = 0;
let lives = 3;
let level = 1;
let lastTime = 0;
let animationId = null;
let levelCoins = 0;

let player = {
    x: 50,
    y: canvas.height / 2,
    width: 50,
    height: 40,
    speed: 6,
    isInvincible: false,
    invincibleTimer: 0
};

let obstacles = [];
let coins = [];
let particles = [];
let logs = [];
let randomItems = [];

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    s: false,
    a: false,
    d: false,
    t: false,
    y: false
};

function spawnTestItem(type) {
    const items = {
        heart: { type: 'heart', good: true, effect: 'life', value: 1 },
        skull: { type: 'skull', good: false, effect: 'damage', value: 1 }
    };
    
    randomItems.push({
        x: player.x + player.width + 20,
        y: player.y,
        size: 28,
        speed: 0,
        ...items[type]
    });
}

function drawBackground() {
    const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.3);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(1, '#1E90FF');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.3);

    const waterGradient = ctx.createLinearGradient(0, canvas.height * 0.3, 0, canvas.height * 0.9);
    waterGradient.addColorStop(0, '#1E90FF');
    waterGradient.addColorStop(0.5, '#006994');
    waterGradient.addColorStop(1, '#004080');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.6);

    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, canvas.height * 0.9, canvas.width, canvas.height * 0.1);

    ctx.fillStyle = '#228B22';
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.05);

    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#90EE90';
        ctx.beginPath();
        ctx.arc(30 + i * 100, canvas.height * 0.08, 20 + Math.random() * 10, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(50 + i * 100, canvas.height * 0.92, 25 + Math.random() * 15, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawPlayer() {
    ctx.save();

    if (player.isInvincible && Math.floor(player.invincibleTimer / 50) % 2 === 0) {
        ctx.globalAlpha = 0.5;
    }

    ctx.fillStyle = '#B8C5D6';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width / 2, player.y + player.height / 2 + 5, player.width / 2, player.height / 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFEFD5';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width / 2, player.y + player.height - 8, player.width * 0.35, player.height * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFACD';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width * 0.35, player.y + player.height * 0.65);
    ctx.bezierCurveTo(
        player.x + player.width * 0.5, player.y + player.height * 0.55,
        player.x + player.width * 0.5, player.y + player.height * 0.55,
        player.x + player.width * 0.65, player.y + player.height * 0.65
    );
    ctx.bezierCurveTo(
        player.x + player.width * 0.55, player.y + player.height * 0.7,
        player.x + player.width * 0.45, player.y + player.height * 0.7,
        player.x + player.width * 0.35, player.y + player.height * 0.65
    );
    ctx.fill();

    ctx.fillStyle = '#A8C0D4';
    ctx.beginPath();
    ctx.ellipse(player.x + 8, player.y + 8, 8, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(player.x + 8, player.y + 10, 4, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#A8C0D4';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 8, player.y + 8, 8, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 8, player.y + 10, 4, 3, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFACD';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 - 3, player.y);
    ctx.lineTo(player.x + player.width / 2, player.y - 10);
    ctx.lineTo(player.x + player.width / 2 + 3, player.y);
    ctx.lineTo(player.x + player.width / 2, player.y - 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#A8C0D4';
    ctx.beginPath();
    ctx.arc(player.x + player.width - 5, player.y + 25, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFEFD5';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width / 2 + 16, player.y + player.height / 2 - 5, 12, 10, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2 + 6, player.y + player.height / 2 - 2);
    ctx.lineTo(player.x + player.width / 2 + 26, player.y + player.height / 2 - 8);
    ctx.lineTo(player.x + player.width / 2 + 26, player.y + player.height / 2);
    ctx.lineTo(player.x + player.width / 2 + 8, player.y + player.height / 2 + 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFACD';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2 + 20, player.y + player.height / 2 - 8, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2 + 26, player.y + player.height / 2 - 5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(player.x + 14, player.y + 18, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(player.x + 36, player.y + 18, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.ellipse(player.x + 14, player.y + 20, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(player.x + 36, player.y + 20, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(player.x + 12, player.y + 16, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 34, player.y + 16, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 19, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 37, player.y + 19, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 21, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 37, player.y + 21, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#C0C0C0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(player.x + 2, player.y + 18);
    ctx.lineTo(player.x - 3, player.y + 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(player.x + 6, player.y + 16);
    ctx.lineTo(player.x + 4, player.y + 12);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(player.x + player.width - 2, player.y + 18);
    ctx.lineTo(player.x + player.width + 3, player.y + 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(player.x + player.width - 6, player.y + 16);
    ctx.lineTo(player.x + player.width - 4, player.y + 12);
    ctx.stroke();

    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(player.x + 6, player.y + 28, 6, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 6, player.y + 28, 6, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8C5D6';
    ctx.beginPath();
    ctx.roundRect(player.x + 4, player.y + player.height - 6, 8, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(player.x + 8, player.y + player.height - 2, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8C5D6';
    ctx.beginPath();
    ctx.roundRect(player.x + player.width - 12, player.y + player.height - 6, 8, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#FFB6C1';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 8, player.y + player.height - 2, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8C5D6';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 10, player.y + player.height / 2 + 8, 15, 8, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#D4DEE8';
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 5, player.y + player.height / 2 + 10, 10, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#C8D4E2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(player.x + player.width - 10, player.y + player.height / 2 + 8, 16, 9, 0.1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

function drawObstacle(obstacle) {
    ctx.save();

    if (obstacle.type === 'rock') {
        ctx.fillStyle = '#696969';
        ctx.beginPath();
        ctx.moveTo(obstacle.x + obstacle.width / 2, obstacle.y);
        ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height * 0.7);
        ctx.lineTo(obstacle.x + obstacle.width * 0.8, obstacle.y + obstacle.height);
        ctx.lineTo(obstacle.x + obstacle.width * 0.2, obstacle.y + obstacle.height);
        ctx.lineTo(obstacle.x, obstacle.y + obstacle.height * 0.7);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#808080';
        ctx.beginPath();
        ctx.arc(obstacle.x + obstacle.width * 0.4, obstacle.y + obstacle.height * 0.4, 5, 0, Math.PI * 2);
        ctx.fill();
    } else if (obstacle.type === 'fish') {
        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFA07A';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width * 0.3, obstacle.y + obstacle.height / 2, obstacle.width * 0.15, obstacle.height * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(obstacle.x + obstacle.width * 0.7, obstacle.y + obstacle.height * 0.35, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF6347';
        ctx.beginPath();
        ctx.moveTo(obstacle.x, obstacle.y + obstacle.height / 2);
        ctx.lineTo(obstacle.x - 10, obstacle.y + obstacle.height / 2 - 8);
        ctx.lineTo(obstacle.x - 5, obstacle.y + obstacle.height / 2);
        ctx.lineTo(obstacle.x - 10, obstacle.y + obstacle.height / 2 + 8);
        ctx.closePath();
        ctx.fill();
    } else if (obstacle.type === 'log') {
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, obstacle.width / 2, obstacle.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#A0522D';
        ctx.fillRect(obstacle.x + 5, obstacle.y + obstacle.height / 2 - 2, obstacle.width - 10, 4);

        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(obstacle.x + obstacle.width - 5, obstacle.y + obstacle.height / 2, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

function drawCoin(coin) {
    ctx.save();

    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(coin.x + coin.size / 2, coin.y + coin.size / 2, coin.size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.arc(coin.x + coin.size / 2, coin.y + coin.size / 2, coin.size / 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', coin.x + coin.size / 2, coin.y + coin.size / 2);

    ctx.shadowBlur = 0;
    ctx.restore();
}

function drawParticle(particle) {
    ctx.save();
    ctx.globalAlpha = particle.alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawRandomItem(item) {
    ctx.save();
    ctx.shadowColor = item.good ? '#00FF00' : '#FF0000';
    ctx.shadowBlur = 15;

    if (item.type === 'heart') {
        ctx.fillStyle = '#FF6B6B';
        ctx.beginPath();
        ctx.moveTo(item.x + item.size / 2, item.y + 5);
        ctx.bezierCurveTo(item.x + item.size, item.y - 5, item.x + item.size + 10, item.y + item.size / 2, item.x + item.size / 2, item.y + item.size);
        ctx.bezierCurveTo(item.x - 10, item.y + item.size / 2, item.x, item.y - 5, item.x + item.size / 2, item.y + 5);
        ctx.fill();
    } else if (item.type === 'star') {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const x = item.x + item.size / 2 + Math.cos(angle) * item.size / 2;
            const y = item.y + item.size / 2 + Math.sin(angle) * item.size / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
    } else if (item.type === 'skull') {
        ctx.fillStyle = '#C0C0C0';
        ctx.beginPath();
        ctx.arc(item.x + item.size / 2, item.y + item.size / 2, item.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(item.x + item.size * 0.35, item.y + item.size * 0.4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(item.x + item.size * 0.65, item.y + item.size * 0.4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(item.x + item.size * 0.4, item.y + item.size * 0.6, item.size * 0.2, item.size * 0.15);
    } else if (item.type === 'lightning') {
        ctx.fillStyle = '#FFEB3B';
        ctx.beginPath();
        ctx.moveTo(item.x + item.size / 2, item.y);
        ctx.lineTo(item.x + item.size * 0.3, item.y + item.size * 0.5);
        ctx.lineTo(item.x + item.size * 0.7, item.y + item.size * 0.5);
        ctx.lineTo(item.x + item.size * 0.3, item.y + item.size);
        ctx.lineTo(item.x + item.size / 2, item.y + item.size * 0.6);
        ctx.lineTo(item.x + item.size * 0.8, item.y + item.size * 0.6);
        ctx.closePath();
        ctx.fill();
    } else if (item.type === 'shield') {
        ctx.fillStyle = '#4FC3F7';
        ctx.beginPath();
        ctx.moveTo(item.x + item.size / 2, item.y);
        ctx.lineTo(item.x + item.size, item.y + item.size * 0.3);
        ctx.lineTo(item.x + item.size, item.y + item.size * 0.7);
        ctx.lineTo(item.x + item.size / 2, item.y + item.size);
        ctx.lineTo(item.x, item.y + item.size * 0.7);
        ctx.lineTo(item.x, item.y + item.size * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#29B6F6';
        ctx.beginPath();
        ctx.moveTo(item.x + item.size / 2, item.y + item.size * 0.2);
        ctx.lineTo(item.x + item.size * 0.7, item.y + item.size * 0.5);
        ctx.lineTo(item.x + item.size / 2, item.y + item.size * 0.7);
        ctx.lineTo(item.x + item.size * 0.3, item.y + item.size * 0.5);
        ctx.closePath();
        ctx.fill();
    }

    ctx.shadowBlur = 0;
    ctx.restore();
}

function createRandomItem() {
    const items = [
        { type: 'heart', good: true, effect: 'life', value: 1 },
        { type: 'star', good: true, effect: 'score', value: 3 },
        { type: 'lightning', good: true, effect: 'speed', value: 2 },
        { type: 'shield', good: true, effect: 'invincible', value: 3000 },
        { type: 'skull', good: false, effect: 'damage', value: 1 }
    ];

    const weights = [25, 30, 15, 10, 20];
    let totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let selectedItem = items[0];

    for (let i = 0; i < items.length; i++) {
        random -= weights[i];
        if (random <= 0) {
            selectedItem = items[i];
            break;
        }
    }

    return {
        x: canvas.width + 50,
        y: canvas.height * 0.35 + Math.random() * (canvas.height * 0.5),
        size: 28,
        speed: 1.5 + level * 0.2,
        ...selectedItem
    };
}

function updateRandomItems() {
    randomItems.forEach(item => {
        item.x -= item.speed;
    });
    randomItems = randomItems.filter(item => item.x > -item.size);
}

function applyItemEffect(item) {
    createParticles(item.x + item.size / 2, item.y + item.size / 2, item.good ? '#00FF00' : '#FF0000');
    
    if (item.effect === 'life') {
        lives = Math.min(5, lives + item.value);
        updateLives();
    } else if (item.effect === 'score') {
        score += item.value;
        levelCoins += item.value;
        updateScore();
    } else if (item.effect === 'speed') {
        player.speed = Math.min(10, player.speed + item.value);
        setTimeout(() => {
            player.speed = 6;
        }, 5000);
    } else if (item.effect === 'invincible') {
        player.isInvincible = true;
        player.invincibleTimer = item.value;
    } else if (item.effect === 'damage') {
        if (!player.isInvincible) {
            lives--;
            updateLives();
            player.isInvincible = true;
            player.invincibleTimer = 2000;
            if (lives <= 0) {
                gameOver();
            }
        }
    }
}

function createObstacle() {
    const types = ['rock', 'fish', 'log'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let obstacle = {
        type: type,
        x: canvas.width + 50,
        y: canvas.height * 0.35 + Math.random() * (canvas.height * 0.5),
        width: type === 'rock' ? 40 + Math.random() * 20 : type === 'fish' ? 30 + Math.random() * 20 : 80 + Math.random() * 40,
        height: type === 'rock' ? 40 + Math.random() * 20 : type === 'fish' ? 20 + Math.random() * 10 : 20 + Math.random() * 10,
        speed: (2 + level * 0.4) * (type === 'fish' ? 1.5 : 1),
        direction: Math.random() > 0.5 ? 1 : -1
    };

    return obstacle;
}

function createCoin() {
    return {
        x: canvas.width + 50,
        y: canvas.height * 0.35 + Math.random() * (canvas.height * 0.5),
        size: 25,
        speed: 2 + level * 0.3,
        collected: false,
        animationOffset: Math.random() * Math.PI * 2
    };
}

function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            size: Math.random() * 4 + 2,
            alpha: 1,
            color: color
        });
    }
}

function updatePlayer() {
    if (keys.ArrowUp || keys.w) {
        player.y = Math.max(canvas.height * 0.05, player.y - player.speed);
    }
    if (keys.ArrowDown || keys.s) {
        player.y = Math.min(canvas.height * 0.85 - player.height, player.y + player.speed);
    }
    if (keys.ArrowLeft || keys.a) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys.ArrowRight || keys.d) {
        player.x = Math.min(canvas.width - player.width, player.x + player.speed);
    }

    if (keys.t) {
        spawnTestItem('heart');
        keys.t = false;
    }
    if (keys.y) {
        spawnTestItem('skull');
        keys.y = false;
    }

    if (player.isInvincible) {
        player.invincibleTimer -= 16;
        if (player.invincibleTimer <= 0) {
            player.isInvincible = false;
        }
    }

    if (player.x + player.width >= canvas.width) {
        levelComplete();
    }
}

function updateObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.x -= obstacle.speed;
    });
    obstacles = obstacles.filter(obstacle => obstacle.x > -obstacle.width);
}

function updateCoins() {
    coins.forEach(coin => {
        coin.x -= coin.speed;
    });
    coins = coins.filter(coin => coin.x > -coin.size);
}

function updateParticles() {
    particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.2;
        particle.alpha -= 0.02;
        particle.size *= 0.98;
    });
    particles = particles.filter(particle => particle.alpha > 0);
}

function checkCollisions() {
    if (!player.isInvincible) {
        obstacles.forEach((obstacle, index) => {
            if (
                player.x < obstacle.x + obstacle.width &&
                player.x + player.width > obstacle.x &&
                player.y < obstacle.y + obstacle.height &&
                player.y + player.height > obstacle.y
            ) {
                createParticles(player.x + player.width / 2, player.y + player.height / 2, '#FF6347');
                lives--;
                updateLives();
                player.isInvincible = true;
                player.invincibleTimer = 2000;
                player.x = 50;
                player.y = canvas.height / 2;

                if (lives <= 0) {
                    gameOver();
                }
            }
        });
    }

    coins.forEach((coin, index) => {
        if (
            player.x < coin.x + coin.size &&
            player.x + player.width > coin.x &&
            player.y < coin.y + coin.size &&
            player.y + player.height > coin.y
        ) {
            createParticles(coin.x + coin.size / 2, coin.y + coin.size / 2, '#FFD700');
            score++;
            levelCoins++;
            updateScore();
            coins.splice(index, 1);
        }
    });

    randomItems.forEach((item, index) => {
        if (
            player.x < item.x + item.size &&
            player.x + player.width > item.x &&
            player.y < item.y + item.size &&
            player.y + player.height > item.y
        ) {
            applyItemEffect(item);
            randomItems.splice(index, 1);
        }
    });
}

function spawnItems() {
    if (Math.random() < 0.01 + level * 0.003) {
        obstacles.push(createObstacle());
    }
    if (Math.random() < 0.03) {
        coins.push(createCoin());
    }
    if (Math.random() < 0.012) {
        randomItems.push(createRandomItem());
    }
}

function updateScore() {
    scoreElement.textContent = score;
}

function updateLives() {
    livesElement.textContent = lives;
}

function updateLevel() {
    levelElement.textContent = level;
}

function gameLoop(timestamp) {
    if (!gameRunning) return;

    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    updatePlayer();
    updateObstacles();
    updateCoins();
    updateRandomItems();
    updateParticles();

    spawnItems();
    checkCollisions();

    drawPlayer();
    obstacles.forEach(drawObstacle);
    coins.forEach(drawCoin);
    randomItems.forEach(drawRandomItem);
    particles.forEach(drawParticle);

    animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    level = 1;
    levelCoins = 0;
    player = {
        x: 50,
        y: canvas.height / 2,
        width: 50,
        height: 40,
        speed: 6,
        isInvincible: false,
        invincibleTimer: 0
    };
    obstacles = [];
    coins = [];
    particles = [];
    randomItems = [];

    updateScore();
    updateLives();
    updateLevel();

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    levelCompleteScreen.classList.add('hidden');

    animationId = requestAnimationFrame(gameLoop);
}

function nextLevel() {
    level++;
    levelCoins = 0;
    player.x = 50;
    player.y = canvas.height / 2;
    obstacles = [];
    coins = [];
    particles = [];
    randomItems = [];

    updateLevel();

    levelCompleteScreen.classList.add('hidden');
    gameRunning = true;
    animationId = requestAnimationFrame(gameLoop);
}

function levelComplete() {
    gameRunning = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    levelScoreElement.textContent = levelCoins;
    levelCompleteScreen.classList.remove('hidden');
}

function gameOver() {
    gameRunning = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase() === ' ' ? 'Space' : e.key;
    if (keys.hasOwnProperty(key)) {
        keys[key] = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase() === ' ' ? 'Space' : e.key;
    if (keys.hasOwnProperty(key)) {
        keys[key] = false;
    }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
nextLevelBtn.addEventListener('click', nextLevel);

ctx.fillStyle = '#FFD700';
ctx.font = 'bold 24px Arial';
ctx.textAlign = 'center';
ctx.fillText('点击开始游戏', canvas.width / 2, canvas.height / 2);