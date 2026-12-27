import { useEffect, useState } from 'react';

export type Route = 'home' | 'harfler' | 'atolye' | 'kelimeler' | 'okuma' | 'dikte' | 'oyunlar' | 'rozetler' | 'ayarlar' | 'studyo' | 'garaj' | 'hikaye' | 'kumbara' | 'yazdir' | 'bilsem' | 'satranc' | 'zeka';
const ROUTES: Route[] = ['home', 'harfler', 'atolye', 'kelimeler', 'okuma', 'dikte', 'oyunlar', 'rozetler', 'ayarlar', 'studyo', 'garaj', 'hikaye', 'kumbara', 'yazdir', 'bilsem', 'satranc', 'zeka'];

const parse = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return ROUTES.includes(h) ? h : 'home';
};

/** Hash tabanlı basit yönlendirme: Android geri tuşu ve tarayıcı geri düğmesiyle uyumlu */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function navigate(route: Route) {
  window.location.hash = route === 'home' ? '/' : `/${route}`;
}
