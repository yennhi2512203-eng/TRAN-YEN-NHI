const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreEl = document.getElementById('score');

// Cập nhật lại kích thước canvas để fix tràn màn hình HD
function resizeCanvas() {
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const INITIAL_SPEED = 4;
const SPEED_INCREMENT = 0.2;
const BLOCK_HEIGHT = 40;
const INITIAL_WIDTH = canvas.width * 0.6;

let state = 'START'; // START, PLAYING, GAMEOVER
let score = 0;
let blocks = [];
let particles = [];
let cameraY = 0;
let currentSpeed = INITIAL_SPEED;

class Block {
    constructor(x, y, width, color, direction = 1) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = BLOCK_HEIGHT;
        this.color = color;
        this.direction = direction; 
    }

    draw() {
        ctx.fillStyle = this.color;
        // Vẽ box hình vuông bo tròn các góc để tạo cảm giác sang trọng, đồ ăn đẹp hơn
        ctx.beginPath();
        ctx.roundRect(this.x, this.y - cameraY, this.width, this.height, 10);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.beginPath();
        ctx.roundRect(this.x, this.y - cameraY, this.width, this.height / 3, [10, 10, 0, 0]);
        ctx.fill();
    }

    update() {
        if (state === 'PLAYING' && this === blocks[blocks.length - 1]) {
            this.x += currentSpeed * this.direction;
            if (this.x <= 0 || this.x + this.width >= canvas.width) {
                this.direction *= -1; // Chạm mép bật lại
            }
        }
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.life = 1.0;
        this.decay = Math.random() * 0.05 + 0.02;
        this.size = Math.random() * 8 + 4;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y - cameraY, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

function createParticles(x, y, width, color) {
    for(let i=0; i<15; i++) {
        let pX = x + Math.random() * width;
        particles.push(new Particle(pX, y, color));
    }
}

function getRandomColor(step) {
    // Biến ảo đa dạng các màu để biểu tượng cho lớp đồ ăn
    const hue = (step * 25) % 360;
    return `hsl(${hue}, 80%, 60%)`;
}

function initGame() {
    blocks = [];
    particles = [];
    score = 0;
    currentSpeed = INITIAL_SPEED;
    cameraY = 0;
    scoreEl.innerText = score;
    
    // Khởi tạo khối đáy siêu cứng đầu tiên
    const baseWidth = INITIAL_WIDTH;
    const baseX = (canvas.width - baseWidth) / 2;
    const baseY = canvas.height - BLOCK_HEIGHT - 20;
    blocks.push(new Block(baseX, baseY, baseWidth, getRandomColor(0), 0));
    
    addNewBlock();
    state = 'PLAYING';
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
}

function addNewBlock() {
    const lastBlock = blocks[blocks.length - 1];
    const yPos = lastBlock.y - BLOCK_HEIGHT;
    const isLeft = Math.random() > 0.5;
    const direction = isLeft ? 1 : -1;
    const startX = isLeft ? 0 : canvas.width - lastBlock.width;
    
    const newBlock = new Block(startX, yPos, lastBlock.width, getRandomColor(blocks.length), direction);
    blocks.push(newBlock);
    
    // Đẩy camera nếu tới 40% màn hình
    if (yPos - cameraY < canvas.height * 0.4) {
        cameraY -= BLOCK_HEIGHT;
    }
}

function dropBlock() {
    if (state !== 'PLAYING') return;
    
    const currentBlock = blocks[blocks.length - 1];
    const previousBlock = blocks[blocks.length - 2];
    
    // Tính toán giao cắt giữa 2 khối
    const currentLeft = currentBlock.x;
    const currentRight = currentBlock.x + currentBlock.width;
    const prevLeft = previousBlock.x;
    const prevRight = previousBlock.x + previousBlock.width;
    
    // Hoàn toàn không trúng
    if (currentRight < prevLeft || currentLeft > prevRight) {
        gameOver();
        return;
    }
    
    // Tính khoảng Overlap
    const newLeft = Math.max(currentLeft, prevLeft);
    const newRight = Math.min(currentRight, prevRight);
    const newWidth = newRight - newLeft;
    
    // Cập nhật lại width của block bị cắt
    currentBlock.x = newLeft;
    currentBlock.width = newWidth;
    
    // Chấp niệm cho khoảng +- 5 px là Perfect Hit
    if (Math.abs(currentLeft - prevLeft) < 5) {
        currentBlock.x = prevLeft;
        currentBlock.width = previousBlock.width;
        // Perfect hit hiệu ứng sáng tóe lửa
        createParticles(currentBlock.x, currentBlock.y, currentBlock.width, '#ffffff');
    } else {
        // Rơi phần thừa
        const choppedLeft = currentLeft < prevLeft ? currentLeft : prevRight;
        const choppedWidth = currentBlock.width - newWidth;
        createParticles(choppedLeft, currentBlock.y, choppedWidth, currentBlock.color);
    }
    
    // Tăng điểm
    score++;
    scoreEl.innerText = score;
    currentSpeed += SPEED_INCREMENT;
    
    // Sinh thêm tầng đồ ăn trên cùng
    addNewBlock();
}

function gameOver() {
    state = 'GAMEOVER';
    gameOverScreen.classList.remove('hidden');
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update Draw khối
    blocks.forEach(block => {
        block.update();
        block.draw();
    });
    
    // Update particle vụn thừa
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
    }
    
    requestAnimationFrame(gameLoop);
}

// Bắt sự kiện
function handleInput(e) {
    if (e.type === 'keydown' && e.code !== 'Space') return;
    if (state === 'PLAYING') {
        dropBlock();
    }
}

window.addEventListener('mousedown', handleInput);
window.addEventListener('touchstart', (e) => {
    if(e.target.tagName !== 'BUTTON') {
       handleInput(e);
    }
}, {passive: false});
window.addEventListener('keydown', handleInput);

startBtn.addEventListener('click', () => initGame());
restartBtn.addEventListener('click', () => initGame());

// Động render 1 màn nhẹ ngay từ lúc menu (lấy ngẫu nhiên làm nền)
blocks.push(new Block(canvas.width/2 - INITIAL_WIDTH/2, canvas.height - BLOCK_HEIGHT - 20, INITIAL_WIDTH, getRandomColor(0), 0));
gameLoop();
