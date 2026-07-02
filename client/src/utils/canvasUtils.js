import { BADGE_WIDTH, BADGE_HEIGHT } from '../constants';
import { normalizeColor } from './urlUtils';
import { buildBadgeQRData, generateQRCanvas } from './qrUtils';

async function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = words[0] || '';

  for (let i = 1; i < words.length; i++) {
    const testLine = `${currentLine} ${words[i]}`;
    if (ctx.measureText(testLine).width > maxWidth) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);
  return lines;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapText(ctx, text, maxWidth);
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
  return lines.length;
}

export async function generateBadge(canvas, data) {
  const ctx = canvas.getContext('2d');
  const width = BADGE_WIDTH;
  const height = BADGE_HEIGHT;

  canvas.width = width;
  canvas.height = height;

  const color = normalizeColor(data.color);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, 180);

  let eventTextX = 60;

  if (data.logo) {
    try {
      const img = await loadImage(data.logo);
      const logoSize = 100;
      ctx.drawImage(img, 40, 40, logoSize, logoSize);
      eventTextX = 160;
    } catch {
      // skip logo if failed to load
    }
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px Inter, sans-serif';
  drawWrappedText(ctx, data.eventName || 'Мероприятие', eventTextX, 90, width - eventTextX - 40, 56);

  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 72px Inter, sans-serif';
  const nameLines = wrapText(ctx, (data.name || '').toUpperCase(), width - 360);
  nameLines.forEach((line, i) => {
    ctx.fillText(line, 60, 300 + i * 80);
  });

  ctx.font = '36px Inter, sans-serif';
  ctx.fillStyle = '#666666';
  let detailY = 300 + nameLines.length * 80 + 30;

  if (data.company) {
    ctx.fillText(data.company, 60, detailY);
    detailY += 50;
  }
  if (data.position) {
    ctx.fillText(data.position, 60, detailY);
    detailY += 50;
  }
  if (data.email) {
    ctx.fillText(data.email, 60, detailY);
    detailY += 50;
  }
  if (data.phone) {
    ctx.fillText(data.phone, 60, detailY);
  }

  const qrData = buildBadgeQRData({
    name: data.name,
    email: data.email,
    company: data.company,
    phone: data.phone,
    position: data.position,
    event: data.eventName,
    badge_id: data.badge_id,
  });

  const qrCanvas = await generateQRCanvas(qrData, 240);
  ctx.drawImage(qrCanvas, width - 280, height - 280, 240, 240);

  if (data.badge_id) {
    ctx.font = '24px Inter, sans-serif';
    ctx.fillStyle = '#999999';
    ctx.fillText(`#${data.badge_id}`, 60, height - 30);
  }

  return canvas;
}

export function canvasToBlob(canvas, type = 'image/png') {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type);
  });
}

export function downloadCanvas(canvas, filename = 'badge.png') {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

export async function generateBadgeId(data) {
  const str = `${data.name}|${data.email}|${data.company}|${data.event}|${Date.now()}`;
  const encoder = new TextEncoder();
  const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(str));
  const hashArray = Array.from(new Uint8Array(buffer));
  return hashArray.slice(0, 4).map((b) => b.toString(16).padStart(2, '0')).join('');
}
