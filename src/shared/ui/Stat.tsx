import { StyleSheet, Text, View } from 'react-native';
import { space, tabularNums, type } from '@/shared/theme/theme';

type Props = {
  label: string;
  value: string;
  unit?: string;
  size?: 'value' | 'hero';
  align?: 'start' | 'center';
};

/** A label over a big number, with an optional unit. */
export function Stat({ label, value, unit, size = 'value', align = 'start' }: Props) {
  const center = align === 'center';
  return (
    <View
      style={center && styles.center}
      accessible
      accessibilityLabel={`${label} ${value}${unit ? ` ${unit}` : ''}`}
    >
      <Text style={type.label}>{label}</Text>
      <View style={styles.row}>
        <Text style={[type[size], tabularNums]}>{value}</Text>
        {unit ? <Text style={[type.label, styles.unit]}>{unit}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'baseline', marginTop: space.xs },
  unit: { marginLeft: space.xs },
});
