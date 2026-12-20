import { StyleSheet, Text, View } from 'react-native';
import { formatKm, formatPace } from '@/shared/format/format';
import { paceSecPerKm } from '@/shared/geo/distance';
import { colors, radius, space, tabularNums, type } from '@/shared/theme/theme';
import type { Split } from '../types';

/** One row per km: number, pace, and a bar where longer means faster. */
export function SplitsList({ splits }: { splits: Split[] }) {
  if (splits.length === 0) {
    return <Text style={type.label}>No splits yet. Run at least 10 m.</Text>;
  }
  const paces = splits.map((s) => paceSecPerKm(s.distanceM, s.durationS) ?? Infinity);
  const fastest = Math.min(...paces);

  return (
    <View style={styles.list}>
      <View style={styles.row}>
        <Text style={[type.label, styles.km]}>Km</Text>
        <Text style={[type.label, styles.pace]}>Pace</Text>
      </View>
      {splits.map((split, i) => {
        const partial = split.distanceM < 1000;
        return (
          <View key={split.index} style={styles.row}>
            <Text style={[type.body, styles.km, tabularNums]}>
              {partial ? formatKm(split.distanceM) : split.index}
            </Text>
            <Text style={[type.body, styles.pace, tabularNums]}>{formatPace(paces[i])}</Text>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${Math.max(8, (fastest / paces[i]) * 100)}%` }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, marginTop: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  km: { width: 40 },
  pace: { width: 52 },
  track: { flex: 1, height: 8 },
  bar: { height: 8, borderRadius: radius.pill, backgroundColor: colors.accent },
});
