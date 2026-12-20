import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors, space } from '@/shared/theme/theme';

type Props = {
  children: ReactNode;
  /** Pinned under the content, e.g. the main action. */
  footer?: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
};

/** Page frame: dark background, safe areas, padding, optional scroll and footer. */
export function Screen({ children, footer, scroll = true, edges = ['bottom'] }: Props) {
  return (
    <SafeAreaView style={styles.root} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.lg, gap: space.md },
  fill: { flex: 1 },
  footer: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.lg },
});
