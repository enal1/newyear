// Canvas烟花效果实现 - 全新设计
class Fireworks {
    constructor() {
        this.canvas = document.getElementById('fireworksCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.fireworks = [];
        this.stars = [];
        this.mouse = { x: 0, y: 0 };
        
        // 烟花颜色方案
        this.colorSchemes = [
            [{ r: 255, g: 0, b: 128 }, { r: 255, g: 105, b: 180 }, { r: 255, g: 182, b: 193 }], // 粉色系
            [{ r: 0, g: 255, b: 255 }, { r: 173, g: 216, b: 230 }, { r: 135, g: 206, b: 250 }], // 蓝色系
            [{ r: 255, g: 215, b: 0 }, { r: 255, g: 192, b: 203 }, { r: 255, g: 222, b: 173 }], // 暖色系
            [{ r: 0, g: 255, b: 127 }, { r: 144, g: 238, b: 144 }, { r: 152, g: 251, b: 152 }], // 绿色系
            [{ r: 138, g: 43, b: 226 }, { r: 147, g: 112, b: 219 }, { r: 186, g: 85, b: 211 }], // 紫色系
            [{ r: 255, g: 69, b: 0 }, { r: 255, g: 140, b: 0 }, { r: 255, g: 165, b: 0 }]      // 橙红色系
        ];
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        document.addEventListener('mousemove', (e) => this.updateMouse(e));
        
        // 创建背景星星
        this.createStars();
        
        // 自动发射烟花
        setInterval(() => {
            this.launchFirework();
        }, 800);
        
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createStars() {
        // 创建100个背景星星
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height * 0.8,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.8 + 0.2,
                twinkleSpeed: Math.random() * 0.02 + 0.01
            });
        }
    }
    
    updateMouse(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }
    
    launchFirework() {
        // 随机选择烟花类型
        const fireworkType = Math.floor(Math.random() * 3);
        
        const firework = {
            x: Math.random() * this.canvas.width,
            y: this.canvas.height,
            targetX: Math.random() * this.canvas.width,
            targetY: Math.random() * (this.canvas.height * 0.4) + this.canvas.height * 0.1,
            speed: 6 + Math.random() * 4,
            angle: Math.atan2(
                Math.random() * (this.canvas.height * 0.3) - this.canvas.height,
                Math.random() * this.canvas.width - this.canvas.width / 2
            ),
            colorScheme: this.colorSchemes[Math.floor(Math.random() * this.colorSchemes.length)],
            type: fireworkType, // 0: 球形爆炸, 1: 放射状爆炸, 2: 心形爆炸
            exploded: false,
            particles: [],
            trail: [],
            maxTrailLength: 10
        };
        
        this.fireworks.push(firework);
    }
    
    updateFireworks() {
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const firework = this.fireworks[i];
            
            if (!firework.exploded) {
                // 更新烟花轨迹
                firework.trail.push({ x: firework.x, y: firework.y });
                if (firework.trail.length > firework.maxTrailLength) {
                    firework.trail.shift();
                }
                
                // 移动烟花
                firework.x += Math.cos(firework.angle) * firework.speed;
                firework.y += Math.sin(firework.angle) * firework.speed;
                
                // 加速效果
                firework.speed += 0.05;
                
                // 检查是否到达目标高度
                if (firework.y <= firework.targetY) {
                    this.explodeFirework(firework);
                    firework.exploded = true;
                }
                
                // 绘制烟花轨迹
                this.drawFireworkTrail(firework);
                
                // 绘制烟花头部
                this.drawFireworkHead(firework);
            } else {
                // 移除已爆炸的烟花
                if (firework.particles.length === 0) {
                    this.fireworks.splice(i, 1);
                }
            }
        }
    }
    
    drawFireworkTrail(firework) {
        for (let i = 1; i < firework.trail.length; i++) {
            const trailPoint = firework.trail[i];
            const prevTrailPoint = firework.trail[i - 1];
            const alpha = (i / firework.trail.length) * 0.8;
            
            this.ctx.beginPath();
            this.ctx.moveTo(prevTrailPoint.x, prevTrailPoint.y);
            this.ctx.lineTo(trailPoint.x, trailPoint.y);
            this.ctx.lineWidth = 3;
            this.ctx.strokeStyle = `rgba(${firework.colorScheme[0].r}, ${firework.colorScheme[0].g}, ${firework.colorScheme[0].b}, ${alpha})`;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
        }
    }
    
    drawFireworkHead(firework) {
        this.ctx.beginPath();
        this.ctx.arc(firework.x, firework.y, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${firework.colorScheme[0].r}, ${firework.colorScheme[0].g}, ${firework.colorScheme[0].b}, 1)`;
        this.ctx.fill();
        
        // 头部光晕
        this.ctx.beginPath();
        this.ctx.arc(firework.x, firework.y, 8, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${firework.colorScheme[0].r}, ${firework.colorScheme[0].g}, ${firework.colorScheme[0].b}, 0.5)`;
        this.ctx.fill();
    }
    
    explodeFirework(firework) {
        const particleCount = firework.type === 2 ? 200 : 150;
        
        for (let i = 0; i < particleCount; i++) {
            let angle, speed, x, y, vx, vy;
            
            if (firework.type === 0) {
                // 球形爆炸
                angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.1;
                speed = 2 + Math.random() * 3;
                vx = Math.cos(angle) * speed;
                vy = Math.sin(angle) * speed;
            } else if (firework.type === 1) {
                // 放射状爆炸
                angle = (Math.PI * 2 * i) / particleCount;
                speed = 1 + Math.random() * 4;
                vx = Math.cos(angle) * speed;
                vy = Math.sin(angle) * speed;
            } else {
                // 心形爆炸
                const t = (Math.PI * 2 * i) / particleCount;
                const r = 10 + Math.random() * 10;
                x = firework.x + 16 * Math.pow(Math.sin(t), 3) * r;
                y = firework.y + (-13 * Math.cos(t) + 5 * Math.cos(2 * t) + 2 * Math.cos(3 * t) + Math.cos(4 * t)) * r;
                vx = (x - firework.x) * 0.1;
                vy = (y - firework.y) * 0.1;
            }
            
            // 随机选择颜色方案中的颜色
            const color = firework.colorScheme[Math.floor(Math.random() * firework.colorScheme.length)];
            
            const particle = {
                x: firework.x,
                y: firework.y,
                vx: vx,
                vy: vy,
                color: color,
                alpha: 1,
                life: 1,
                decay: 0.015 + Math.random() * 0.01,
                size: 2 + Math.random() * 3,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                trail: [],
                maxTrailLength: 5
            };
            
            firework.particles.push(particle);
        }
    }
    
    updateParticles() {
        // 更新所有粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            this.updateSingleParticle(particle);
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            } else {
                this.drawParticle(particle);
            }
        }
        
        // 更新烟花爆炸产生的粒子
        this.fireworks.forEach(firework => {
            for (let i = firework.particles.length - 1; i >= 0; i--) {
                const particle = firework.particles[i];
                this.updateSingleParticle(particle);
                
                if (particle.life <= 0) {
                    firework.particles.splice(i, 1);
                } else {
                    this.drawParticle(particle);
                }
            }
        });
    }
    
    updateSingleParticle(particle) {
        // 更新旋转
        particle.rotation += particle.rotationSpeed;
        
        // 保存尾迹
        particle.trail.push({ x: particle.x, y: particle.y });
        if (particle.trail.length > particle.maxTrailLength) {
            particle.trail.shift();
        }
        
        // 物理效果
        particle.vx *= 0.97; // 空气阻力
        particle.vy *= 0.97;
        particle.vy += 0.05; // 重力
        
        // 风力扰动
        particle.vx += (Math.random() - 0.5) * 0.02;
        
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        // 淡出效果
        particle.alpha -= particle.decay;
        particle.life -= particle.decay;
    }
    
    drawParticle(particle) {
        // 绘制尾迹
        if (particle.trail.length > 1) {
            for (let i = 1; i < particle.trail.length; i++) {
                const trailPoint = particle.trail[i];
                const prevTrailPoint = particle.trail[i - 1];
                const trailAlpha = particle.alpha * (i / particle.trail.length) * 0.6;
                
                this.ctx.beginPath();
                this.ctx.moveTo(prevTrailPoint.x, prevTrailPoint.y);
                this.ctx.lineTo(trailPoint.x, trailPoint.y);
                this.ctx.lineWidth = particle.size * (i / particle.trail.length);
                this.ctx.strokeStyle = `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${trailAlpha})`;
                this.ctx.lineCap = 'round';
                this.ctx.stroke();
            }
        }
        
        // 保存当前状态
        this.ctx.save();
        
        // 旋转效果
        this.ctx.translate(particle.x, particle.y);
        this.ctx.rotate(particle.rotation);
        
        // 绘制粒子主体 - 星形
        this.drawStar(0, 0, particle.size, particle.size * 0.5, 5, particle);
        
        // 恢复状态
        this.ctx.restore();
    }
    
    drawStar(cx, cy, outerRadius, innerRadius, points, particle) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        let step = Math.PI / points;
        
        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < points; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            this.ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            this.ctx.lineTo(x, y);
            rot += step;
        }
        
        this.ctx.lineTo(cx, cy - outerRadius);
        this.ctx.closePath();
        
        // 渐变填充
        const gradient = this.ctx.createRadialGradient(
            cx, cy, 0,
            cx, cy, outerRadius
        );
        gradient.addColorStop(0, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${particle.alpha})`);
        gradient.addColorStop(0.5, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${particle.alpha * 0.8})`);
        gradient.addColorStop(1, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, 0)`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        // 光晕效果
        const glowGradient = this.ctx.createRadialGradient(
            cx, cy, 0,
            cx, cy, outerRadius * 2
        );
        glowGradient.addColorStop(0, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${particle.alpha * 0.4})`);
        glowGradient.addColorStop(1, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, 0)`);
        
        this.ctx.fillStyle = glowGradient;
        this.ctx.fill();
    }
    
    updateStars() {
        // 更新星星闪烁
        this.stars.forEach(star => {
            star.opacity += (Math.random() - 0.5) * star.twinkleSpeed;
            star.opacity = Math.max(0.2, Math.min(1, star.opacity));
        });
    }
    
    drawStars() {
        // 绘制背景星星
        this.stars.forEach(star => {
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            this.ctx.fill();
        });
    }
    
    // 发射数字烟花
    launchNumberFirework() {
        const numbers = ['2', '0', '2', '6'];
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const spacing = 80;
        
        numbers.forEach((num, index) => {
            setTimeout(() => {
                this.drawNumberShape(num, centerX - 120 + index * spacing, centerY);
            }, index * 300);
        });
        
        // 2秒后显示新年快乐
        setTimeout(() => {
            this.drawTextShape('新年快乐', centerX, centerY + 100);
        }, 2000);
    }
    
    // 绘制数字形状
    drawNumberShape(number, x, y) {
        const particleCount = 150;
        const shapes = {
            '0': [
                { x: 0, y: -30 }, { x: 25, y: -25 }, { x: 30, y: 0 }, { x: 25, y: 25 },
                { x: 0, y: 30 }, { x: -25, y: 25 }, { x: -30, y: 0 }, { x: -25, y: -25 },
                { x: 0, y: -30 }
            ],
            '2': [
                { x: -25, y: -30 }, { x: 25, y: -30 }, { x: 30, y: -10 }, { x: -10, y: 0 },
                { x: 25, y: 10 }, { x: -30, y: 30 }, { x: -25, y: 30 }
            ],
            '6': [
                { x: 0, y: -30 }, { x: 25, y: -25 }, { x: 30, y: 0 }, { x: 25, y: 25 },
                { x: 0, y: 30 }, { x: -25, y: 25 }, { x: -30, y: 0 }, { x: -25, y: -25 },
                { x: 0, y: -10 }, { x: 20, y: -15 }
            ]
        };
        
        const shape = shapes[number] || shapes['0'];
        const colorScheme = this.colorSchemes[Math.floor(Math.random() * this.colorSchemes.length)];
        
        shape.forEach(point => {
            for (let i = 0; i < particleCount / shape.length; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 1 + Math.random() * 2.5;
                const color = colorScheme[Math.floor(Math.random() * colorScheme.length)];
                
                const particle = {
                    x: x + point.x + (Math.random() - 0.5) * 10,
                    y: y + point.y + (Math.random() - 0.5) * 10,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    color: color,
                    alpha: 1,
                    life: 1,
                    decay: 0.015 + Math.random() * 0.015,
                    size: 1 + Math.random() * 3,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.2,
                    trail: [],
                    maxTrailLength: 5
                };
                
                this.particles.push(particle);
            }
        });
    }
    
    // 绘制文字形状
    drawTextShape(text, x, y) {
        const chars = text.split('');
        const charSpacing = 60;
        
        chars.forEach((char, index) => {
            setTimeout(() => {
                const charX = x - (chars.length - 1) * charSpacing / 2 + index * charSpacing;
                this.drawCharacter(char, charX, y);
            }, index * 200);
        });
    }
    
    // 绘制单个字符
    drawCharacter(char, x, y) {
        const particleCount = 120;
        const colorScheme = this.colorSchemes[Math.floor(Math.random() * this.colorSchemes.length)];
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = 25 + Math.random() * 25;
            const speed = 1.5 + Math.random() * 2;
            const color = colorScheme[Math.floor(Math.random() * colorScheme.length)];
            
            const particle = {
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                vx: Math.cos(angle) * speed * 0.5 + (Math.random() - 0.5) * 0.5,
                vy: Math.sin(angle) * speed * 0.5 + (Math.random() - 0.5) * 0.5,
                color: color,
                alpha: 1,
                life: 1,
                decay: 0.015 + Math.random() * 0.015,
                size: 1 + Math.random() * 3,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                trail: [],
                maxTrailLength: 5
            };
            
            this.particles.push(particle);
        }
    }
    
    animate() {
        // 清空画布，使用半透明黑色创建拖尾效果
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制背景星星
        this.updateStars();
        this.drawStars();
        
        // 更新和绘制烟花
        this.updateFireworks();
        this.updateParticles();
        
        requestAnimationFrame(() => this.animate());
    }
    
    // 手动触发烟花
    play() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.launchFirework();
            }, i * 150);
        }
    }
}

// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', function() {
    // 初始化烟花效果
    const fireworks = new Fireworks();
    
    // 绑定按钮事件
    window.playFireworks = function() {
        fireworks.play();
    };
    
    // 绑定数字烟花按钮事件
    window.playNumberFireworks = function() {
        fireworks.launchNumberFirework();
    };
    
    // 初始化倒计时
    initCountdown();
    
    // 从本地存储加载主题
    loadTheme();
    
    // 初始化祝福语轮播
    initBlessingCarousel();
    
    // 页面加载后自动播放一次数字烟花
    setTimeout(() => {
        fireworks.launchNumberFirework();
    }, 1500);
});

// 初始化祝福语轮播
function initBlessingCarousel() {
    const carousel = document.querySelector('.blessing-carousel');
    const blessings = [
        "亲爱的江琴，愿新的一年里，所求皆所愿，所行皆坦途，多喜乐，长安宁！",
        "江琴宝贝，2026年，我会一直在你身边，陪你度过每一个美好瞬间。",
        "杨江琴，愿你在新的一年里，健康快乐，事业蒸蒸日上，永远被爱包围。",
        "我的江琴，新年快乐！愿我们的爱情像烟花一样绚丽多彩，长长久久。",
        "江琴，新的一年，新的开始，愿你好运连连，幸福满满，一切顺利！",
        "亲爱的，2026年，让我们一起创造更多美好的回忆，永远相爱。",
        "杨江琴，愿你在新的一年里，每天都笑容满面，烦恼通通消失。",
        "我的宝贝，新年快乐！愿你永远年轻漂亮，生活充满阳光和温暖。",
        "江琴，2026年，愿我们的感情越来越深，一起携手走过每一个春夏秋冬。",
        "亲爱的，新年快乐！愿你心想事成，万事如意，永远幸福快乐！"
    ];
    
    // 创建祝福元素
    blessings.forEach((blessing, index) => {
        const p = document.createElement('p');
        p.className = `blessing-text ${index === 0 ? 'active' : ''}`;
        p.textContent = blessing;
        carousel.appendChild(p);
    });
    
    // 开始轮播
    startCarousel(carousel, blessings.length);
}

// 开始轮播
function startCarousel(carousel, totalBlessings) {
    let currentIndex = 0;
    
    setInterval(() => {
        // 移除当前活动类
        const currentBlessing = carousel.querySelector('.blessing-text.active');
        currentBlessing.classList.remove('active');
        
        // 计算下一个索引
        currentIndex = (currentIndex + 1) % totalBlessings;
        
        // 添加活动类到下一个祝福
        const nextBlessing = carousel.querySelectorAll('.blessing-text')[currentIndex];
        nextBlessing.classList.add('active');
    }, 3000); // 每3秒切换一次
}

// 初始化倒计时
function initCountdown() {
    const countdownDate = new Date('2026-01-01T00:00:00').getTime();
    
    // 更新倒计时
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = countdownDate - now;
        
        // 计算时间差
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        // 更新DOM元素
        document.getElementById('days').textContent = padZero(days);
        document.getElementById('hours').textContent = padZero(hours);
        document.getElementById('minutes').textContent = padZero(minutes);
        document.getElementById('seconds').textContent = padZero(seconds);
        
        // 如果倒计时结束
        if (distance < 0) {
            clearInterval(countdownInterval);
            document.querySelector('.countdown-title').textContent = '🎉 新年快乐！🎉';
            document.querySelector('.countdown').innerHTML = `
                <div class="countdown-item">
                    <div class="countdown-number" style="color: #ff6b6b;">2026</div>
                    <div class="countdown-label">已到来</div>
                </div>
            `;
        }
    }
    
    // 补零函数
    function padZero(num) {
        return num < 10 ? '0' + num : num;
    }
    
    // 立即更新一次
    updateCountdown();
    
    // 每秒更新一次
    const countdownInterval = setInterval(updateCountdown, 1000);
}

// 切换主题
function changeTheme() {
    const body = document.body;
    body.classList.toggle('dark-theme');
    
    // 保存主题到本地存储
    const isDark = body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// 从本地存储加载主题
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.body.classList.toggle('dark-theme', savedTheme === 'dark');
    }
}

// 添加键盘快捷键
document.addEventListener('keydown', (e) => {
    // 空格键燃放烟花
    if (e.code === 'Space') {
        e.preventDefault();
        window.playFireworks();
    }
    // T键切换主题
    if (e.code === 'KeyT') {
        changeTheme();
    }
});

// 添加滚动动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 观察所有需要动画的元素
document.querySelectorAll('.countdown-item, .blessing-card, .btn').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// 添加触摸支持（移动端）
document.addEventListener('touchstart', () => {
    // 移动端触摸时播放烟花
    if (Math.random() > 0.5) {
        window.playFireworks();
    }
});