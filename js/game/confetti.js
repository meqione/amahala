let activeCanvas = null;
let activeFrameId = null;

export function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (activeFrameId !== null) window.cancelAnimationFrame(activeFrameId);
  activeCanvas?.remove();

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.className = "level-confetti";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  context.scale(pixelRatio, pixelRatio);
  document.body.append(canvas);
  activeCanvas = canvas;

  const colors = ["#00e5ff", "#b26bff", "#39ff88", "#ff4d8d"];
  const pieces = Array.from({ length: 72 }, () => ({
    x: width / 2 + (Math.random() - 0.5) * 100,
    y: height * 0.28,
    velocityX: (Math.random() - 0.5) * 8,
    velocityY: Math.random() * -8 - 2,
    rotation: Math.random() * Math.PI,
    rotationSpeed: (Math.random() - 0.5) * 0.2,
    size: Math.random() * 5 + 3,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const startTime = performance.now();

  function drawFrame(currentTime) {
    if (activeCanvas !== canvas) return;

    const elapsed = currentTime - startTime;
    context.clearRect(0, 0, width, height);

    for (const piece of pieces) {
      piece.x += piece.velocityX;
      piece.y += piece.velocityY;
      piece.velocityY += 0.18;
      piece.rotation += piece.rotationSpeed;

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 1.7);
      context.restore();
    }

    if (elapsed < 1400) {
      activeFrameId = window.requestAnimationFrame(drawFrame);
    } else {
      canvas.remove();
      activeCanvas = null;
      activeFrameId = null;
    }
  }

  activeFrameId = window.requestAnimationFrame(drawFrame);
}