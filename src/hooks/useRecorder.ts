import { useCallback, useEffect, useRef, useState } from 'react';

export const recorderSupported = () =>
  typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && window.isSecureContext;

function pickMime(): string | undefined {
  const opts = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return opts.find((m) => MediaRecorder.isTypeSupported?.(m));
}

/** Tek seferde bir kayıt; en fazla maxMs sürer. Yalnızca kullanıcı dokunuşuyla başlatılmalıdır. */
export function useRecorder(maxMs = 4000) {
  const [active, setActive] = useState<string | null>(null);
  const [error, setError] = useState('');
  const ref = useRef<{ rec: MediaRecorder; stream: MediaStream; timer: ReturnType<typeof setTimeout> } | null>(null);

  const stop = useCallback(() => {
    const r = ref.current;
    if (!r) return;
    clearTimeout(r.timer);
    if (r.rec.state !== 'inactive') r.rec.stop();
  }, []);

  useEffect(() => () => {
    const r = ref.current;
    if (r) {
      clearTimeout(r.timer);
      r.stream.getTracks().forEach((t) => t.stop());
    }
  }, []);

  const start = useCallback(
    async (id: string, onDone: (blob: Blob) => void) => {
      setError('');
      if (ref.current) stop();
      if (!recorderSupported()) {
        setError('Bu tarayıcıda ses kaydı yapılamıyor (güvenli bağlantı / MediaRecorder gerekir). "Dosya" düğmesiyle hazır ses dosyası yükleyebilirsiniz.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        const mime = pickMime();
        const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        const chunks: Blob[] = [];
        rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        rec.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          ref.current = null;
          setActive(null);
          const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' });
          if (blob.size > 0) onDone(blob);
        };
        rec.start();
        ref.current = { rec, stream, timer: setTimeout(() => rec.state !== 'inactive' && rec.stop(), maxMs) };
        setActive(id);
      } catch (err) {
        const name = (err as { name?: string })?.name;
        setError(name === 'NotAllowedError' ? 'Mikrofon izni verilmedi. Adres çubuğundaki simgeden izin verebilirsiniz.' : 'Mikrofon açılamadı.');
        setActive(null);
      }
    },
    [maxMs, stop],
  );

  return { active, error, start, stop };
}
