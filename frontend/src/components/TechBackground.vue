<template>
  <canvas ref="canvasRef" class="matrix-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const canvasRef = ref(null);
let animationId = null;
let ctx = null;
let width = 0, height = 0;
let columns = [];
let fontSize = 20;
let drops = [];
let symbols = [];
let mouseX = 0, mouseY = 0;
let hue = 120; // начальный зелёный оттенок

// Генерация символов (кириллица, латиница, цифры, спецсимволы)
const generateSymbols = () => {
  const chars = 'アァィイゥウェエォカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+[]{};:?/~`';
  for (let i = 0; i < 200; i++) {
    symbols.push(chars[Math.floor(Math.random() * chars.length)]);
  }
};

const init = () => {
  const canvas = canvasRef.value;
  ctx = canvas.getContext('2d');
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;

  fontSize = Math.max(14, Math.min(24, Math.floor(width / 80)));
  const columnsCount = Math.ceil(width / fontSize);
  drops = [];
  for (let i = 0; i < columnsCount; i++) {
    drops[i] = Math.random() * -height;
  }
  generateSymbols();

  const handleResize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    const newColumnsCount = Math.ceil(width / fontSize);
    if (newColumnsCount > drops.length) {
      for (let i = drops.length; i < newColumnsCount; i++) {
        drops[i] = Math.random() * -height;
      }
    } else {
      drops.length = newColumnsCount;
    }
  };
  window.addEventListener('resize', handleResize);

  const handleMouseMove = (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };
  window.addEventListener('mousemove', handleMouseMove);

  const draw = () => {
    // Полупрозрачный чёрный прямоугольник для эффекта "хвоста"
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, width, height);

    // Цвет: меняем оттенок в зависимости от положения мыши (от зелёного до синего/пурпурного)
    const hueShift = (mouseX / width) * 180 + 90; // диапазон 90..270 (зелёный->синий->пурпурный)
    ctx.fillStyle = `hsl(${hueShift}, 100%, 50%)`;
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
      const char = symbols[Math.floor(Math.random() * symbols.length)];
      const x = i * fontSize;
      const y = drops[i] * fontSize;
      ctx.fillText(char, x, y);
      if (y > height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 0.07 + Math.random() * 0.05;
    }

    animationId = requestAnimationFrame(draw);
  };
  draw();

  return () => {
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('mousemove', handleMouseMove);
    cancelAnimationFrame(animationId);
  };
};

let cleanup = null;
onMounted(() => {
  cleanup = init();
});
onBeforeUnmount(() => {
  if (cleanup) cleanup();
});
</script>

<style scoped>
.matrix-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none; /* чтобы можно было кликать по интерфейсу */
}
</style>