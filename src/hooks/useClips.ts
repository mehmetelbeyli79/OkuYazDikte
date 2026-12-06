import { useEffect, useState } from 'react';
import { onClipsChanged } from '../lib/audioStore';

/** Ses kayıtları değişince bileşeni yeniden çizer */
export function useClipsVersion(): number {
  const [v, setV] = useState(0);
  useEffect(() => onClipsChanged(() => setV((n) => n + 1)), []);
  return v;
}
