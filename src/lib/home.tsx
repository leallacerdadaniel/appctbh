import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, type ReactNode } from 'react';

import { splitUnit } from '@/lib/address-unit';
import { appApi, AppApiError } from '@/lib/app-api';
import { toBuilding, type Building } from '@/lib/building';
import { useAuth } from '@/lib/auth';
import { useSessionState } from '@/lib/session-state';
import type { CleaningVisit } from '@/lib/cleaning';
import type { Localized } from '@/lib/mock-data';

/**
 * The signed-in student's real data (apartment, contract, roommates, cleanings), loaded once from
 * the app-api "home" route and shared by every screen. Shapes match what the screens used with
 * the old demo data.
 */

/** Raw answer of the database function app_home_for. */
export type StudentDate = { date: string; time: string | null };

type HomeResponse = {
  student: { name: string; email: string };
  must_change_password: boolean;
  apartment: {
    title: string;
    location: string | null;
    address_complement: string | null;
    photo: string | null;
    /** Since 029 (27/11/2026). */
    photos?: unknown[];
    /** The listing's amenities, English words from the site (since 033, 2026-12-17). */
    amenities?: unknown[];
  };
  rental: {
    name: string | null;
    semester: string;
    start_date: string;
    end_date: string;
    cleaning_day: string | null;
    cleaning_frequency: string | null;
    cleaning_time: string | null;
    /** Usual day of the cleaning, 1 Monday to 6 Saturday (since 034, 2026-12-29): the team's choice, the habit, or a default. */
    cleaning_weekday?: number | null;
    currency: 'BRL' | 'EUR';
    contract_rent: number | null;
    has_contract: boolean;
  };
  tenant: { move_in_date: string | null; move_out_date: string | null; rent: number | null } | null;
  arrival?: StudentDate | null;
  departure?: StudentDate | null;
  /** Last day the app opens (stay end + 30 days), 2026-11-09. */
  accessUntil?: string | null;
  info: {
    unit_number?: string | null;
    wifi_name: string | null;
    wifi_password: string | null;
    trash_info?: { fr?: string; en?: string; photos?: { url: string }[]; where?: { fr?: string; en?: string } } | null;
    /** Portaria, access, laundry, gourmet space, shared spaces (read by src/lib/building.ts). */
    building_info?: unknown;
  } | null;
  roommates: string[];
  /** Who comes for the next dated cleaning (since 034; before, the apartment's cleaner); phone only when she agreed to share it. */
  cleaner?: { name: string; phone: string | null; photo: string | null } | null;
  cleanings: {
    id: string;
    date: string | null;
    /** Time set for this visit on the website ("10:00:00"); falls back to the contract's usual time. */
    time?: string | null;
    completed: boolean;
    /** No date set yet: when it would normally fall, from the contract's rhythm (since 034). In the past = overdue. */
    planned?: string | null;
    /** Who comes (or came) this time, once the team chose. */
    cleaner?: string | null;
    feedback_until: string | null;
    feedback: { rating: number; comment: string } | null;
  }[];
  /** Missing until the payments migration (20261029_app_payments.sql) is applied. */
  payments?: { month: string; paid: boolean }[];
  deposit?: { amount: number; currency: string; status: string; returned_date: string | null } | null;
};

/** pending = the student has not paid it yet; held = paid, kept by Chez Toi; returned = given back. */
export type Deposit = {
  amount: number;
  currency: 'BRL' | 'EUR';
  status: 'pending' | 'held' | 'returned';
  returnedDate: string | null;
};

export type Person = { firstName: string; fullName: string; initials: string };

export type CleaningFrequency = 'weekly' | 'biweekly' | 'monthly';

/** The site's words for the rental's cleaning rhythm; anything else (empty, a name typed by mistake) is unknown. */
export function cleaningFrequency(value: string | null | undefined): CleaningFrequency | null {
  switch (value?.trim().toLowerCase()) {
    case 'semanal':
      return 'weekly';
    case 'quinzenal':
      return 'biweekly';
    case 'mensal':
      return 'monthly';
    default:
      return null;
  }
}

export type Home = {
  student: Person & { email: string };
  apartment: {
    nickname: string;
    address: string;
    complement: string;
    mapsQuery: string;
    photoUrl: string | null;
    /** The apartment's photos from the site (up to 12, the public listing ones); empty while none. */
    photos: string[];
    wifiName: string | null;
    wifiPassword: string | null;
    /** Trash instructions from the admin (where the bins are, how to sort, photos); null when nothing was entered. */
    trash: { text: Localized; photos: string[]; where: Localized | null } | null;
    /** Portaria, door and gate codes, laundry, gourmet space and amenities; only what the apartment has. */
    building: Building;
  };
  contract: {
    semester: string;
    moveIn: string;
    moveOut: string;
    /** Real dates from the site's Chegada and Saída pages, once filled in. */
    arrival: StudentDate | null;
    departure: StudentDate | null;
    rent: number | null;
    currency: 'BRL' | 'EUR';
    hasDocument: boolean;
    /** How often the cleaner comes, from the site's rental ("mensal", "quinzenal", "semanal"); null when unknown. */
    cleaningFrequency: CleaningFrequency | null;
    /** Usual day of the cleaning, 1 Monday to 6 Saturday; missing in offline copies from before 2026-12-29. */
    cleaningWeekday?: number | null;
  };
  roommates: Person[];
  /** Who comes for the next cleaning with a date, once the team chose (it changes from one visit to the next). */
  cleaner: { name: string; phone: string | null; photoUrl: string | null } | null;
  /** Cleanings with a date, oldest first. */
  cleanings: CleaningVisit[];
  /**
   * Cleanings of the contract the team hasn't dated yet (the site creates them all at signing, the date comes later:
   * on 2026-11-27, 161 of the 164 cleanings of 2027/1 in production had none).
   */
  cleaningsToSchedule: number;
  /**
   * When the cleanings without a date would normally fall (2026-12-29), oldest first. Approximate: the team confirms the
   * day. A date before today means nobody set it in time. Missing in older offline copies.
   */
  plannedCleanings?: string[];
  /** Monthly rent status only (amounts never reach the app), oldest month first. */
  payments: { month: string; paid: boolean }[];
  deposit: Deposit | null;
  /** Last day the student can sign in (end of stay + 30 days, to download documents); null without a stay. */
  accessUntil: string | null;
};

export function person(name: string): Person {
  const parts = name.trim().split(/\s+/);
  const initials = ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  return { firstName: parts[0] ?? '', fullName: name.trim(), initials };
}

/** If only one language was filled in, it is shown in both. */
function toTrash(raw: NonNullable<HomeResponse['info']>['trash_info']): Home['apartment']['trash'] {
  const fr = raw?.fr?.trim() ?? '';
  const en = raw?.en?.trim() ?? '';
  const photos = (raw?.photos ?? []).map((p) => p.url).filter(Boolean);
  // Where the bins are (2026-11-27: "o local do lixo"), a short line shown in Maison.
  const whereFr = raw?.where?.fr?.trim() ?? '';
  const whereEn = raw?.where?.en?.trim() ?? '';
  const where = whereFr || whereEn ? { fr: whereFr || whereEn, en: whereEn || whereFr } : null;
  if (!fr && !en && !photos.length && !where) return null;
  return { text: { fr: fr || en, en: en || fr }, photos, where };
}

function toHome(r: HomeResponse): Home {
  const location = r.apartment.location?.trim() ?? '';
  // Apartment number from the panel (Informações dos aptos) first, then the site's address complement; without
  // either, the number the site wrote inside the address (taken out of it, so it isn't shown twice).
  const filled = [r.info?.unit_number?.trim(), r.apartment.address_complement?.trim()].filter(Boolean).join(', ');
  const inside = filled ? null : splitUnit(location);
  return {
    student: { ...person(r.student.name), email: r.student.email },
    apartment: {
      nickname: r.apartment.title,
      address: inside?.unit ? inside.address : location,
      complement: filled || inside?.unit || '',
      mapsQuery: location,
      photoUrl: r.apartment.photo,
      photos: (r.apartment.photos ?? []).filter((u): u is string => typeof u === 'string' && /^https:\/\//.test(u)),
      wifiName: r.info?.wifi_name || null,
      wifiPassword: r.info?.wifi_password || null,
      trash: toTrash(r.info?.trash_info),
      building: toBuilding(r.info?.building_info, r.apartment.amenities),
    },
    contract: {
      semester: r.rental.semester,
      moveIn: r.tenant?.move_in_date ?? r.rental.start_date,
      moveOut: r.tenant?.move_out_date ?? r.rental.end_date,
      arrival: r.arrival ?? null,
      departure: r.departure ?? null,
      rent: r.rental.contract_rent ?? null,
      currency: r.rental.currency,
      hasDocument: r.rental.has_contract,
      cleaningFrequency: cleaningFrequency(r.rental.cleaning_frequency),
      cleaningWeekday: r.rental.cleaning_weekday ?? null,
    },
    roommates: r.roommates.map(person),
    cleaner: r.cleaner?.name ? { name: r.cleaner.name.trim(), phone: r.cleaner.phone, photoUrl: r.cleaner.photo } : null,
    cleanings: r.cleanings
      .filter((c): c is HomeResponse['cleanings'][number] & { date: string } => !!c.date)
      .map((c) => ({
        id: c.id,
        date: c.date,
        time: (c.time ?? r.rental.cleaning_time)?.slice(0, 5) ?? '',
        status: c.completed ? 'done' : 'scheduled',
        cleaner: c.cleaner?.trim() || null,
        feedbackUntil: c.feedback_until ?? undefined,
        feedback: c.feedback,
      })),
    cleaningsToSchedule: r.cleanings.filter((c) => !c.date && !c.completed).length,
    plannedCleanings: r.cleanings.flatMap((c) => (!c.date && !c.completed && c.planned ? [c.planned] : [])).sort(),
    payments: r.payments ?? [],
    deposit: r.deposit
      ? {
          amount: r.deposit.amount,
          currency: r.deposit.currency === 'EUR' ? 'EUR' : 'BRL',
          status: r.deposit.status === 'returned' ? 'returned' : r.deposit.status === 'pending' ? 'pending' : 'held',
          returnedDate: r.deposit.returned_date,
        }
      : null,
    accessUntil: r.accessUntil ?? null,
  };
}

type HomeState =
  | { status: 'loading' }
  /** `savedAt`: shown from the copy kept on the phone (no connection), with the time it was saved. */
  | { status: 'ready'; home: Home; savedAt?: string }
  | { status: 'noRental' }
  | { status: 'error' };

/**
 * reload shows the loading screen again; refresh swaps the data in place (after a save, or pull-to-refresh)
 * and resolves when done. A failed refresh keeps the data already on screen.
 */
const HomeContext = createContext<{ state: HomeState; reload: () => void; refresh: () => Promise<void> } | null>(
  null,
);

/**
 * Works offline (owner, 2026-11-08: arriving without a Brazilian SIM): the last data that loaded is kept on
 * the phone, tied to the session, and used when the server can't be reached.
 */
const CACHE_KEY = 'ctbh.home.cache.v1';
type Cached = { session: string; savedAt: string; data: HomeResponse };
const sessionOf = (token: string) => token.slice(-24);

async function readCache(token: string): Promise<Cached | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const cached = raw ? (JSON.parse(raw) as Cached) : null;
    return cached && cached.session === sessionOf(token) ? cached : null;
  } catch {
    return null;
  }
}

const LOADING: HomeState = { status: 'loading' };
/** How long the opening waits for the server before showing the offline copy, when there is one. */
const SLOW_MS = 4000;

export function HomeProvider({ children }: { children: ReactNode }) {
  const { token, signOut } = useAuth();
  // Emptied on sign-out; answers for another session are dropped (lib/session-state.ts).
  const { state, setState, isCurrent } = useSessionState<HomeState>(token, LOADING);

  const load = useCallback(() => {
    if (!token) return Promise.resolve();
    // Slow network at launch: after a few seconds without an answer, open on the offline copy (with its date)
    // while the request goes on, instead of holding the student on the opening until it times out.
    const slow = setTimeout(async () => {
      const cached = await readCache(token);
      if (!cached || !isCurrent(token)) return;
      setState((s) =>
        s.status === 'loading' ? { status: 'ready', home: toHome(cached.data), savedAt: cached.savedAt } : s,
      );
    }, SLOW_MS);
    return appApi<HomeResponse>('home', { token })
      .then((r) => {
        clearTimeout(slow);
        if (!isCurrent(token)) return;
        setState({ status: 'ready', home: toHome(r) });
        const cached: Cached = { session: sessionOf(token), savedAt: new Date().toISOString(), data: r };
        AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cached)).catch(() => {});
      })
      .catch(async (e) => {
        clearTimeout(slow);
        if (!isCurrent(token)) return;
        const code = e instanceof AppApiError ? e.code : 'server';
        // The server no longer accepts this session: leave quietly (no server logout, see lib/auth.tsx).
        if (code === 'unauthorized') return signOut('expired');
        if (code === 'accessEnded') return signOut('accessEnded');
        if (code === 'noRental') return setState({ status: 'noRental' });
        // A refresh that fails (no network) must not swap the app for the error gate.
        const cached = await readCache(token);
        if (!isCurrent(token)) return;
        setState((s) =>
          s.status === 'ready' ? s : cached ? { status: 'ready', home: toHome(cached.data), savedAt: cached.savedAt } : { status: 'error' },
        );
      });
    // signOut changes identity on every render of AuthProvider; the token is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  function reload() {
    setState(LOADING);
    load();
  }

  return <HomeContext.Provider value={{ state, reload, refresh: load }}>{children}</HomeContext.Provider>;
}

export function useHomeState() {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error('useHomeState must be used inside HomeProvider');
  return ctx;
}

/** Only for screens behind the home gate in _layout.tsx (data is always loaded there). */
export function useHome(): Home {
  const { state } = useHomeState();
  if (state.status !== 'ready') throw new Error('useHome used before the student data loaded');
  return state.home;
}
