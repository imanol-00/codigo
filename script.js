// Configuración del canvas
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Ajustar el tamaño del canvas al tamaño de la ventana
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Variables para el seguimiento del ratón
let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;
let isClicking = false;

// Variables para el fondo con movimiento
const particles = [];
const numParticles = 100;

// Seguimiento de la posición del ratón
canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Detectar clic del ratón
canvas.addEventListener('mousedown', () => {
    isClicking = true;
});

canvas.addEventListener('mouseup', () => {
    isClicking = false;
});

// Clase para los gusanos/cilindros
class Worm {
    constructor() {
        this.segments = [];
        this.numSegments = 20;
        this.segmentLength = 10;
        this.thickness = Math.random() * 5 + 2;
        // Escala de grises en lugar de colores
        const brightness = Math.floor(Math.random() * 70) + 30; // Entre 30% y 100% de brillo
        this.color = `rgb(${brightness}, ${brightness}, ${brightness})`;
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = Math.random() * 2 - 1;
        this.vy = Math.random() * 2 - 1;
        this.speed = Math.random() * 2 + 1;
        this.trail = [];
        this.maxTrail = 100; // Estela más larga
        this.targetX = this.x;
        this.targetY = this.y;
        
        // Inicializar segmentos
        for (let i = 0; i < this.numSegments; i++) {
            this.segments.push({
                x: this.x,
                y: this.y
            });
        }
    }
    
    update() {
        // Calcular distancia al ratón
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const distToMouse = Math.sqrt(dx * dx + dy * dy);
        
        // Comportamiento basado en la interacción del ratón
        if (distToMouse < 200) {
            if (isClicking) {
                // Acercarse al ratón cuando se hace clic
                this.vx += dx * 0.001;
                this.vy += dy * 0.001;
            } else {
                // Alejarse del ratón cuando está cerca
                this.vx -= dx * 0.002;
                this.vy -= dy * 0.002;
            }
        }
        
        // Añadir algo de aleatoriedad al movimiento
        this.vx += (Math.random() * 0.4 - 0.2);
        this.vy += (Math.random() * 0.4 - 0.2);
        
        // Limitar la velocidad
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > this.speed) {
            this.vx = (this.vx / speed) * this.speed;
            this.vy = (this.vy / speed) * this.speed;
        }
        
        // Actualizar posición de la cabeza
        this.x += this.vx;
        this.y += this.vy;
        
        // Rebotar en los bordes
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        
        // Actualizar segmentos
        this.segments.unshift({ x: this.x, y: this.y });
        if (this.segments.length > this.numSegments) {
            const lastSegment = this.segments.pop();
            this.trail.push(lastSegment);
            if (this.trail.length > this.maxTrail) {
                this.trail.shift();
            }
        }
    }
    
    draw() {
        // Dibujar la estela
        ctx.beginPath();
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length * 0.7; // Estela más visible
            const grayColor = this.color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
            ctx.strokeStyle = grayColor;
            ctx.lineWidth = this.thickness * (i / this.trail.length);
            
            if (i === 0) {
                ctx.moveTo(this.trail[i].x, this.trail[i].y);
            } else {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
        }
        ctx.stroke();
        
        // Dibujar el gusano
        ctx.beginPath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.thickness;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        for (let i = 0; i < this.segments.length; i++) {
            if (i === 0) {
                ctx.moveTo(this.segments[i].x, this.segments[i].y);
            } else {
                ctx.lineTo(this.segments[i].x, this.segments[i].y);
            }
        }
        ctx.stroke();
    }
}

// Clase para las partículas del fondo
class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.5 - 0.25;
        this.opacity = Math.random() * 0.5;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    
    draw() {
        ctx.fillStyle = `rgba(150, 150, 150, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Crear gusanos
const worms = [];
const numWorms = 15;

for (let i = 0; i < numWorms; i++) {
    worms.push(new Worm());
}

// Crear partículas para el fondo
for (let i = 0; i < numParticles; i++) {
    particles.push(new Particle());
}

// Función para crear el efecto de neblina
function drawFog() {
    const time = Date.now() * 0.001;
    const gradient = ctx.createRadialGradient(
        canvas.width / 2 + Math.sin(time) * 100, 
        canvas.height / 2 + Math.cos(time) * 100, 
        0,
        canvas.width / 2, 
        canvas.height / 2, 
        canvas.width
    );
    gradient.addColorStop(0, 'rgba(10, 10, 10, 0.01)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.05)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Función de animación
function animate() {
    // Aplicar un efecto de desvanecimiento para la estela
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Actualizar y dibujar partículas del fondo
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    // Dibujar neblina con movimiento
    drawFog();
    
    // Actualizar y dibujar gusanos
    worms.forEach(worm => {
        worm.update();
        worm.draw();
    });
    
    requestAnimationFrame(animate);
}

// Manejar el redimensionamiento de la ventana
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Iniciar animación
animate();