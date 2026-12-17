import { hasBuilding, localized, toBuilding } from '../building';

describe('toBuilding', () => {
  it('reads the panel and the listing together', () => {
    const b = toBuilding(
      {
        portaria: { type: 'hours', from: '07:00', until: '22:00', packages: true },
        portaria_whatsapp: '+55 31 90000-0000',
        access: { door: 'code', door_code: ' 4821# ', gate_code: '1357', how: { fr: 'Tapez le code puis #.' } },
        laundry: { where: 'building', how: { en: 'Basement, 8 AM to 10 PM.' } },
        amenities: ['bike', 'elevator', 'spa'],
      },
      ['Pool', 'Wi-Fi', 'Air Conditioning', 'Gym', 'Laundry'],
    );
    expect(b.portaria).toEqual({ type: 'hours', from: '07:00', until: '22:00', packages: true, whatsapp: '5531900000000' });
    expect(b.access).toEqual({
      door: 'code',
      doorCode: '4821#',
      gateCode: '1357',
      how: { fr: 'Tapez le code puis #.', en: 'Tapez le code puis #.' },
    });
    expect(b.laundry).toEqual({
      where: 'building',
      how: { fr: 'Basement, 8 AM to 10 PM.', en: 'Basement, 8 AM to 10 PM.' },
    });
    // Listing (pool, gym) and panel (elevator, bike) in the app's order; unknown words are dropped.
    expect(b.amenities).toEqual(['elevator', 'pool', 'gym', 'bike']);
    expect(b.inApartment).toEqual(['ac']);
    expect(hasBuilding(b)).toBe(true);
  });

  it('reads how to use the shared spaces, even with no amenity ticked', () => {
    const b = toBuilding({ amenities_how: { fr: 'Sauna : réservez à la portaria.', en: '' } }, []);
    expect(b.amenitiesHow).toEqual({ fr: 'Sauna : réservez à la portaria.', en: 'Sauna : réservez à la portaria.' });
    expect(hasBuilding(b)).toBe(true);
  });

  it('shows nothing the team has not filled in', () => {
    const b = toBuilding({}, []);
    expect(b).toEqual({
      portaria: null,
      access: null,
      laundry: null,
      gourmet: null,
      amenities: [],
      amenitiesHow: null,
      inApartment: [],
    });
    expect(hasBuilding(b)).toBe(false);
    expect(hasBuilding(toBuilding(null, undefined))).toBe(false);
  });

  it('keeps hours only for a desk with opening hours, and no WhatsApp without a desk', () => {
    expect(toBuilding({ portaria: { type: 'h24', from: '07:00' } }, []).portaria?.from).toBeNull();
    expect(toBuilding({ portaria: { type: 'hours', from: '7h' } }, []).portaria?.from).toBeNull();
    expect(toBuilding({ portaria: { type: 'none' }, portaria_whatsapp: '5531999990000' }, []).portaria?.whatsapp).toBeNull();
    expect(toBuilding({ portaria: { type: 'lobby' } }, []).portaria).toBeNull();
  });

  it('never shows a door code for a door with a key', () => {
    expect(toBuilding({ access: { door: 'key', door_code: '1234' } }, []).access?.doorCode).toBeNull();
    // Outside the stay the server leaves the codes out: the lock is still known.
    expect(toBuilding({ access: { door: 'code' } }, []).access).toEqual({
      door: 'code',
      doorCode: null,
      gateCode: null,
      how: null,
    });
  });

  it('tells the bookable gourmet space from the one booked with the building', () => {
    expect(toBuilding({ gourmet: { name: { fr: 'Espace gourmet' }, capacity: 10 } }, []).gourmet).toEqual({
      bookable: true,
      name: { fr: 'Espace gourmet', en: 'Espace gourmet' },
      how: null,
    });
    expect(toBuilding({ gourmet_building: { how: { fr: 'Réserver avec le syndic.', en: 'Book with the manager.' } } }, []).gourmet).toEqual({
      bookable: false,
      name: null,
      how: { fr: 'Réserver avec le syndic.', en: 'Book with the manager.' },
    });
  });
});

describe('localized', () => {
  it('fills the missing language and ignores blanks', () => {
    expect(localized({ fr: '  ', en: 'Hi' })).toEqual({ fr: 'Hi', en: 'Hi' });
    expect(localized({ fr: '', en: '' })).toBeNull();
    expect(localized('text')).toBeNull();
  });
});
