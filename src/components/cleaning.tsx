import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ListGroup, ListRow } from '@/components/list';
import { Section } from '@/components/screen';
import { useToast } from '@/components/toast';
import { AppText, Button, Card, Chip } from '@/components/ui';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import {
  canRate,
  cleaningSupplies,
  daysUntil,
  formatLongDate,
  pastCleanings,
  plannedCleanings,
  upcomingCleanings,
  weekdayName,
  type CleaningVisit,
} from '@/lib/cleaning';
import { formatTime } from '@/lib/format';
import { useHome } from '@/lib/home';

/** Planned dates shown before "Voir les autres dates". */
const PLANNED_SHOWN = 4;

/** Upcoming / done visits in date order, with the next visit marked first. */
export function CleaningVisits() {
  const theme = useTheme();
  const { t, lang } = useI18n();
  const c = t.apartment.cleaning;
  const [tab, setTab] = useState<'upcoming' | 'done'>('upcoming');
  const [allPlanned, setAllPlanned] = useState(false);
  const { cleanings, cleaningsToSchedule, contract, plannedCleanings: plannedDates } = useHome();
  // Older offline copies (before 2026-11-27) don't carry the count.
  const toSchedule = cleaningsToSchedule ?? 0;
  const day = weekdayName(contract.cleaningWeekday, lang);
  const rhythm = contract.cleaningFrequency
    ? [c.frequency[contract.cleaningFrequency], day && c.usualDay(day)].filter(Boolean).join(', ')
    : null;

  const upcoming = upcomingCleanings(cleanings);
  const past = pastCleanings(cleanings);
  const visits = tab === 'upcoming' ? upcoming : past;
  const planned = plannedCleanings(plannedDates);
  const shown = allPlanned ? planned.dates : planned.dates.slice(0, PLANNED_SHOWN);
  const hasPlanned = tab === 'upcoming' && (planned.late || planned.dates.length > 0);
  // Cleanings past the last planned date: only a count.
  const uncounted = toSchedule - planned.dates.length - (planned.late ? 1 : 0);

  function when(v: CleaningVisit) {
    const n = daysUntil(v.date);
    return n === 0 ? c.today : n === 1 ? c.tomorrow : c.inDays(n);
  }

  return (
    <Card style={{ gap: Spacing.md }}>
      {rhythm && (
        <View style={styles.rhythm}>
          <Icon name="calendar" size={16} color={theme.textSecondary} />
          <AppText variant="callout" style={{ fontFamily: Fonts.bodyMedium }}>
            {rhythm}
          </AppText>
        </View>
      )}
      <View style={styles.tabs}>
        <Chip
          label={`${c.upcoming} · ${upcoming.length + toSchedule}`}
          selected={tab === 'upcoming'}
          onPress={() => setTab('upcoming')}
        />
        <Chip
          label={`${c.done} · ${past.length}`}
          selected={tab === 'done'}
          onPress={() => setTab('done')}
        />
      </View>

      {visits.length ? (
        <ListGroup inset>
          {visits.map((v, i) => {
            const open = canRate(v);
            const isNext = tab === 'upcoming' && i === 0;
            return (
              <ListRow
                key={v.date}
                icon={v.status === 'done' ? 'checkCircle' : 'clock'}
                title={capitalize(formatLongDate(v.date, lang))}
                subtitle={
                  [isNext && `${c.next} · ${when(v)}`, v.cleaner && t.cleaner.with(v.cleaner.split(' ')[0])]
                    .filter(Boolean)
                    .join(' · ') || undefined
                }
                subtitleColor={isNext ? theme.brand : undefined}
                value={v.time ? formatTime(v.time, lang) : undefined}
                onPress={open ? () => router.push({ pathname: '/apartment/feedback', params: { id: v.id } }) : undefined}
                accessibilityLabel={open ? `${c.rate} · ${formatLongDate(v.date, lang)}` : undefined}
                accessory={
                  v.feedback ? (
                    // Own rating, editable while the window is open.
                    <View style={styles.rated} accessibilityLabel={c.stars(v.feedback.rating)}>
                      <Icon name="star" size={13} color={theme.brand} />
                      <AppText variant="caption" style={{ fontFamily: Fonts.bodyMedium }}>
                        {v.feedback.rating}
                      </AppText>
                      {open && <Icon name="chevronRight" size={15} color={theme.textTertiary} />}
                    </View>
                  ) : open ? (
                    <AppText variant="caption" color={theme.brand} style={{ fontFamily: Fonts.bodyMedium }}>
                      {c.rate}
                    </AppText>
                  ) : v.status === 'done' ? (
                    <AppText variant="caption" color={theme.success} style={{ fontFamily: Fonts.bodyMedium }}>
                      {c.statusDone}
                    </AppText>
                  ) : undefined
                }
              />
            );
          })}
        </ListGroup>
      ) : hasPlanned ? null : (
        <AppText variant="callout" color={theme.textSecondary}>
          {tab === 'upcoming' && toSchedule > 0 ? c.toSchedule(toSchedule) : c.empty}
        </AppText>
      )}
      {/* The usual dates of the contract (2026-12-29): the team confirms each one, and it moves to the list above. */}
      {hasPlanned && (
        <View style={{ gap: Spacing.sm }}>
          <View style={{ gap: 2 }}>
            <AppText style={{ fontFamily: Fonts.bodySemi }}>{c.plannedTitle}</AppText>
            <AppText variant="caption" color={theme.textSecondary}>
              {c.plannedHint}
            </AppText>
          </View>
          <ListGroup inset>
            {planned.late && <ListRow icon="clock" title={c.toConfirm} subtitle={c.toConfirmHint} />}
            {shown.map((date) => (
              <ListRow key={date} icon="calendar" muted title={c.around(formatLongDate(date, lang))} />
            ))}
          </ListGroup>
          {planned.dates.length > shown.length && (
            <Button
              variant="plain"
              label={c.morePlanned(planned.dates.length - shown.length)}
              onPress={() => setAllPlanned(true)}
            />
          )}
        </View>
      )}
      {/* The rest of the contract waits for the team to set a date on the site. */}
      {tab === 'upcoming' && (visits.length > 0 || hasPlanned) && uncounted > 0 && (
        <AppText variant="caption" color={theme.textSecondary}>
          {c.moreToSchedule(uncounted)}
        </AppText>
      )}
    </Card>
  );
}

/**
 * How the cleaning works in this apartment (2026-12-17, panel › Informações dos aptos › Faxina): how the cleaner gets
 * in, who buys the supplies and what else the team wrote. Nothing when the team wrote nothing.
 */
export function CleaningHow() {
  const { t, lang } = useI18n();
  const c = t.apartment.cleaning;
  const cleaning = useHome().apartment.building.cleaning;
  if (!cleaning) return null;
  return (
    <Section title={c.howTitle}>
      {(cleaning.entry || cleaning.products) && (
        <Card style={styles.listCard}>
          <ListGroup inset>
            {cleaning.entry && <ListRow icon={cleaning.entry === 'someone_home' ? 'door' : 'key'} title={c.entry[cleaning.entry]} />}
            {cleaning.products && <ListRow icon="cleaning" title={c.products[cleaning.products]} />}
          </ListGroup>
        </Card>
      )}
      {cleaning.how && (
        <Card>
          <AppText>{cleaning.how[lang]}</AppText>
        </Card>
      )}
    </Section>
  );
}

/** Supplies the student must keep at home, with the Portuguese names to buy them (none when the apartment has them). */
export function CleaningSupplies() {
  const theme = useTheme();
  const toast = useToast();
  const { t, lang } = useI18n();
  const c = t.apartment.cleaning;
  const provided = useHome().apartment.building.cleaning?.products === 'provided';

  async function copyList() {
    await Clipboard.setStringAsync(cleaningSupplies.map((s) => `• ${s.pt}`).join('\n'));
    toast(c.listCopied);
  }

  if (provided) return null;
  return (
    <Section title={c.suppliesTitle} subtitle={c.suppliesIntro}>
      <Card style={{ gap: Spacing.sm }}>
        <View style={styles.tableHead}>
          <AppText variant="caption" color={theme.textSecondary} style={{ flex: 1 }}>
            {c.suppliesProduct}
          </AppText>
          <AppText variant="caption" color={theme.textSecondary}>
            {c.inPortuguese}
          </AppText>
        </View>
        <ListGroup>
          {cleaningSupplies.map((s) => (
            <View key={s.pt} style={styles.supply}>
              <AppText variant="callout" style={{ flex: 1 }}>
                {s.name[lang]}
              </AppText>
              <AppText variant="callout" style={[styles.pt, { fontFamily: Fonts.bodyMedium }]}>
                {s.pt}
              </AppText>
            </View>
          ))}
        </ListGroup>
        <View style={styles.actions}>
          <Button variant="secondary" label={c.copyList} onPress={copyList} />
          <Button
            variant="plain"
            label={c.whereToBuy}
            onPress={() => router.push({ pathname: '/nearby', params: { category: 'supermarket' } })}
          />
        </View>
      </Card>
    </Section>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const styles = StyleSheet.create({
  listCard: { paddingVertical: 0 },
  rhythm: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  tabs: { flexDirection: 'row', gap: Spacing.sm },
  tableHead: { flexDirection: 'row', paddingTop: 4 },
  supply: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 12 },
  pt: { textAlign: 'right', maxWidth: '45%' },
  actions: { gap: 4, marginTop: Spacing.xs },
  rated: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
