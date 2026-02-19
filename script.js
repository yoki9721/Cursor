// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
    { x: 10, y: 10 }
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let gameRunning = false;
let gamePaused = false;
let gameLoop = null;

// Load high score from localStorage
let highScore = localStorage.getItem('snakeHighScore') || 0;
document.getElementById('highScore').textContent = highScore;

// Initialize game
function init() {
    generateFood();
    updateDisplay();
    
    // Event listeners
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.addEventListener('keydown', handleKeyPress);
}

// Generate food at random position
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Make sure food doesn't spawn on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    // Draw snake
    ctx.fillStyle = '#4CAF50';
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Head
            ctx.fillStyle = '#2E7D32';
        } else {
            ctx.fillStyle = '#4CAF50';
        }
        ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
    });
    
    // Draw food
    ctx.fillStyle = '#F44336';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        2 * Math.PI
    );
    ctx.fill();
}

// Update game state
function update() {
    if (!gameRunning || gamePaused) return;
    
    // Move snake head
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Check self collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        updateDisplay();
        generateFood();
        
        // Update high score
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            document.getElementById('highScore').textContent = highScore;
        }
    } else {
        snake.pop();
    }
}

// Game loop
function gameStep() {
    update();
    draw();
}

// Start game
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gamePaused = false;
    score = 0;
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');
    
    generateFood();
    updateDisplay();
    
    gameLoop = setInterval(gameStep, 150);
}

// Restart game
function restartGame() {
    clearInterval(gameLoop);
    startGame();
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Handle keyboard input
function handleKeyPress(e) {
    if (!gameRunning && e.key !== 'Enter' && e.code !== 'Space') {
        // Allow starting game with Enter or Space
        if (e.key === 'Enter') {
            startGame();
        }
        return;
    }
    
    // Pause/Resume with Space
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameRunning) {
            gamePaused = !gamePaused;
            if (!gamePaused) {
                gameLoop = setInterval(gameStep, 150);
            } else {
                clearInterval(gameLoop);
            }
        }
        return;
    }
    
    // Prevent reverse direction
    const key = e.key;
    if ((key === 'ArrowUp' || key === 'w' || key === 'W') && dy !== 1) {
        dx = 0;
        dy = -1;
    } else if ((key === 'ArrowDown' || key === 's' || key === 'S') && dy !== -1) {
        dx = 0;
        dy = 1;
    } else if ((key === 'ArrowLeft' || key === 'a' || key === 'A') && dx !== 1) {
        dx = -1;
        dy = 0;
    } else if ((key === 'ArrowRight' || key === 'd' || key === 'D') && dx !== -1) {
        dx = 1;
        dy = 0;
    }
    
    // Prevent default arrow key behavior
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        e.preventDefault();
    }
}

// Update score display
function updateDisplay() {
    document.getElementById('score').textContent = score;
}

// Initialize when page loads
init();
draw();
