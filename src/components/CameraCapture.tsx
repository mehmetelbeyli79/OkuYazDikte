import { Camera, ImageUp, Video, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

interface Props {
  onImage: (img: Blob) => void;
}

function cameraErrorMessage(err: unknown): string {
  const name = (err as { name?: string })?.name;
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Kamera izni verilmedi. Tarayıcının adres çubuğundaki kamera simgesinden izin verebilir ya da "Dosyadan yükle" ile devam edebilirsiniz.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'Bu cihazda kamera bulunamadı. Defterin fotoğrafını telefonla çekip "Dosyadan yükle" ile ekleyebilirsiniz.';
    case 'NotReadableError':
      return 'Kamera başka bir uygulama tarafından kullanılıyor. Diğer uygulamayı kapatıp tekrar deneyin.';
    default:
      return 'Kamera açılamadı. "Dosyadan yükle" seçeneğini kullanabilirsiniz.';
  }
}

const canUseWebcam = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && window.isSecureContext;

/**
 * Defter fotoğrafı alma.
 * - "Fotoğraf çek": <input capture="environment"> → Android'de arka kamerayı doğrudan açar
 *   (masaüstünde dosya seçici açılır).
 * - "Bilgisayar kamerası": getUserMedia canlı önizleme (yalnızca kullanıcı dokununca başlar).
 * - "Dosyadan yükle": galeri / dosya.
 */
export function CameraCapture({ onImage }: Props) {
  const captureInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState('');
  const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setLive(false);
  };
  useEffect(() => stopStream, []);

  const openWebcam = async () => {
    setError('');
    if (!canUseWebcam()) {
      setError(
        window.isSecureContext
          ? 'Bu tarayıcı kamera erişimini desteklemiyor. "Dosyadan yükle" ile devam edebilirsiniz.'
          : 'Kamera yalnızca güvenli bağlantıda (https veya localhost) açılabilir. "Dosyadan yükle" ile devam edebilirsiniz.',
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setLive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      });
    } catch (err) {
      setError(cameraErrorMessage(err));
    }
  };

  const snap = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    c.toBlob((b) => {
      if (b) {
        stopStream();
        onImage(b);
      }
    }, 'image/jpeg', 0.9);
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError('Lütfen bir fotoğraf dosyası seçin.');
      return;
    }
    onImage(f);
  };

  if (live) {
    return (
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl bg-black">
          <video ref={videoRef} playsInline muted className="max-h-[60vh] w-full object-contain" />
          <div className="pointer-events-none absolute inset-6 rounded-2xl border-4 border-dashed border-white/70" />
          <p className="absolute inset-x-0 top-2 text-center text-lg font-bold text-white drop-shadow">Defteri çerçevenin içine yerleştir</p>
        </div>
        <div className="flex justify-center gap-3">
          <button onClick={stopStream} className="btn-secondary">
            <X /> Vazgeç
          </button>
          <button onClick={snap} className="btn-primary">
            <Camera /> Çek
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <button onClick={() => captureInput.current?.click()} className="btn-primary flex-col !py-6 text-2xl">
          <Camera size={44} />
          {isTouch ? 'Fotoğraf çek' : 'Fotoğraf çek / seç'}
        </button>
        {!isTouch && (
          <button onClick={openWebcam} className="btn-secondary flex-col !py-6 text-2xl">
            <Video size={44} /> Bilgisayar kamerası
          </button>
        )}
        <button onClick={() => fileInput.current?.click()} className="btn-secondary flex-col !py-6 text-2xl">
          <ImageUp size={44} /> Dosyadan yükle
        </button>
      </div>
      {error && <p className="rounded-2xl bg-amber-50 p-3 text-lg text-amber-800">{error}</p>}
      <input ref={captureInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onFile} />
    </div>
  );
}
