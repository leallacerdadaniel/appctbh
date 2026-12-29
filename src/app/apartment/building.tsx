import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { Linking, StyleSheet } from 'react-native';

import { AMENITY_ICON, BuildingRules, CodeRow, usePortariaLabel } from '@/components/building-ui';
import { ListGroup, ListRow } from '@/components/list';
import { requestHref } from '@/components/request-ui';
import { Screen, Section } from '@/components/screen';
import { useToast } from '@/components/toast';
import { AppText, Button, Card } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/i18n';
import { useHome } from '@/lib/home';
import { trackAction } from '@/lib/usage';

/**
 * L'immeuble (Maison › L'immeuble, 2026-12-17): the front desk, how to get in (door and gate codes only during the
 * stay), the building's rules, where to wash clothes, the gourmet space and the shared spaces. Only what the team or
 * the listing filled in.
 */
export default function BuildingScreen() {
  const theme = useTheme();
  const toast = useToast();
  const { t, lang } = useI18n();
  const b = t.apartment.building;
  const { portaria, access, rules, laundry, gourmet, amenities, amenitiesHow, inApartment } = useHome().apartment.building;
  const portariaLabel = usePortariaLabel(portaria);

  async function copy(code: string) {
    trackAction('copy_door_code');
    await Clipboard.setStringAsync(code);
    toast(b.codeCopied);
  }

  return (
    <Screen back title={b.section} subtitle={b.subtitle}>
      {portaria && (
        <Section title={b.portaria} subtitle={portaria.type === 'none' ? undefined : b.portariaWhat}>
          <Card style={styles.listCard}>
            <ListGroup inset>
              <ListRow icon="door" title={portariaLabel ?? b.portaria} />
              {portaria.packages !== null && portaria.type !== 'none' && (
                <ListRow icon="parcel" title={portaria.packages ? b.packagesYes : b.packagesNo} />
              )}
              {portaria.whatsapp && (
                <ListRow
                  icon="whatsapp"
                  title={b.writePortaria}
                  onPress={() => {
                    trackAction('open_whatsapp', 'portaria');
                    Linking.openURL(`https://wa.me/${portaria.whatsapp}`);
                  }}
                />
              )}
            </ListGroup>
          </Card>
        </Section>
      )}

      {access && (
        <Section title={b.access}>
          {(access.door || access.doorCode || access.gateCode) && (
            <Card style={styles.listCard}>
              <ListGroup inset>
                {access.door && (
                  <ListRow icon="door" title={b.door} value={access.door === 'code' ? b.doorLock : b.doorKey} />
                )}
                {access.doorCode && <CodeRow title={b.doorCode} code={access.doorCode} onCopy={copy} />}
                {access.gateCode && <CodeRow title={b.gateCode} code={access.gateCode} onCopy={copy} />}
              </ListGroup>
            </Card>
          )}
          {access.how && (
            <Card>
              <AppText>{access.how[lang]}</AppText>
            </Card>
          )}
        </Section>
      )}

      {rules && (
        <Section title={b.rules}>
          <BuildingRules rules={rules} />
        </Section>
      )}

      {laundry && (
        <Section title={b.laundry}>
          <Card style={styles.listCard}>
            <ListGroup inset>
              <ListRow icon="laundry" title={b.laundryWhere[laundry.where]} />
            </ListGroup>
          </Card>
          {laundry.how && (
            <Card>
              <AppText>{laundry.how[lang]}</AppText>
            </Card>
          )}
          {laundry.where === 'none' && (
            <Card style={styles.stack}>
              <AppText color={theme.textSecondary}>{b.laundryService}</AppText>
              <Button
                variant="secondary"
                label={b.laundryServiceButton}
                onPress={() => router.push(requestHref('/requests/new'))}
              />
            </Card>
          )}
        </Section>
      )}

      {gourmet && (
        <Section title={gourmet.name?.[lang] || b.gourmet}>
          {gourmet.bookable ? (
            <Button label={b.gourmetBook} onPress={() => router.push(requestHref('/requests/gourmet'))} />
          ) : (
            <Card style={styles.stack}>
              <AppText color={theme.textSecondary}>{b.gourmetWithBuilding}</AppText>
              {gourmet.how && <AppText>{gourmet.how[lang]}</AppText>}
            </Card>
          )}
        </Section>
      )}

      {(amenities.length > 0 || inApartment.length > 0 || amenitiesHow) && (
        <Section title={b.amenities}>
          {(amenities.length > 0 || inApartment.length > 0) && (
            <Card style={styles.listCard}>
              <ListGroup inset>
                {amenities.map((a) => (
                  <ListRow key={a} icon={AMENITY_ICON[a] ?? 'checkCircle'} title={b.amenity[a]} />
                ))}
                {inApartment.map((a) => (
                  <ListRow key={a} icon={AMENITY_ICON[a] ?? 'checkCircle'} title={b.amenity[a]} subtitle={b.inApartment} />
                ))}
              </ListGroup>
            </Card>
          )}
          {/* How to use them (booking, key, hours), as the team wrote it. */}
          {amenitiesHow && (
            <Card>
              <AppText>{amenitiesHow[lang]}</AppText>
            </Card>
          )}
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listCard: { paddingVertical: 0 },
  stack: { gap: 12 },
});
