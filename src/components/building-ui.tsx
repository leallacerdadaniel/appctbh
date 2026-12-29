import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { ListGroup, ListRow } from '@/components/list';
import { AppText, Card, PressableScale } from '@/components/ui';
import { TapTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import type { Amenity, ApartmentFeature, Building } from '@/lib/building';
import { formatTime } from '@/lib/format';

/** Icons of the shared spaces and apartment features (the rest get a check). */
export const AMENITY_ICON: Partial<Record<Amenity | ApartmentFeature, IconName>> = {
  elevator: 'apartment',
  pool: 'sparkles',
  gym: 'gym',
  bbq: 'grill',
  party_room: 'party',
  coworking: 'laptop',
  parking: 'car',
  ac: 'season',
  balcony: 'sofa',
};

/** The front desk in one line: "Ouverte de 7h00 à 22h00", "Ouverte 24h/24", "Pas de portaria"; null when unknown. */
export function usePortariaLabel(portaria: Building['portaria']) {
  const { t, lang } = useI18n();
  if (!portaria) return null;
  const b = t.apartment.building;
  if (portaria.type === 'hours' && portaria.from && portaria.until) {
    return b.portariaHours(formatTime(portaria.from, lang), formatTime(portaria.until, lang));
  }
  return b.portariaType[portaria.type];
}

/**
 * The building's own rules (2026-12-17): where smoking is allowed, its quiet hours, guests and the rest the team wrote.
 * Shown in L'immeuble and on the house rules screen; nothing when the team wrote none.
 */
export function BuildingRules({ rules }: { rules: Building['rules'] }) {
  const { t, lang } = useI18n();
  if (!rules) return null;
  const b = t.apartment.building;
  const hasRows = rules.smoking || rules.quietFrom || rules.guests;
  return (
    <>
      {hasRows && (
        <Card style={styles.listCard}>
          <ListGroup inset>
            {rules.smoking && <ListRow icon="noSmoking" title={b.smoking[rules.smoking]} />}
            {rules.quietFrom && rules.quietUntil && (
              <ListRow icon="moon" title={b.quiet(formatTime(rules.quietFrom, lang), formatTime(rules.quietUntil, lang))} />
            )}
            {rules.guests && <ListRow icon="people" title={b.guests[rules.guests]} />}
          </ListGroup>
        </Card>
      )}
      {rules.how && (
        <Card>
          <AppText>{rules.how[lang]}</AppText>
        </Card>
      )}
    </>
  );
}

/** A door or gate code hidden behind dots, with show and copy (like the Wi‑Fi password). */
export function CodeRow({ title, code, onCopy }: { title: string; code: string; onCopy: (code: string) => void }) {
  const theme = useTheme();
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  return (
    <ListRow
      icon="lock"
      title={title}
      subtitle={shown ? code : '••••••'}
      accessory={
        <View style={styles.inline}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={shown ? t.apartment.hide : t.apartment.show}
            onPress={() => setShown((v) => !v)}
            style={styles.iconButton}>
            <Icon name={shown ? 'hide' : 'show'} size={18} color={theme.textSecondary} />
          </PressableScale>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t.apartment.building.copyCode}
            onPress={() => onCopy(code)}
            style={styles.iconButton}>
            <Icon name="copy" size={18} color={theme.textSecondary} />
          </PressableScale>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  listCard: { paddingVertical: 0 },
  inline: { flexDirection: 'row' },
  iconButton: {
    width: TapTarget,
    height: TapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
});
