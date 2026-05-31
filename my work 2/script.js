const imageUpload = document.getElementById('imageUpload');
const customFrameUpload = document.getElementById('customFrameUpload');
const frameOptions = document.getElementById('frameOptions');
const brightnessInput = document.getElementById('brightness');
const contrastInput = document.getElementById('contrast');
const saturationInput = document.getElementById('saturation');
const blurInput = document.getElementById('blur');
const grayscaleInput = document.getElementById('grayscale');
const sepiaInput = document.getElementById('sepia');
const invertInput = document.getElementById('invert');
const vignetteInput = document.getElementById('vignette');
const smoothInput = document.getElementById('smooth');
const maskSelect = document.getElementById('maskSelect');
const canvasWidthInput = document.getElementById('canvasWidth');
const canvasHeightInput = document.getElementById('canvasHeight');
const canvasColorInput = document.getElementById('canvasColor');
const brightnessValue = document.getElementById('brightnessValue');
const contrastValue = document.getElementById('contrastValue');
const saturationValue = document.getElementById('saturationValue');
const blurValue = document.getElementById('blurValue');
const rotateButton = document.getElementById('rotateButton');
const flipButton = document.getElementById('flipButton');
const resetButton = document.getElementById('resetButton');
const downloadButton = document.getElementById('downloadButton');
const canvas = document.getElementById('editorCanvas');
const ctx = canvas.getContext('2d');

const frames = [
  { id: 'none', label: 'No frame' },
  { id: 'classic', label: 'Classic' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'neon', label: 'Neon' },
  { id: 'gold', label: 'Gold' },
  { id: 'film', label: 'Filmstrip' },
];

const state = {
  image: null,
  frame: 'none',
  customFrame: null,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: false,
  sepia: false,
  invert: false,
  vignette: false,
  smooth: false,
  mask: 'none',
  rotation: 0,
  flipH: false,
  canvasWidth: 960,
  canvasHeight: 720,
  canvasColor: '#ffffff',
};

function createFrameOption(frame) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'frame-option';
  button.dataset.frame = frame.id;

  const swatch = document.createElement('div');
  swatch.className = 'frame-swatch';
  swatch.style.background = getFrameSwatch(frame.id);
  button.appendChild(swatch);

  const label = document.createElement('span');
  label.textContent = frame.label;
  button.appendChild(label);

  button.addEventListener('click', () => {
    state.frame = frame.id;
    state.customFrame = null;
    document.querySelectorAll('.frame-option').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    drawCanvas();
  });

  return button;
}

function getFrameSwatch(frameId) {
  switch (frameId) {
    case 'classic':
      return 'linear-gradient(135deg, #f8fafc 0%, #dbeafe 100%)';
    case 'polaroid':
      return 'linear-gradient(135deg, #ffffff 0%, #f3f4f6 100%)';
    case 'neon':
      return 'linear-gradient(135deg, #22d3ee 0%, #a855f7 100%)';
    case 'gold':
      return 'linear-gradient(135deg, #fde68a 0%, #fbbf24 100%)';
    case 'film':
      return 'linear-gradient(135deg, #0f172a 0%, #475569 100%)';
    default:
      return 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)';
  }
}

function initFrameOptions() {
  frames.forEach((frame, index) => {
    const option = createFrameOption(frame);
    if (index === 0) option.classList.add('selected');
    frameOptions.appendChild(option);
  });
}

function resizeCanvasToImage(image, rotation = 0) {
  const maxWidth = state.canvasWidth;
  const maxHeight = state.canvasHeight;
  const rotated = Math.abs(rotation % 180) === 90;
  let sourceWidth = rotated ? image.height : image.width;
  let sourceHeight = rotated ? image.width : image.height;

  const ratio = Math.min(maxWidth / sourceWidth, maxHeight / sourceHeight, 1);
  canvas.width = Math.floor(sourceWidth * ratio);
  canvas.height = Math.floor(sourceHeight * ratio);
}

function getFilterString() {
  const blur = Math.max(0, state.blur + (state.smooth ? 1.2 : 0));
  const filters = [
    `brightness(${state.brightness}%)`,
    `contrast(${state.contrast}%)`,
    `saturate(${state.saturation}%)`,
    `blur(${blur}px)`,
  ];

  if (state.grayscale) filters.push('grayscale(100%)');
  if (state.sepia) filters.push('sepia(65%)');
  if (state.invert) filters.push('invert(100%)');

  return filters.join(' ');
}

function drawBuiltInFrame(width, height) {
  if (state.frame === 'none') return;

  ctx.save();
  const border = Math.max(18, Math.round(Math.min(width, height) * 0.04));
  const x = border / 2;
  const y = border / 2;
  const w = width - border;
  const h = height - border;

  switch (state.frame) {
    case 'classic':
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = border;
      ctx.strokeRect(x, y, w, h);
      break;
    case 'polaroid':
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(state.image, border, border, width - border * 2, height - border * 2.8);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(border, height - border * 1.7, width - border * 2, border * 1.25);
      ctx.fillStyle = '#334155';
      ctx.font = `${Math.max(14, border * 0.68)}px sans-serif`;
      ctx.fillText('Hero Programmer', border + 12, height - border * 0.9);
      break;
    case 'neon':
      ctx.shadowColor = 'rgba(59, 130, 246, 0.55)';
      ctx.shadowBlur = 24;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = border * 0.6;
      ctx.strokeRect(x, y, w, h);
      ctx.shadowColor = 'rgba(236, 72, 153, 0.45)';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = border * 0.28;
      ctx.strokeRect(x + border * 0.8, y + border * 0.8, w - border * 1.6, h - border * 1.6);
      break;
    case 'gold':
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = border;
      ctx.setLineDash([border * 0.8, border * 0.5]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = Math.max(5, border * 0.18);
      ctx.strokeRect(x + border * 1.2, y + border * 1.2, w - border * 2.4, h - border * 2.4);
      break;
    case 'film':
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, border * 1.2);
      ctx.fillRect(0, height - border * 1.2, width, border * 1.2);
      ctx.fillStyle = '#ffffff';
      for (let i = 1; i < 6; i += 1) {
        const dotX = (width / 6) * i - 12;
        ctx.fillRect(dotX, border * 0.15, 16, border * 0.9);
        ctx.fillRect(dotX, height - border * 1.1, 16, border * 0.9);
      }
      break;
    default:
      break;
  }
  ctx.restore();
}

function drawMask(width, height) {
  if (state.mask === 'none' && !state.vignette) return;

  ctx.save();
  if (state.mask === 'soft-circle') {
    const gradient = ctx.createRadialGradient(width / 2, height / 2, width * 0.08, width / 2, height / 2, width * 0.5);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  if (state.mask === 'cinematic') {
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    const bar = height * 0.12;
    ctx.fillRect(0, 0, width, bar);
    ctx.fillRect(0, height - bar, width, bar);
  }

  if (state.mask === 'spotlight') {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width * 0.28, height * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.vignette) {
    const vignette = ctx.createRadialGradient(width / 2, height / 2, width * 0.18, width / 2, height / 2, width * 0.65);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vignette;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

function drawCustomFrame(width, height) {
  if (!state.customFrame) return;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.drawImage(state.customFrame, 0, 0, width, height);
  ctx.restore();
}

function drawImageToCanvas(width, height) {
  ctx.save();
  ctx.filter = getFilterString();
  ctx.translate(width / 2, height / 2);
  if (state.flipH) ctx.scale(-1, 1);
  ctx.rotate((state.rotation * Math.PI) / 180);
  ctx.drawImage(state.image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawCanvas() {
  if (!state.image) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  ctx.save();
  ctx.fillStyle = state.canvasColor;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
  drawImageToCanvas(width, height);
  if (state.frame !== 'none') {
    drawBuiltInFrame(width, height);
  }
  drawCustomFrame(width, height);
  drawMask(width, height);
}

function updateLabels() {
  brightnessValue.textContent = `${state.brightness}%`;
  contrastValue.textContent = `${state.contrast}%`;
  saturationValue.textContent = `${state.saturation}%`;
  blurValue.textContent = `${state.blur}px`;
}

function loadImageFile(file, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

imageUpload.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  loadImageFile(file, (img) => {
    state.image = img;
    state.rotation = 0;
    state.flipH = false;
    resizeCanvasToImage(img, state.rotation);
    drawCanvas();
  });
});

customFrameUpload.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  loadImageFile(file, (img) => {
    state.customFrame = img;
    state.frame = 'none';
    document.querySelectorAll('.frame-option').forEach((item) => item.classList.remove('selected'));
    drawCanvas();
  });
});

canvasWidthInput.addEventListener('input', (event) => {
  state.canvasWidth = Number(event.target.value) || 960;
  if (state.image) {
    resizeCanvasToImage(state.image, state.rotation);
    drawCanvas();
  }
});

canvasHeightInput.addEventListener('input', (event) => {
  state.canvasHeight = Number(event.target.value) || 720;
  if (state.image) {
    resizeCanvasToImage(state.image, state.rotation);
    drawCanvas();
  }
});

canvasColorInput.addEventListener('input', (event) => {
  state.canvasColor = event.target.value;
  drawCanvas();
});

brightnessInput.addEventListener('input', (event) => {
  state.brightness = Number(event.target.value);
  updateLabels();
  drawCanvas();
});

contrastInput.addEventListener('input', (event) => {
  state.contrast = Number(event.target.value);
  updateLabels();
  drawCanvas();
});

saturationInput.addEventListener('input', (event) => {
  state.saturation = Number(event.target.value);
  updateLabels();
  drawCanvas();
});

blurInput.addEventListener('input', (event) => {
  state.blur = Number(event.target.value);
  updateLabels();
  drawCanvas();
});

grayscaleInput.addEventListener('change', (event) => {
  state.grayscale = event.target.checked;
  drawCanvas();
});

sepiaInput.addEventListener('change', (event) => {
  state.sepia = event.target.checked;
  drawCanvas();
});

invertInput.addEventListener('change', (event) => {
  state.invert = event.target.checked;
  drawCanvas();
});

vignetteInput.addEventListener('change', (event) => {
  state.vignette = event.target.checked;
  drawCanvas();
});

smoothInput.addEventListener('change', (event) => {
  state.smooth = event.target.checked;
  drawCanvas();
});

maskSelect.addEventListener('change', (event) => {
  state.mask = event.target.value;
  drawCanvas();
});

rotateButton.addEventListener('click', () => {
  if (!state.image) return;
  state.rotation = (state.rotation + 90) % 360;
  resizeCanvasToImage(state.image, state.rotation);
  drawCanvas();
});

flipButton.addEventListener('click', () => {
  if (!state.image) return;
  state.flipH = !state.flipH;
  drawCanvas();
});

resetButton.addEventListener('click', () => {
  state.frame = 'none';
  state.customFrame = null;
  state.brightness = 100;
  state.contrast = 100;
  state.saturation = 100;
  state.blur = 0;
  state.grayscale = false;
  state.sepia = false;
  state.invert = false;
  state.vignette = false;
  state.smooth = false;
  state.mask = 'none';
  state.rotation = 0;
  state.flipH = false;
  brightnessInput.value = '100';
  contrastInput.value = '100';
  saturationInput.value = '100';
  blurInput.value = '0';
  grayscaleInput.checked = false;
  sepiaInput.checked = false;
  invertInput.checked = false;
  vignetteInput.checked = false;
  smoothInput.checked = false;
  maskSelect.value = 'none';
  document.querySelectorAll('.frame-option').forEach((item) => item.classList.remove('selected'));
  document.querySelector('.frame-option[data-frame="none"]').classList.add('selected');
  if (state.image) {
    resizeCanvasToImage(state.image, state.rotation);
  }
  updateLabels();
  drawCanvas();
});

downloadButton.addEventListener('click', () => {
  if (!state.image) return;
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'hero-programmer-photo.png';
  link.click();
});

initFrameOptions();
updateLabels();


function init() {
  initFrameOptions();
  updateLabels();
  drawCanvas();
}

init();
