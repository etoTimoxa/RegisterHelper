import QRCode from 'qrcode';

export async function generateQRDataUrl(text, size = 240) {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

export async function generateQRCanvas(text, size = 240) {
  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, text, {
    width: size,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
  return canvas;
}

export function buildBadgeQRData(participant) {
  return JSON.stringify({
    name: participant.name || '',
    email: participant.email || '',
    company: participant.company || '',
    phone: participant.phone || '',
    position: participant.position || '',
    event: participant.event || '',
    badge_id: participant.badge_id || '',
  });
}

export function parseBadgeQRData(text) {
  try {
    const data = JSON.parse(text);
    if (data && typeof data === 'object' && data.name) {
      return data;
    }
  } catch {
    // not JSON
  }
  return null;
}

export async function downloadQRAsPNG(text, filename = 'qr-code.png', size = 1024) {
  const dataUrl = await generateQRDataUrl(text, size);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
}
