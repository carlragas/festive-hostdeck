import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QRCodeBox({ url, size = 156 }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!url) return;
    let active = true;
    QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: {
        dark: '#081c15',
        light: '#fdfbf7',
      },
    })
      .then((src) => {
        if (active) setDataUrl(src);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl bg-white/10 animate-pulse"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`Join link QR code for ${url}`}
      width={size}
      height={size}
      className="rounded-2xl border-4 border-amber-300/70 shadow-lg bg-white"
    />
  );
}
