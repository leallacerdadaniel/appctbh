import * as Clipboard from 'expo-clipboard';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { CodeRow, usePortariaLabel } from '@/components/building-ui';
import { HubGrid, HubTile } from '@/components/hub-tile';
import { Icon, type IconName } from '@/components/icon';
import { ListGroup, ListRow } from '@/components/list';
import { Screen, Section } from '@/components/screen';
import { useToast } from '@/components/toast';
import { AppText, Card, PressableScale } from '@/components/ui';
import { TapTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { bhToday } from '@/lib/bh-time';
import { hasBuilding } from '@/lib/building';
import { useChores, useChoreStatus } from '@/lib/chores';
import { canRate, formatLongDate, pastCleanings, plannedCleanings, upcomingCleanings } from '@/lib/cleaning';
import { useBalanceLabel, useExpenses } from '@/lib/expenses';
import { formatTime, shortAddress } from '@/lib/format';
import { useHome, useHomeState } from '@/lib/home';
import { trackAction } from '@/lib/usage';
import { openWhatsApp } from '@/lib/whatsapp';

/**
 * "Maison": the apartment and life with the roommates, grouped by how often it is used
 * (structure by task, owner 2026-11-08). What the student asks, pays and signs with Chez Toi
 * (requests, payments, contract, check-in/out) lives in the Chez Toi tab.
 */
export default function MaisonScreen() {
  const theme = useTheme();
  const toast = useToast();
  const { t, lang } = useI18n();
  const [showWifi, setShowWifi] = useState(false);
  const { apartment, cleanings, cleaningsToSchedule, contract, plannedCleanings: plannedDates, roommates } = useHome();
  const { refresh } = useHomeState();
  const { reload: reloadExpenses } = useExpenses();
  const { reload: reloadChores } = useChores();
  const balance = useBalanceLabel();
  const choreStatus = useChoreStatus();
  const b = t.apartment.building;
  const { building } = apartment;
  const portariaLabel = usePortariaLabel(building.portaria);
  // Electronic lock without the code: the server sends it from a week before move-in to move-out. Before that the
  // team can send it; after move-out the door isn't the student's any more, so the row goes away.
  const askDoorCode = building.access?.door === 'code' && !building.access.doorCode && contract.moveOut >= bhToday();
  const amenityNames = [...building.amenities, ...building.inApartment]
    .map((a, i) => (i ? b.amenity[a].toLowerCase() : b.amenity[a]))
    .join(', ');
  const openBuilding = () => {
    trackAction('open_building');
    router.push('/apartment/building' as Href);
  };

  async function copy(value: string, message: string) {
    await Clipboard.setStringAsync(value);
    toast(message);
  }

  // The unit number gets its own row; the copied address still carries it (for deliveries / rides).
  const fullAddress = [apartment.address, apartment.complement].filter(Boolean).join(', ');
  const next = upcomingCleanings(cleanings)[0];
  const rhythm = contract.cleaningFrequency ? t.apartment.cleaning.frequency[contract.cleaningFrequency] : null;
  const planned = plannedCleanings(plannedDates);
  // No dated visit yet but cleanings in the contract: the usual date ("Vers le…"), or the rhythm and "date à venir".
  const nextLabel = next
    ? [capitalize(formatLongDate(next.date, lang)), next.time && formatTime(next.time, lang)].filter(Boolean).join(' · ')
    : planned.dates.length && !planned.late
      ? [t.apartment.cleaning.around(formatLongDate(planned.dates[0], lang)), rhythm?.toLowerCase()].filter(Boolean).join(' · ')
      : (cleaningsToSchedule ?? 0) > 0
        ? capitalize([rhythm, t.apartment.cleaning.dateSoon].filter(Boolean).join(' · '))
        : (rhythm ?? t.apartment.cleaning.empty);
  // Latest visit still inside its 7-day rating window.
  const toRate = pastCleanings(cleanings).find(canRate);

  return (
    <Screen
      title={t.tabs.maison}
      subtitle={t.maison.subtitle}
      onRefresh={() => Promise.all([refresh(), reloadExpenses(), reloadChores()])}>
      <Section title={t.maison.daily} subtitle={t.maison.dailyHint}>
        <Card style={styles.listCard}>
          <ListGroup inset>
            {apartment.complement ? (
              <ListRow
                icon="apartment"
                title={t.apartment.unit}
                accessory={
                  <AppText variant="display" color={theme.brand}>
                    {apartment.complement}
                  </AppText>
                }
              />
            ) : null}
            <ListRow
              icon="address"
              title={t.apartment.address}
              subtitle={shortAddress(apartment.address)}
              accessory={
                // Two actions side by side (a button can't sit inside a pressable row).
                <View style={styles.inline}>
                  <IconButton
                    icon="directions"
                    label={t.apartment.openMaps}
                    onPress={() =>
                      Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(apartment.mapsQuery)}`)
                    }
                  />
                  <IconButton
                    icon="copy"
                    label={t.apartment.copyAddress}
                    onPress={() => copy(fullAddress, t.apartment.addressCopied)}
                  />
                </View>
              }
            />
            <ListRow icon="wifi" title={t.apartment.network} value={apartment.wifiName ?? t.maison.wifiAsk} />
            {/* No password yet: the row asks the team on WhatsApp (never a "Bientôt disponible"). */}
            <ListRow
              icon="key"
              title={t.apartment.wifiPassword}
              subtitle={!apartment.wifiPassword ? t.maison.wifiAsk : showWifi ? apartment.wifiPassword : '••••••••••'}
              onPress={apartment.wifiPassword ? undefined : () => openWhatsApp('maison_wifi', t.maison.wifiAskMessage)}
              accessory={
                !apartment.wifiPassword ? undefined : (
                  <View style={styles.inline}>
                    <IconButton
                      icon={showWifi ? 'hide' : 'show'}
                      label={showWifi ? t.apartment.hide : t.apartment.show}
                      onPress={() => setShowWifi((v) => !v)}
                    />
                    <IconButton
                      icon="copy"
                      label={t.apartment.copyPassword}
                      onPress={() => {
                        trackAction('copy_wifi');
                        copy(apartment.wifiPassword ?? '', t.apartment.passwordCopied);
                      }}
                    />
                  </View>
                )
              }
            />
            {/* Door and gate codes (owner, 2026-12-17: "temos que pôr o código pro cara poder acessar"). */}
            {building.access?.doorCode && (
              <CodeRow
                title={b.doorCode}
                code={building.access.doorCode}
                onCopy={(code) => {
                  trackAction('copy_door_code');
                  copy(code, b.codeCopied);
                }}
              />
            )}
            {askDoorCode && (
              <ListRow
                icon="lock"
                title={b.doorCode}
                subtitle={b.codeAsk}
                onPress={() => openWhatsApp('maison_door_code', b.codeAskMessage)}
              />
            )}
            {building.access?.gateCode && (
              <CodeRow
                title={b.gateCode}
                code={building.access.gateCode}
                onCopy={(code) => {
                  trackAction('copy_door_code');
                  copy(code, b.codeCopied);
                }}
              />
            )}
            {/* Where the bins are (owner, 2026-11-27): always here; without the info, the row asks the team. */}
            <ListRow
              icon="trash"
              title={t.apartment.trash.title}
              subtitle={
                apartment.trash?.where?.[lang] ?? (apartment.trash ? t.apartment.trash.tileStatus : t.maison.trashAsk)
              }
              onPress={
                apartment.trash
                  ? () => router.push('/apartment/trash')
                  : () => openWhatsApp('maison_trash', t.maison.trashAskMessage)
              }
            />
            <ListRow
              icon="document"
              title={t.apartment.rules.title}
              subtitle={t.apartment.rules.tileStatus}
              onPress={() => router.push('/apartment/rules')}
            />
          </ListGroup>
        </Card>
      </Section>

      {/* Cleaning right under the apartment and its rules (owner, 2026-11-27). */}
      <Section title={t.maison.cleaning} subtitle={t.maison.cleaningHint}>
        <HubGrid>
          <HubTile
            emoji="🧹"
            title={t.apartment.cleaning.next}
            status={nextLabel}
            onPress={() => router.push('/apartment/cleaning')}
          />
          {toRate && (
            <HubTile
              emoji="⭐"
              title={t.maison.rateTile}
              status={
                toRate.feedback
                  ? t.maison.rated(toRate.feedback.rating)
                  : t.maison.rateStatus(formatLongDate(toRate.date, lang))
              }
              onPress={() => router.push({ pathname: '/apartment/feedback', params: { id: toRate.id ?? '' } })}
            />
          )}
        </HubGrid>
      </Section>
      {/* The building (owner, 2026-12-17): only what this apartment has; each row opens the building page. */}
      {hasBuilding(building) && (
        <Section title={b.section} subtitle={b.sectionHint}>
          <Card style={styles.listCard}>
            <ListGroup inset>
              {building.portaria && (
                <ListRow icon="door" title={b.portaria} subtitle={portariaLabel ?? undefined} onPress={openBuilding} />
              )}
              {building.access?.how && (
                <ListRow
                  icon="key"
                  title={b.access}
                  subtitle={building.access.door ? (building.access.door === 'code' ? b.doorLock : b.doorKey) : undefined}
                  onPress={openBuilding}
                />
              )}
              {building.laundry && (
                <ListRow
                  icon="laundry"
                  title={b.laundry}
                  subtitle={b.laundryWhere[building.laundry.where]}
                  onPress={openBuilding}
                />
              )}
              {building.gourmet && (
                <ListRow
                  icon="grill"
                  title={building.gourmet.name?.[lang] || b.gourmet}
                  subtitle={building.gourmet.bookable ? b.gourmetBook : b.gourmetWithBuilding}
                  onPress={
                    building.gourmet.bookable ? () => router.push('/requests/gourmet' as Href) : openBuilding
                  }
                />
              )}
              {!!amenityNames && (
                <ListRow icon="sparkles" title={b.amenities} subtitle={amenityNames} onPress={openBuilding} />
              )}
            </ListGroup>
          </Card>
        </Section>
      )}

      {/* TODO: "À l’immeuble" hidden for now (owner, 2026-11-27): visitors and then packages ("oculte a parte de
          packages"). The screens stay in the app (house/visitors, house/packages); a package notice still opens its page. */}

      {/* Nobody to take turns or split with, nobody to list, when the student lives alone. */}
      {roommates.length > 0 && (
        <Section title={t.maison.roommates} subtitle={t.maison.roommatesHint}>
          <HubGrid>
            <HubTile
              emoji="✅"
              title={t.chores.tile}
              status={choreStatus || t.chores.subtitle}
              onPress={() => router.push('/house/chores' as Href)}
            />
            <HubTile
              emoji="💸"
              title={t.expenses.tile}
              status={balance || t.expenses.subtitle}
              onPress={() => router.push('/expenses')}
            />
            <HubTile
              emoji="👥"
              title={t.maison.roommatesTile}
              status={roommates.map((r) => r.firstName).join(', ')}
              onPress={() => router.push('/apartment/roommates')}
            />
          </HubGrid>
        </Section>
      )}

      {/* The community in a section of its own (UX review 2026-11-09: it was hidden under "À l'immeuble"). */}
      <Section title={t.maison.residents} subtitle={t.community.subtitle}>
        <HubGrid>
          <HubTile
            emoji="🤝"
            title={t.community.hubRow}
            status={t.community.hubRowSubtitle}
            onPress={() => router.push('/community' as Href)}
          />
        </HubGrid>
      </Section>

    </Screen>
  );
}

function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconButton}>
      <Icon name={icon} size={18} color={theme.textSecondary} />
    </PressableScale>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
