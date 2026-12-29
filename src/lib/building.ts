import type { Localized } from '@/lib/mock-data';

/**
 * The building of the student's apartment (033, 2026-12-17: "tem aptos que têm lavanderia no prédio, uns têm espaço
 * gourmet ou não, uns têm portaria online, outros presencial"). One place for each fact:
 * - the site's listing (`apartments.amenities`, English words) owns pool, gym, sauna, balcony and air conditioning;
 * - the team fills the rest in the panel (Informações dos aptos), in `app_apartment_info.building_info`.
 * Both arrive through app_home_for; this file reads them and keeps only what the apartment has.
 */

export type PortariaType = 'h24' | 'hours' | 'remote' | 'none';
export type LaundryPlace = 'apartment' | 'building' | 'both' | 'none';
/** Shared spaces of the building, in the order the app lists them. */
export const AMENITIES = [
  'elevator',
  'pool',
  'gym',
  'sauna',
  'rooftop',
  'bbq',
  'party_room',
  'coworking',
  'bike',
  'parking',
] as const;
export type Amenity = (typeof AMENITIES)[number];
export type ApartmentFeature = 'ac' | 'balcony';
/** Where smoking is allowed (never inside the apartment: house rule). */
export type SmokingPlace = 'street' | 'building' | 'balcony';
export type GuestRule = 'free' | 'register';
export type CleaningProducts = 'provided' | 'residents';
export type CleaningEntry = 'key' | 'someone_home' | 'portaria';

export type Building = {
  /** null: the team hasn't said yet. */
  portaria: {
    type: PortariaType;
    /** "07:00" / "22:00" when the desk has opening hours. */
    from: string | null;
    until: string | null;
    /** Whether the desk takes parcels; null when unknown. */
    packages: boolean | null;
    /** WhatsApp of the desk, digits with the country code. */
    whatsapp: string | null;
  } | null;
  access: {
    /** 'code': electronic lock on the apartment door. */
    door: 'key' | 'code' | null;
    /** Only from a week before move-in to move-out (the server leaves them out otherwise). */
    doorCode: string | null;
    gateCode: string | null;
    how: Localized | null;
  } | null;
  laundry: { where: LaundryPlace; how: Localized | null } | null;
  /** bookable: booked in the app (Séjour › Demander); otherwise with the building. */
  gourmet: { bookable: boolean; name: Localized | null; how: Localized | null } | null;
  amenities: Amenity[];
  /** How to use the shared spaces (booking, key, hours), from the panel (2026-12-17). */
  amenitiesHow: Localized | null;
  inApartment: ApartmentFeature[];
  /** The building's own rules from the panel (2026-12-17); null when the team wrote none. */
  rules: {
    smoking: SmokingPlace | null;
    /** The building's quiet hours, "22:00" / "08:00" (may cross midnight). */
    quietFrom: string | null;
    quietUntil: string | null;
    guests: GuestRule | null;
    how: Localized | null;
  } | null;
  /** How the cleaning works here (2026-12-17); rhythm, day and time come from the rental. */
  cleaning: { products: CleaningProducts | null; entry: CleaningEntry | null; how: Localized | null } | null;
};

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null);
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const oneOf = <T extends string>(values: readonly T[], v: unknown): T | null =>
  (values as readonly string[]).includes(str(v)) ? (str(v) as T) : null;

/** {fr, en} from the panel; one language alone is shown in both, nothing at all is null. */
export function localized(v: unknown): Localized | null {
  const o = obj(v);
  const fr = str(o?.fr);
  const en = str(o?.en);
  return fr || en ? { fr: fr || en, en: en || fr } : null;
}

/** The listing's English amenity words the app shows (anything else stays on the site). */
const FROM_LISTING: Record<string, Amenity | ApartmentFeature> = {
  pool: 'pool',
  gym: 'gym',
  sauna: 'sauna',
  balcony: 'balcony',
  'air conditioning': 'ac',
  ac: 'ac',
};

export function toBuilding(buildingInfo: unknown, listingAmenities: unknown): Building {
  const b = obj(buildingInfo) ?? {};
  const listing = new Set(
    (Array.isArray(listingAmenities) ? listingAmenities : [])
      .map((a) => FROM_LISTING[str(a).toLowerCase()])
      .filter(Boolean),
  );

  const p = obj(b.portaria);
  const type = str(p?.type) as PortariaType;
  const whatsapp = str(b.portaria_whatsapp).replace(/\D/g, '');
  const portaria = (['h24', 'hours', 'remote', 'none'] as const).includes(type as PortariaType)
    ? {
        type,
        from: type === 'hours' && HHMM.test(str(p?.from)) ? str(p?.from) : null,
        until: type === 'hours' && HHMM.test(str(p?.until)) ? str(p?.until) : null,
        packages: typeof p?.packages === 'boolean' ? p.packages : null,
        // Nobody to write to when there is no desk.
        whatsapp: type !== 'none' && whatsapp.length >= 12 ? whatsapp : null,
      }
    : null;

  const a = obj(b.access);
  const door: 'key' | 'code' | null = a?.door === 'key' || a?.door === 'code' ? a.door : null;
  const doorCode = door === 'code' ? str(a?.door_code) || null : null;
  const gateCode = str(a?.gate_code) || null;
  const how = localized(a?.how);
  const access = door || gateCode || how ? { door, doorCode, gateCode, how } : null;

  const l = obj(b.laundry);
  const where = str(l?.where) as LaundryPlace;
  const laundry = (['apartment', 'building', 'both', 'none'] as const).includes(where)
    ? { where, how: localized(l?.how) }
    : null;

  const inApp = obj(b.gourmet);
  const withBuilding = obj(b.gourmet_building);
  const gourmet = inApp
    ? { bookable: true, name: localized(inApp.name), how: null }
    : withBuilding
      ? { bookable: false, name: localized(withBuilding.name), how: localized(withBuilding.how) }
      : null;

  const extras = new Set(Array.isArray(b.amenities) ? b.amenities.map(str) : []);
  const amenities = AMENITIES.filter((x) => listing.has(x) || extras.has(x));
  const inApartment = (['ac', 'balcony'] as const).filter((x) => listing.has(x));

  const r = obj(b.rules);
  const quietFrom = str(r?.quiet_from);
  const quietUntil = str(r?.quiet_until);
  const quiet = HHMM.test(quietFrom) && HHMM.test(quietUntil) && quietFrom !== quietUntil;
  const smoking = oneOf(['street', 'building', 'balcony'] as const, r?.smoking);
  const guests = oneOf(['free', 'register'] as const, r?.guests);
  const rulesHow = localized(r?.how);
  const rules =
    smoking || quiet || guests || rulesHow
      ? { smoking, quietFrom: quiet ? quietFrom : null, quietUntil: quiet ? quietUntil : null, guests, how: rulesHow }
      : null;

  const c = obj(b.cleaning);
  const products = oneOf(['provided', 'residents'] as const, c?.products);
  const entry = oneOf(['key', 'someone_home', 'portaria'] as const, c?.entry);
  const cleaningHow = localized(c?.how);
  const cleaning = products || entry || cleaningHow ? { products, entry, how: cleaningHow } : null;

  return {
    portaria,
    access,
    laundry,
    gourmet,
    amenities,
    amenitiesHow: localized(b.amenities_how),
    inApartment,
    rules,
    cleaning,
  };
}

/** Whether Maison has anything to show about the building. */
export function hasBuilding(b: Building) {
  return !!(
    b.portaria ||
    b.access?.how ||
    b.laundry ||
    b.gourmet ||
    b.amenities.length ||
    b.amenitiesHow ||
    b.inApartment.length ||
    b.rules
  );
}
