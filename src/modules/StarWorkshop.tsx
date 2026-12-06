import { Check, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TopBar } from '../components/TopBar';
import { DroneSprite, AstronautSprite, RaceCar, RocketSprite } from '../components/GameSprites';
import { useSpeakOnMount } from '../hooks/useSpeakOnMount';
import { navigate } from '../hooks/useHashRoute';
import { SHOP_ITEMS, SLOT_TITLES, equippedItem, type ShopItem, type ShopSlot } from '../data/shopItems';
import { confettiBurst } from '../lib/celebrate';
import { sfx } from '../lib/sfx';
import { speak } from '../lib/speech';

/**
 * YILDIZ ATÖLYESİ — oyunlarda kazanılan harcanabilir yıldızlarla araç görünümleri alınır.
 * Harcama yalnızca "harcanabilir yıldız" bakiyesinden düşer; toplam yıldız ve rütbe asla azalmaz.
 */

const INSTRUCTION =
  'Yıldız Atölyesine hoş geldin! Oyunlarda kazandığın yıldızlarla araba, drone ve roket görünümleri alabilirsin. Merak etme, harcadığın yıldızlar rütbenden düşmez.';

const SLOTS: ShopSlot[] = ['araba', 'drone', 'roket'];

export function StarWorkshop() {
  const { progress, buyItem, equipItem } = useApp();
  const { spendableStars, owned, equipped } = progress.game;
  useSpeakOnMount(INSTRUCTION);

  const onItem = (item: ShopItem) => {
    const isOwned = owned.includes(item.id);
    const isOn = equippedItem(item.slot, equipped).id === item.id;
    if (isOn) {
      void speak(`${item.name} zaten kullanılıyor.`);
      return;
    }
    if (isOwned) {
      sfx.correct();
      equipItem(item.id);
      void speak(`${item.name} seçildi! Oyunda bu görünümü kullanacaksın.`);
      return;
    }
    if (spendableStars < item.price) {
      sfx.wrong();
      void speak(`${item.name} için ${item.price} yıldız gerekiyor. ${item.price - spendableStars} yıldız daha topla!`);
      return;
    }
    if (buyItem(item.id)) {
      sfx.purchase();
      confettiBurst();
      void speak(`Tebrikler! ${item.name} artık senin!`, { pitch: 1.15 });
    }
  };

  return (
    <>
      <TopBar title="Yıldız Atölyesi" emoji="🛠️" instruction={INSTRUCTION} color="#ea580c" />
      <div className="page space-y-5">
        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-gradient-to-r from-amber-300 to-orange-300 p-4 shadow">
          <span className="text-5xl" aria-hidden>
            ⭐
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900/70">HARCANABİLİR YILDIZ</p>
            <p className="text-4xl font-bold text-amber-950" aria-live="polite">
              {spendableStars}
            </p>
          </div>
          <p className="max-w-xs rounded-2xl bg-white/70 px-3 py-2 text-sm text-amber-900">
            Toplam yıldızın (<b>{progress.stars}</b>) ve rütben hiç azalmaz. Oyunlarda bölüm geçtikçe bakiye artar.
          </p>
          <button onClick={() => navigate('oyunlar')} className="btn-secondary">
            🎮 Oyunlara git
          </button>
        </div>

        {SLOTS.map((slot) => (
          <section key={slot} className="card space-y-3">
            <h2 className="text-2xl font-bold text-slate-800">{SLOT_TITLES[slot]}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {SHOP_ITEMS.filter((i) => i.slot === slot).map((item) => {
                const isOwned = owned.includes(item.id);
                const isOn = equippedItem(slot, equipped).id === item.id;
                const afford = spendableStars >= item.price;
                return (
                  <button
                    key={item.id}
                    onClick={() => onItem(item)}
                    data-item={item.id}
                    className={`flex flex-col items-center gap-2 rounded-3xl p-3 text-center transition active:scale-[0.98] ${
                      isOn ? 'bg-emerald-50 ring-4 ring-emerald-400' : isOwned ? 'bg-white ring-2 ring-slate-200' : 'bg-slate-50 ring-2 ring-slate-200'
                    }`}
                    aria-label={`${item.name}. ${isOn ? 'Kullanılıyor' : isOwned ? 'Sahipsin, seçmek için dokun' : `${item.price} yıldız`}`}
                  >
                    <Preview item={item} />
                    <span className="text-lg font-bold text-slate-800">{item.name}</span>
                    <span className="text-sm text-slate-500">{item.desc}</span>
                    {isOn ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">
                        <Check size={18} /> Kullanılıyor
                      </span>
                    ) : isOwned ? (
                      <span className="rounded-full bg-sky-500 px-3 py-1 font-bold text-white">Seç</span>
                    ) : (
                      <span className={`flex items-center gap-1 rounded-full px-3 py-1 font-bold ${afford ? 'bg-amber-400 text-amber-950' : 'bg-slate-200 text-slate-500'}`}>
                        {!afford && <Lock size={16} />} ⭐ {item.price}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function Preview({ item }: { item: ShopItem }) {
  const box = 'grid h-32 w-full place-items-center rounded-2xl';
  switch (item.slot) {
    case 'araba':
      return (
        <span className={`${box} bg-slate-600`}>
          <RaceCar skin={item.skin} className="h-28 drop-shadow-lg" />
        </span>
      );
    case 'drone':
      return (
        <span className={`${box} bg-gradient-to-b from-sky-200 to-sky-100`}>
          <DroneSprite skin={item.skin} className="w-40 animate-float drop-shadow-lg" />
        </span>
      );
    case 'roket':
      return (
        <span className={`${box} grid-cols-2 gap-2 bg-gradient-to-b from-indigo-950 to-violet-800 px-6`}>
          <RocketSprite skin={item.skin} className="h-28 justify-self-end drop-shadow-xl" />
          <AstronautSprite skin={item.skin} className="h-20 justify-self-start drop-shadow-lg" />
        </span>
      );
  }
}
