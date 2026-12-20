import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/shared/ui';
import { formatDuration, formatKm, formatPace, formatRunDate } from '@/shared/format/format';
import { paceSecPerKm } from '@/shared/geo/distance';
import { space, tabularNums, type } from '@/shared/theme/theme';
import type { RunSummary } from '../types';

export function RunRow({ run, onPress }: { run: RunSummary; onPress: () => void }) {
  const pace = formatPace(paceSecPerKm(run.distanceM, run.movingTimeS));
  const time = formatDuration(run.movingTimeS);
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`Run on ${formatRunDate(run.startedAt)}, ${formatKm(run.distanceM)} kilometres, ${time}, ${pace} per kilometre`}
    >
      <Text style={type.label}>{formatRunDate(run.startedAt)}</Text>
      <View style={styles.row}>
        <Text style={[styles.distance, tabularNums]}>
          {formatKm(run.distanceM)}
          <Text style={type.label}> km</Text>
        </Text>
        <Text style={[styles.meta, tabularNums]}>{time}</Text>
        <Text style={[styles.meta, tabularNums]}>
          {pace}
          <Text style={type.label}> /km</Text>
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: space.sm },
  distance: { ...type.value },
  meta: { ...type.body, fontWeight: '600' },
});
