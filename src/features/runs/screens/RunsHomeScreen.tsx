import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Card, Row, Screen, Stat } from '@/shared/ui';
import { formatDuration, formatKm } from '@/shared/format/format';
import { colors, space, type } from '@/shared/theme/theme';
import { RunRow } from '../components/RunRow';
import { useRuns } from '../hooks/useRuns';
import { weekSummary } from '../logic/weekSummary';

export function RunsHomeScreen() {
  const router = useRouter();
  const { runs, error } = useRuns();
  const week = weekSummary(runs ?? [], Date.now());

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={<Button label="Start run" onPress={() => router.push('/record')} />}
    >
      <Text style={[type.title, styles.title]} accessibilityRole="header">
        Runs
      </Text>

      <Card>
        <Text style={[type.label, styles.cardTitle]}>This week</Text>
        <Row>
          <Stat label="Distance" value={formatKm(week.distanceM)} unit="km" />
          <Stat label="Runs" value={String(week.runCount)} />
          <Stat label="Time" value={formatDuration(week.movingTimeS)} />
        </Row>
      </Card>

      <Text style={[type.label, styles.section]}>All runs</Text>
      {error ? <Text style={styles.error}>Could not load your runs.</Text> : null}
      {runs?.length === 0 ? (
        <Text style={type.label}>No runs yet. Tap Start run to record your first one.</Text>
      ) : null}
      {runs?.map((run) => (
        <RunRow key={run.id} run={run} onPress={() => router.push(`/runs/${run.id}`)} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: space.sm, marginBottom: space.xs },
  section: { marginTop: space.md },
  cardTitle: { color: colors.text, fontWeight: '600', marginBottom: space.md },
  error: { color: colors.danger },
});
