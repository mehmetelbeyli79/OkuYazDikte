import { useEffect } from 'react';
import { speak, stopSpeaking } from '../lib/speech';

/** Ekran açılınca yönergeyi sesli okur (ekran değişimi bir dokunuşla tetiklendiği için tarayıcı izin verir) */
export function useSpeakOnMount(text: string | undefined) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(() => void speak(text), 250);
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
    // yalnızca ilk açılışta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
