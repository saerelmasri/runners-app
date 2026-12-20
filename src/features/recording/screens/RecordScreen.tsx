import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button, Card, Row, Screen, Stat } from '@/shared/ui';
import { formatDuration, formatKm, formatPace } from '@/shared/format/format';
import { colors, space } from '@/shared/theme/theme';
import { GpsBadge } from '../components/GpsBadge';
import { useRunRecorder } from '../hooks/useRunRecorder';

export function RecordScreen() {
  const router = useRouter();
  const rec = useRunRecorder();
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const finish = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const id = await rec.finish();
      router.replace(`/runs/${id}`);
    } catch {
      // Keep the session on screen so the run is not lost; the user can try again.
      setSaveError('Could not save the run. Try again.');
      setSaving(false);
    }
  };

  const discard = () => {
    if (!confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    router.back();
  };

  const footer =
    rec.status === 'idle' ? (
      <>
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
        <Button label="Start" onPress={rec.start} disabled={rec.gps === 'denied'} />
      </>
    ) : rec.status === 'running' ? (
      <Button label="Pause" variant="secondary" onPress={rec.pause} />
    ) : (
      <>
        <Button label="Resume" variant="secondary" onPress={rec.resume} disabled={saving} />
        <Button label={saving ? 'Saving…' : 'Finish'} onPress={finish} disabled={saving} />
      </>
    );

  return (
    <Screen footer={footer} scroll={false}>
      {/* Leaving mid-run would lose it: only Cancel (before start) or Finish/Discard exit. */}
      <Stack.Screen options={{ headerBackVisible: false, headerLeft: () => null }} />
      <GpsBadge status={rec.gps} />
      <View style={styles.hero}>
        <Stat
          label={rec.status === 'paused' ? 'Paused' : 'Time'}
          value={formatDuration(rec.movingTimeS)}
          size="hero"
          align="center"
        />
      </View>
      <Row>
        <Card style={styles.flex}>
          <Stat label="Distance" value={formatKm(rec.distanceM)} unit="km" />
        </Card>
        <Card style={styles.flex}>
          <Stat label="Current pace" value={formatPace(rec.currentPace)} unit="/km" />
        </Card>
      </Row>
      <Card>
        <Stat label="Average pace" value={formatPace(rec.averagePace)} unit="/km" />
      </Card>
      {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
      {rec.status === 'paused' ? (
        <View style={styles.discard}>
          <Button
            label={confirmDiscard ? 'Tap again to discard this run' : 'Discard run'}
            variant="danger"
            onPress={discard}
            disabled={saving}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingVertical: space.xxl },
  flex: { flex: 1 },
  error: { color: colors.danger, textAlign: 'center' },
  discard: { flexDirection: 'row', marginTop: 'auto' },
});
