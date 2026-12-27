import { useState } from 'react';
import { navigate, useHashRoute } from './hooks/useHashRoute';
import { BadgeToast } from './components/BadgeToast';
import { ParentGate } from './components/ParentGate';
import { RankUpModal } from './components/RankUpModal';
import { Home } from './modules/Home';
import { LetterPicker } from './modules/LetterPicker';
import { Workshop } from './modules/Workshop';
import { WordSentence } from './modules/WordSentence';
import { ReadAloud } from './modules/ReadAloud';
import { Dictation } from './modules/Dictation';
import { Badges } from './modules/Badges';
import { Settings } from './modules/Settings';
import { Games } from './modules/Games';
import { VoiceStudio } from './modules/VoiceStudio';
import { StarWorkshop } from './modules/StarWorkshop';
import { ReadingCenter } from './modules/ReadingCenter';
import { WeakWordBank } from './modules/WeakWordBank';
import { PrintWorksheet } from './modules/PrintWorksheet';
import { Bilsem } from './modules/Bilsem';
import { ChessSchool } from './modules/ChessSchool';

export function App() {
  const route = useHashRoute();
  // Ayarlar ve Ses Stüdyosu oturum başına bir kez "büyük kapısı" ile açılır
  const [parentOk, setParentOk] = useState(false);

  let screen;
  switch (route) {
    case 'harfler':
      screen = <LetterPicker />;
      break;
    case 'atolye':
      screen = <Workshop />;
      break;
    case 'kelimeler':
      screen = <WordSentence />;
      break;
    case 'okuma':
      screen = <ReadAloud />;
      break;
    case 'dikte':
      screen = <Dictation />;
      break;
    case 'oyunlar':
      screen = <Games kind="okuma" />;
      break;
    case 'zeka':
      screen = <Games kind="zeka" />;
      break;
    case 'hikaye':
      screen = <ReadingCenter />;
      break;
    case 'kumbara':
      screen = <WeakWordBank />;
      break;
    case 'yazdir':
      screen = <PrintWorksheet />;
      break;
    case 'garaj':
      screen = <StarWorkshop />;
      break;
    case 'studyo':
      screen = parentOk ? <VoiceStudio /> : <ParentGate onPass={() => setParentOk(true)} onCancel={() => navigate('home')} />;
      break;
    case 'satranc':
      screen = <ChessSchool />;
      break;
    case 'bilsem':
      screen = <Bilsem />;
      break;
    case 'rozetler':
      screen = <Badges />;
      break;
    case 'ayarlar':
      screen = parentOk ? <Settings /> : <ParentGate onPass={() => setParentOk(true)} onCancel={() => navigate('home')} />;
      break;
    default:
      screen = <Home />;
  }

  return (
    <div className="min-h-full">
      {/* key: ekran değişince bileşen sıfırdan başlar */}
      <main key={route}>{screen}</main>
      <BadgeToast />
      <RankUpModal />
    </div>
  );
}
