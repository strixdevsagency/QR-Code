import type { WifiData, VCardData, WhatsappData, CryptoData, QRType } from '../types';

function escapeWifi(val: string): string {
  return (val || '').replace(/([\\;:,\"\'])/g, '\\$1');
}

function escapeVCard(val: string): string {
  return (val || '').replace(/([,;\\])/g, '\\$1');
}

function ethToWei(ethStr: string): string {
  try {
    const trimmed = ethStr.trim();
    if (!trimmed || isNaN(Number(trimmed)) || Number(trimmed) <= 0) return '';
    const [whole = '0', dec = ''] = trimmed.split('.');
    const paddedDec = dec.padEnd(18, '0').slice(0, 18);
    const wei = BigInt(whole) * BigInt(10 ** 18) + BigInt(paddedDec);
    return wei.toString();
  } catch {
    return ethStr;
  }
}

export function generatePayload(
  type: QRType,
  data: {
    url?: string;
    text?: string;
    wifi?: WifiData;
    vcard?: VCardData;
    whatsapp?: WhatsappData;
    sms?: { phone: string; message: string };
    email?: { email: string; subject: string; body: string };
    crypto?: CryptoData;
  }
): string {
  switch (type) {
    case 'url':
      return data.url
        ? data.url.startsWith('http://') || data.url.startsWith('https://')
          ? data.url
          : `https://${data.url}`
        : 'https://strixdevs.com';

    case 'wifi':
      if (!data.wifi) return 'WIFI:S:MyWiFi;T:WPA;P:;;';
      const enc = data.wifi.encryption || 'WPA';
      const hidden = data.wifi.hidden ? 'H:true;' : '';
      const ssid = escapeWifi(data.wifi.ssid);
      if (enc === 'nopass') {
        return `WIFI:T:nopass;S:${ssid};${hidden};`;
      }
      return `WIFI:S:${ssid};T:${enc};P:${escapeWifi(data.wifi.password)};${hidden};`;

    case 'vcard':
      if (!data.vcard) return ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Contact', 'END:VCARD'].join('\r\n');
      const vc = data.vcard;
      const firstName = escapeVCard(vc.firstName);
      const lastName = escapeVCard(vc.lastName);
      const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'Contact';

      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${lastName};${firstName};;;`,
        `FN:${fullName}`,
        vc.company ? `ORG:${escapeVCard(vc.company)}` : '',
        vc.title ? `TITLE:${escapeVCard(vc.title)}` : '',
        vc.phone ? `TEL;TYPE=CELL:${vc.phone.trim()}` : '',
        vc.email ? `EMAIL:${vc.email.trim()}` : '',
        vc.website
          ? `URL:${vc.website.startsWith('http') ? vc.website : `https://${vc.website}`}`
          : '',
        vc.city || vc.country
          ? `ADR:;;${escapeVCard(vc.street)};${escapeVCard(vc.city)};;;${escapeVCard(vc.country)}`
          : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\r\n');

    case 'whatsapp':
      if (!data.whatsapp) return 'https://wa.me/';
      const cleanPhone = data.whatsapp.phone.replace(/[^0-9]/g, '');
      const encodedMsg = encodeURIComponent(data.whatsapp.message || '');
      return `https://wa.me/${cleanPhone}${encodedMsg ? `?text=${encodedMsg}` : ''}`;

    case 'sms':
      if (!data.sms) return 'sms:';
      return `sms:${data.sms.phone || ''}?body=${encodeURIComponent(data.sms.message || '')}`;

    case 'email':
      if (!data.email) return 'mailto:';
      return `mailto:${data.email.email || ''}?subject=${encodeURIComponent(data.email.subject || '')}&body=${encodeURIComponent(data.email.body || '')}`;

    case 'crypto':
      if (!data.crypto) return '';
      const c = data.crypto;
      if (c.currency === 'BTC') {
        return `bitcoin:${c.address}${c.amount ? `?amount=${c.amount}` : ''}`;
      } else if (c.currency === 'ETH') {
        const weiVal = c.amount ? ethToWei(c.amount) : '';
        return `ethereum:${c.address}${weiVal ? `?value=${weiVal}` : ''}`;
      } else {
        return `solana:${c.address}${c.amount ? `?amount=${c.amount}` : ''}`;
      }

    case 'text':
    default:
      return data.text || 'Created with Strix QR (strixdevs.com)';
  }
}

export function normalizeHex(hex: string): string {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  return clean.padEnd(6, '0').slice(0, 6);
}

export function getLuminance(hex: string): number {
  if (!hex || hex === 'transparent') return 1;
  const cleanHex = normalizeHex(hex);
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

export function getContrastRatio(hex1: string, hex2: string): number {
  try {
    if (!hex1 || !hex2) return 7;
    const effectiveBg = hex2 === 'transparent' ? '#ffffff' : hex2;
    const effectiveFg = hex1 === 'transparent' ? '#000000' : hex1;
    const l1 = getLuminance(effectiveFg);
    const l2 = getLuminance(effectiveBg);
    const brightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);
    return (brightest + 0.05) / (darkest + 0.05);
  } catch {
    return 7;
  }
}
