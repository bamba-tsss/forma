import { Text, View } from 'react-native';
import { setTrainToday } from '../coach';
import { refreshNotifications } from '../notify';
import type { DayPlan } from '../logic/food';
import { Led, Switch } from './kit';
import { c, space, type } from './theme';

/**
 * "Dia de treino · 2.500 kcal" / "Descanso · 2.300 kcal" with the "Treino hoje" switch (Food and Today).
 * A day with a workout started or logged is a training day by itself: the switch then shows on and locked.
 * The switch is for the morning, before the gym, so breakfast already counts against the training target.
 * Forma: ink LED on for a training day, ring for rest; the words carry the state; Switch from the kit.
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
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.row, minHeight: 56 }}>
      <Led state={plan.train ? 'on' : 'off'} color={c.ink} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.label, { color: c.ink }]} maxFontSizeMultiplier={2}>{plan.label}</Text>
        {workout ? <Text style={type.small}>Treino registrado {today ? 'hoje' : 'neste dia'}</Text> : null}
      </View>
      <Text style={type.small} maxFontSizeMultiplier={2}>Treino</Text>
      <Switch value={plan.train} disabled={workout} onChange={set} label={today ? 'Treino hoje' : 'Dia de treino'} />
    </View>
  );
}
