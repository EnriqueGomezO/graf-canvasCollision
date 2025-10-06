const canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// Obtiene las dimensiones de la pantalla actual
const window_height = window.innerHeight;
const window_width = window.innerWidth;

canvas.height = window_height;
canvas.width = window_width;

canvas.style.background = "#ff8";

// Clase Circle: representa cada círculo en movimiento
class Circle {
  constructor(x, y, radius, color, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.originalColor = color;
    this.color = color;
    this.text = text;
    this.speed = speed;

    // Dirección inicial aleatoria
    this.dx = (Math.random() < 0.5 ? -1 : 1) * this.speed;
    this.dy = (Math.random() < 0.5 ? -1 : 1) * this.speed;

    this.isFlashing = false; // Para controlar el "flash" azul
  }

  // Dibuja el círculo
  draw(context) {
    context.beginPath();
    context.strokeStyle = this.color;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "16px Arial";
    context.fillText(this.text, this.posX, this.posY);
    context.lineWidth = 2;
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
    context.stroke();
    context.closePath();
  }

  // Actualiza posición y rebota en bordes
  update(context) {
    this.posX += this.dx;
    this.posY += this.dy;

    // Rebote horizontal
    if (this.posX + this.radius > window_width || this.posX - this.radius < 0) {
      this.dx = -this.dx;
    }

    // Rebote vertical
    if (this.posY + this.radius > window_height || this.posY - this.radius < 0) {
      this.dy = -this.dy;
    }

    this.draw(context);
  }

  // Detecta colisión con otro círculo (distancia entre centros)
  checkCollision(otherCircle) {
    const dx = this.posX - otherCircle.posX;
    const dy = this.posY - otherCircle.posY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + otherCircle.radius;
  }

  // Cambia temporalmente a color azul (flash)
  flashBlue() {
    if (!this.isFlashing) {
      this.isFlashing = true;
      this.color = "#0000FF";
      // Regresar al color original tras un pequeño tiempo
      setTimeout(() => {
        this.color = this.originalColor;
        this.isFlashing = false;
      }, 150); // Duración breve del "flash"
    }
  }

  // Rebote al colisionar con otro círculo (intercambio de direcciones)
  bounce(otherCircle) {
    // Intercambiamos las componentes de velocidad para simular rebote simple
    let tempDx = this.dx;
    let tempDy = this.dy;
    this.dx = otherCircle.dx;
    this.dy = otherCircle.dy;
    otherCircle.dx = tempDx;
    otherCircle.dy = tempDy;
  }
}

// Arreglo global de círculos
let circles = [];

// Genera n círculos aleatorios
function generateCircles(n) {
  for (let i = 0; i < n; i++) {
    let radius = Math.random() * 30 + 20;
    let x = Math.random() * (window_width - radius * 2) + radius;
    let y = Math.random() * (window_height - radius * 2) + radius;
    let color = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    let speed = Math.random() * 4 + 1; // Velocidad entre 1 y 5
    let text = `C${i + 1}`;
    circles.push(new Circle(x, y, radius, color, text, speed));
  }
}

// Detección de colisiones con rebote y flash
function detectCollisions() {
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      let c1 = circles[i];
      let c2 = circles[j];

      if (c1.checkCollision(c2)) {
        // "Flash" azul para ambos círculos
        c1.flashBlue();
        c2.flashBlue();

        // Rebote simple intercambiando direcciones
        c1.bounce(c2);
      }
    }
  }
}

// Animación principal
function animate() {
  ctx.clearRect(0, 0, window_width, window_height);

  circles.forEach(circle => {
    circle.update(ctx);
  });

  detectCollisions();

  requestAnimationFrame(animate);
}

// Inicializar simulación
generateCircles(20); // ← 20 círculos en movimiento
animate();