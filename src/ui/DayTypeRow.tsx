import { Text, View } from 'react-native';
import { setTrainToday } from '../coach';
import { refreshNotifications } from '../notify';
import type { DayPlan } from '../logic/food';
import { Icon } from './Icon';
import { Row, Switch } from './kit';
import { m3, sp, t } from './theme';

/**
 * "Dia de treino · 2.500 kcal" / "Descanso · 2.300 kcal" with the "Treino hoje" switch (Food and Today).
 * A day with a workout started or logged is a training day by itself: the switch then shows on and locked.
 * The switch is for the morning, before the gym, so breakfast already counts against the training target.
 */
export function DayTypeRow({ plan, date, workout, today, onChange }: {
  plan: DayPlan; date: string; workout: boolean; today: boolean; onChange: () => void;
}) {
  const set = async (on: boolean) => {
    await setTrainToday(on, date);
    onChange();
    refreshNotifications();
  };
  return (
    <Row style={{ justifyContent: 'space-between', gap: sp(3) }}>
      <Row style={{ gap: sp(2), flex: 1 }}>
        <Icon name={plan.train ? 'fitness_center' : 'bedtime'} size={18} color={plan.train ? m3.primary : m3.onSurfaceVariant} />
        <View style={{ flex: 1 }}>
          <Text style={[t.label, { color: plan.train ? m3.primary : m3.onSurface }]}>{plan.label}</Text>
          {workout ? <Text style={t.small}>Treino registrado {today ? 'hoje' : 'neste dia'}</Text> : null}
        </View>
      </Row>
      <Row style={{ gap: sp(2) }}>
        <Text style={t.small}>Treino</Text>
        <Switch value={plan.train} disabled={workout} onChange={set} label={today ? 'Treino hoje' : 'Dia de treino'} />
      </Row>
    </Row>
  );
}
