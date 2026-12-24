import { useEffect, useState } from 'react';
import { QrCode, Smartphone, Copy, Check, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import QRCodeBox from './QRCodeBox';

export function useLanUrl(path = '/admin/login') {
  const [url, setUrl] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/network-info')
      .then((info) => {
        if (!active) return;
        const isLocal =
          window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const host = isLocal && info?.lanIp ? info.lanIp : window.location.hostname;
        const port = window.location.port || info?.clientPort || '';
        const portSuffix = port && port !== '80' && port !== '443' ? `:${port}` : '';
        setUrl(`${window.location.protocol}//${host}${portSuffix}${path}`);
      })
      .catch(() => {
        if (active) setUrl(`${window.location.origin}${path}`);
      });

    return () => {
      active = false;
    };
  }, [path]);

  return url;
}

export function AdminPhoneQrCard({ path = '/admin/login' }) {
  const adminUrl = useLanUrl(path);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!adminUrl) return;
    try {
      await navigator.clipboard.writeText(adminUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors on non-HTTPS LAN origins
    }
  };

  return (
    <section className="festive-card rounded-3xl p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-amber-300" />
          Open Admin on Phone
        </h2>
        <span className="text-xs px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 font-semibold">
          Same Wi-Fi
        </span>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
        <div className="shrink-0">
          <QRCodeBox url={adminUrl} size={156} />
        </div>
        <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left lg:text-center xl:text-left">
          <p className="text-xs text-emerald-200/80 leading-relaxed">
            Scan with your phone camera to open the Admin Sign In page on your mobile browser.
          </p>
          {adminUrl && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-800/80">
              <code className="text-xs text-amber-200 font-mono truncate">{adminUrl}</code>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-100 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AdminPhoneQrModal({ open, onClose, path = '/admin/login' }) {
  const adminUrl = useLanUrl(path);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!adminUrl) return;
    try {
      await navigator.clipboard.writeText(adminUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors on non-HTTPS LAN origins
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm festive-card rounded-3xl p-6 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR modal"
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-200 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-4">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center mb-2.5">
            <QrCode className="w-6 h-6 text-amber-300" />
          </div>
          <h2 className="font-display text-xl font-bold text-white">Admin Login on Phone</h2>
          <p className="text-xs text-emerald-200/80 mt-1">
            Scan with your phone camera on the same Wi-Fi to open the Admin Sign In page.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3.5">
          <QRCodeBox url={adminUrl} size={210} />

          {adminUrl && (
            <div className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-800/80">
              <code className="text-xs text-amber-200 font-mono truncate">{adminUrl}</code>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-100 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
