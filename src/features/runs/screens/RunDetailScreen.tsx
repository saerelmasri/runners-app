import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Row, Screen, Stat } from '@/shared/ui';
import { formatDuration, formatKm, formatPace, formatRunDate } from '@/shared/format/format';
import { paceSecPerKm } from '@/shared/geo/distance';
import { colors, space, type } from '@/shared/theme/theme';
import { SplitsList } from '../components/SplitsList';
import { deleteRun } from '../data/runRepository';
import { useRun } from '../hooks/useRuns';

export function RunDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const run = useRun(id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  if (run === undefined) return <Screen>{null}</Screen>;
  if (run === null) {
    return (
      <Screen>
        <Text style={type.body}>This run no longer exists.</Text>
      </Screen>
    );
  }

  const onDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await deleteRun(run.id);
      router.back();
    } catch {
      setDeleteError(true);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: formatRunDate(run.startedAt) }} />
      <Card>
        <Stat label="Distance" value={formatKm(run.distanceM)} unit="km" size="hero" />
      </Card>
      <Row>
        <Card style={styles.flex}>
          <Stat label="Moving time" value={formatDuration(run.movingTimeS)} />
        </Card>
        <Card style={styles.flex}>
          <Stat label="Avg pace" value={formatPace(paceSecPerKm(run.distanceM, run.movingTimeS))} unit="/km" />
        </Card>
      </Row>
      <Card>
        <Stat label="Elapsed time (with pauses)" value={formatDuration(run.elapsedTimeS)} />
      </Card>
      <Card>
        <Text style={type.label}>Splits</Text>
        <SplitsList splits={run.splits} />
      </Card>
      {deleteError ? <Text style={styles.error}>Could not delete the run.</Text> : null}
      <View style={styles.deleteRow}>
        <Button
          label={confirmDelete ? 'Tap again to delete this run' : 'Delete run'}
          variant="danger"
          onPress={onDelete}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  deleteRow: { flexDirection: 'row', marginTop: space.lg },
  error: { color: colors.danger },
});
