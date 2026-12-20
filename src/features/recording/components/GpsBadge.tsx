import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '@/shared/theme/theme';
import type { GpsStatus } from '../hooks/useRunRecorder';

const COPY: Record<GpsStatus, { text: string; color: string }> = {
  checking: { text: 'Checking location access…', color: colors.textMuted },
  denied: { text: 'Location is off for this app. Turn it on in Settings.', color: colors.danger },
  searching: { text: 'Searching for GPS…', color: colors.textMuted },
  weak: { text: 'GPS signal weak', color: colors.danger },
  ready: { text: 'GPS ready', color: colors.accent },
  error: { text: 'Location unavailable', color: colors.danger },
};

export function GpsBadge({ status }: { status: GpsStatus }) {
  const { text, color } = COPY[status];
  return (
    <View style={styles.badge} accessibilityRole="text">
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { color: colors.text, fontSize: 13 },
});
