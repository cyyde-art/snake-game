// 贪吃蛇游戏主逻辑
class SnakeGame {
    constructor() {
        // 获取画布和上下文
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        // 游戏设置
        this.gridSize = 20; // 网格大小
        this.tileCount = this.canvas.width / this.gridSize; // 网格数量
        
        // 蛇的初始状态
        this.snake = [
            {x: 10, y: 10} // 蛇头在中心位置
        ];
        this.dx = 0; // 水平速度
        this.dy = 0; // 垂直速度
        
        // 食物位置
        this.food = this.generateFood();
        
        // 分数
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        
        // 游戏速度（毫秒）
        this.gameSpeed = 100;
        this.gameLoop = null;
        
        // 初始化游戏
        this.init();
    }
    
    // 初始化游戏
    init() {
        this.updateScore();
        this.bindEvents();
        this.draw();
        
        // 显示最高分
        document.getElementById('highScore').textContent = this.highScore;
    }
    
    // 绑定事件监听器
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            this.handleKeyPress(e);
        });
        
        // 按钮事件
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.resetGame();
            this.startGame();
        });
    }
    
    // 处理键盘输入
    handleKeyPress(e) {
        // 防止默认行为
        e.preventDefault();
        
        // 如果游戏结束，只响应重新开始
        if (this.gameOver) {
            if (e.key === 'Enter') {
                this.resetGame();
                this.startGame();
            }
            return;
        }
        
        // 空格键暂停/继续
        if (e.key === ' ') {
            this.togglePause();
            return;
        }
        
        // 方向键控制（防止反向移动）
        const goingUp = this.dy === -1;
        const goingDown = this.dy === 1;
        const goingRight = this.dx === 1;
        const goingLeft = this.dx === -1;
        
        if (e.key === 'ArrowUp' && !goingDown) {
            this.dx = 0;
            this.dy = -1;
        }
        if (e.key === 'ArrowDown' && !goingUp) {
            this.dx = 0;
            this.dy = 1;
        }
        if (e.key === 'ArrowLeft' && !goingRight) {
            this.dx = -1;
            this.dy = 0;
        }
        if (e.key === 'ArrowRight' && !goingLeft) {
            this.dx = 1;
            this.dy = 0;
        }
        
        // WASD控制
        if (e.key === 'w' && !goingDown) {
            this.dx = 0;
            this.dy = -1;
        }
        if (e.key === 's' && !goingUp) {
            this.dx = 0;
            this.dy = 1;
        }
        if (e.key === 'a' && !goingRight) {
            this.dx = -1;
            this.dy = 0;
        }
        if (e.key === 'd' && !goingLeft) {
            this.dx = 1;
            this.dy = 0;
        }
    }
    
    // 开始游戏
    startGame() {
        if (this.gameOver) {
            this.resetGame();
        }
        
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            
            // 设置初始移动方向
            if (this.dx === 0 && this.dy === 0) {
                this.dx = 1; // 默认向右移动
                this.dy = 0;
            }
            
            // 开始游戏循环
            this.gameLoop = setInterval(() => {
                if (!this.gamePaused) {
                    this.update();
                    this.draw();
                }
            }, this.gameSpeed);
            
            // 更新按钮状态
            document.getElementById('startBtn').textContent = '游戏中...';
            document.getElementById('startBtn').disabled = true;
        }
    }
    
    // 暂停/继续游戏
    togglePause() {
        if (this.gameRunning && !this.gameOver) {
            this.gamePaused = !this.gamePaused;
            
            const pauseBtn = document.getElementById('pauseBtn');
            pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
            
            if (this.gamePaused) {
                this.drawPauseScreen();
            }
        }
    }
    
    // 重置游戏
    resetGame() {
        // 清除游戏循环
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // 重置游戏状态
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        // 重置蛇的位置
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        
        // 重置食物和分数
        this.food = this.generateFood();
        this.score = 0;
        
        // 重置UI
        this.updateScore();
        document.getElementById('startBtn').textContent = '开始游戏';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = '暂停';
        document.getElementById('gameOver').classList.add('hidden');
        
        // 重绘
        this.draw();
    }
    
    // 更新游戏状态
    update() {
        // 移动蛇头
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.endGame();
            return;
        }
        
        // 将新头部添加到蛇身
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateScore();
            this.food = this.generateFood();
            
            // 增加游戏速度（可选）
            if (this.score % 50 === 0 && this.gameSpeed > 50) {
                this.gameSpeed -= 5;
                this.changeGameSpeed(this.gameSpeed);
            }
        } else {
            // 如果没有吃到食物，移除尾部
            this.snake.pop();
        }
    }
    
    // 检查碰撞
    checkCollision(head) {
        // 撞墙检测
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 撞到自己检测
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    // 生成食物
    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        return newFood;
    }
    
    // 绘制游戏画面
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格（可选）
        this.drawGrid();
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制食物
        this.drawFood();
    }
    
    // 绘制网格
    drawGrid() {
        this.ctx.strokeStyle = '#ddd';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i <= this.tileCount; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    // 绘制蛇
    drawSnake() {
        this.snake.forEach((segment, index) => {
            // 蛇头用不同颜色
            if (index === 0) {
                this.ctx.fillStyle = '#2E7D32'; // 深绿色
            } else {
                this.ctx.fillStyle = '#4CAF50'; // 绿色
            }
            
            this.ctx.fillRect(segment.x * this.gridSize + 1, segment.y * this.gridSize + 1, 
                             this.gridSize - 2, this.gridSize - 2);
            
            // 添加边框
            this.ctx.strokeStyle = '#388E3C';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(segment.x * this.gridSize + 1, segment.y * this.gridSize + 1, 
                               this.gridSize - 2, this.gridSize - 2);
        });
    }
    
    // 绘制食物
    drawFood() {
        // 食物用红色圆形表示
        this.ctx.fillStyle = '#F44336';
        this.ctx.beginPath();
        this.ctx.arc(this.food.x * this.gridSize + this.gridSize/2, 
                    this.food.y * this.gridSize + this.gridSize/2, 
                    this.gridSize/2 - 2, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // 添加高光效果
        this.ctx.fillStyle = '#FFCDD2';
        this.ctx.beginPath();
        this.ctx.arc(this.food.x * this.gridSize + this.gridSize/2 - 3, 
                    this.food.y * this.gridSize + this.gridSize/2 - 3, 
                    3, 0, 2 * Math.PI);
        this.ctx.fill();
    }
    
    // 绘制暂停画面
    drawPauseScreen() {
        // 半透明覆盖层
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 暂停文字
        this.ctx.fillStyle = 'white';
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏暂停', this.canvas.width/2, this.canvas.height/2);
        
        this.ctx.font = '16px Arial';
        this.ctx.fillText('按空格键继续', this.canvas.width/2, this.canvas.height/2 + 30);
    }
    
    // 更新分数显示
    updateScore() {
        document.getElementById('score').textContent = this.score;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            document.getElementById('highScore').textContent = this.highScore;
        }
    }
    
    // 结束游戏
    endGame() {
        this.gameRunning = false;
        this.gameOver = true;
        
        // 清除游戏循环
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // 显示游戏结束界面
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').classList.remove('hidden');
        
        // 重置按钮状态
        document.getElementById('startBtn').textContent = '开始游戏';
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = '暂停';
        
        // 添加游戏结束动画
        this.canvas.classList.add('pulse');
        setTimeout(() => {
            this.canvas.classList.remove('pulse');
        }, 300);
    }
    
    // 改变游戏速度
    changeGameSpeed(newSpeed) {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameSpeed = newSpeed;
            this.gameLoop = setInterval(() => {
                if (!this.gamePaused) {
                    this.update();
                    this.draw();
                }
            }, this.gameSpeed);
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    // 创建游戏实例
    const game = new SnakeGame();
    
    // 添加一些额外的功能
    console.log('🐍 贪吃蛇游戏已加载完成！');
    console.log('💡 游戏提示：');
    console.log('   • 使用方向键或WASD控制蛇的移动');
    console.log('   • 空格键可以暂停/继续游戏');
    console.log('   • 每吃一个食物得10分');
    console.log('   • 每50分会增加游戏速度');
});