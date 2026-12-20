import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '@/shared/theme/theme';

/** Lays items side by side in equal-width columns with the standard gap. */
export function Row({ children }: { children: ReactNode }) {
  return (
    <View style={styles.row}>
      {Children.map(children, (child) => (child == null ? null : <View style={styles.cell}>{child}</View>))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md },
  cell: { flex: 1 },
});
