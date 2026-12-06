import { Volume2 } from 'lucide-react';
import { speak } from '../lib/speech';

interface Props {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  rateFactor?: number;
}

const SIZES = { sm: 'h-10 w-10', md: 'h-14 w-14', lg: 'h-20 w-20' };
const ICON = { sm: 20, md: 28, lg: 40 };

/** Okuma bilmeyen çocuk için her yönergenin yanındaki "dinle" düğmesi */
export function SpeakButton({ text, label = 'Dinle', size = 'md', className = '', rateFactor }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        void speak(text, { rateFactor });
      }}
      className={`${SIZES[size]} shrink-0 rounded-full bg-sky-500 text-white shadow-[0_4px_0_#0369a1] grid place-items-center active:translate-y-1 active:shadow-none transition ${className}`}
    >
      <Volume2 size={ICON[size]} strokeWidth={2.5} />
    </button>
  );
}
