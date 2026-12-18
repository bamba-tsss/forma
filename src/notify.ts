import { requireOptionalNativeModule } from 'expo-modules-core';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { foodPlan, getGoals, mealsOn } from './coach';
import { backChecks, blockState, openProposal } from './data';
import { kvGet, kvSet, nowIso, todayIso } from './db';
import { thousands, totals } from './logic/food';
import { armRestChime, CHIME_ONLY_MAX_S, stopRestChime } from './restSound';

/**
 * Coach reminders as LOCAL notifications: the phone schedules them itself (no Firebase, no push
 * server, works offline). Each time the app opens or food/back data changes, the next ones are
 * recomputed, so the evening protein message uses the numbers as they are.
 *
 * Needs an app build that includes expo-notifications. On an older APK (or the web preview) the
 * native module is missing and everything here quietly does nothing.
 */
const available = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoNotificationScheduler');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const N: typeof import('expo-notifications') | null = available ? require('expo-notifications') : null;

export const notificationsAvailable = available;

export type NotifyPrefs = { morning: boolean; train: boolean; evening: boolean; weekly: boolean; block: boolean };
/** `train` (17 Dec) is off until the user turns it on: it asks every morning, since a rotation has no fixed training days. */
const DEFAULT_PREFS: NotifyPrefs = { morning: true, train: false, evening: true, weekly: true, block: true };
const CHANNEL = 'coach';
/**
 * Rest timer alarm: its own channel and one fixed id so a new rest replaces the old one. The channel plays
 * on the ALARM stream (like a timer app), so it sounds with the phone on vibrate, at the alarm volume.
 * Android never changes a channel's sound after it is created, so this is a new id; the old 'rest'
 * channel (notification stream, silent on vibrate; on the 6 Dec APK) is deleted.
 */
const REST_CHANNEL = 'rest-alarm';
/**
 * Same notification without sound (vibration only), used when the chime on the music stream rings
 * instead (src/restSound.ts, 16 Dec): the alarm stream stayed silent on vibrate on a Pixel.
 */
const REST_BUZZ_CHANNEL = 'rest-buzz';
const OLD_REST_CHANNEL = 'rest';
const REST_ID = 'rest-done';

export async function getNotifyPrefs(): Promise<NotifyPrefs> {
  const raw = await kvGet('notify_prefs');
  return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
}

export async function setNotifyPrefs(p: NotifyPrefs) {
  await kvSet('notify_prefs', JSON.stringify(p));
  await refreshNotifications();
}

let setUp = false;
async function setup() {
  if (!N || setUp) return;
  setUp = true;
  N.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  // The channel must exist before Android 13+ shows the permission prompt.
  await N.setNotificationChannelAsync(CHANNEL, { name: 'Coach', importance: N.AndroidImportance.HIGH, lightColor: '#F59E0B' });
  await N.deleteNotificationChannelAsync(OLD_REST_CHANNEL).catch(() => {});
  await N.setNotificationChannelAsync(REST_CHANNEL, {
    name: 'Fim do descanso', importance: N.AndroidImportance.MAX, sound: 'default',
    audioAttributes: { usage: N.AndroidAudioUsage.ALARM, contentType: N.AndroidAudioContentType.SONIFICATION },
    enableVibrate: true, vibrationPattern: [0, 400, 200, 400, 200, 400],
    lockscreenVisibility: N.AndroidNotificationVisibility.PUBLIC, lightColor: '#F59E0B',
  });
  await N.setNotificationChannelAsync(REST_BUZZ_CHANNEL, {
    name: 'Fim do descanso (vibrar)', importance: N.AndroidImportance.MAX, sound: null,
    enableVibrate: true, vibrationPattern: [0, 400, 200, 400, 200, 400],
    lockscreenVisibility: N.AndroidNotificationVisibility.PUBLIC, lightColor: '#F59E0B',
  });
}

/**
 * Rest timer: a notification with sound when the rest ends, so it rings with the phone locked in the
 * gym (JS timers stop when the screen is off). `alarmClock` delivery is never delayed by battery
 * saving; it needs USE_EXACT_ALARM (app.json), otherwise Android falls back to best effort.
 * It also rings with the app open (the handler shows it in the foreground with sound).
 * Only on an APK with expo-notifications; elsewhere it does nothing and returns false, and the workout
 * screen vibrates by itself instead.
 */
export async function scheduleRestEnd(endsAt: number, next: string): Promise<boolean> {
  // The chime on the music stream rings even on vibrate and doesn't stop the music. Short rests rely
  // on it alone; longer ones keep the alarm too (Android may cut background audio after ~3 min).
  const secs = (endsAt - Date.now()) / 1000;
  const chime = await armRestChime(secs);
  const silent = chime && secs <= CHIME_ONLY_MAX_S;
  if (!N) return false;
  try {
    if (!(await askPermission())) return false;
    await N.cancelScheduledNotificationAsync(REST_ID);
    await N.dismissNotificationAsync(REST_ID).catch(() => {});
    if (endsAt <= Date.now() + 1000) return false;
    await N.scheduleNotificationAsync({
      identifier: REST_ID,
      content: { title: 'Descanso acabou', body: `Próxima série: ${next}`, sound: silent ? undefined : 'default', vibrate: [0, 400, 200, 400, 200, 400], priority: N.AndroidNotificationPriority.MAX },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(endsAt), channelId: silent ? REST_BUZZ_CHANNEL : REST_CHANNEL, delivery: 'alarmClock' },
    });
    return true;
  } catch {
    // never let the timer break the workout screen
    return false;
  }
}

/** Rest skipped or the workout left: drop the pending alarm (and clear it if it already rang). */
export async function cancelRestEnd() {
  stopRestChime();
  if (!N) return;
  await N.cancelScheduledNotificationAsync(REST_ID).catch(() => {});
  await N.dismissNotificationAsync(REST_ID).catch(() => {});
}

export async function permissionGranted(): Promise<boolean> {
  if (!N) return false;
  await setup();
  return (await N.getPermissionsAsync()).granted;
}

export async function askPermission(): Promise<boolean> {
  if (!N) return false;
  await setup();
  const cur = await N.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  return (await N.requestPermissionsAsync()).granted;
}

/** Local time `YYYY-MM-DD` + hour:minute → Date. */
const at = (date: string, h: number, m = 0) => new Date(`${date}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`);
const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

async function once(id: string, when: Date, title: string, body: string, url: string) {
  if (!N || when.getTime() <= Date.now() + 60_000) return;
  await N.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, data: { url } },
    trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
  });
}

let running: Promise<void> | null = null;
/** Recompute every coach reminder. Cheap; call it whenever the app opens or data changes. */
export function refreshNotifications(): Promise<void> {
  if (!N) return Promise.resolve();
  if (!running) running = doRefresh().catch(() => {}).finally(() => (running = null));
  return running;
}

async function doRefresh() {
  if (!N) return;
  await setup();
  // Start clean: every reminder is rebuilt from the data below (a running rest timer stays).
  for (const r of await N.getAllScheduledNotificationsAsync()) {
    if (r.identifier !== REST_ID) await N.cancelScheduledNotificationAsync(r.identifier);
  }
  if (!(await N.getPermissionsAsync()).granted) return;
  const prefs = await getNotifyPrefs();
  const today = todayIso();
  const tomorrow = addDays(today, 1);

  // Morning back check, 8:30, only if today's isn't done yet.
  if (prefs.morning) {
    const done = (await backChecks(2)).some((b) => b.date === today);
    const body = 'Dor, rigidez, noite: três toques, dez segundos.';
    if (!done) await once(`back-${today}`, at(today, 8, 30), 'Check da lombar', body, '/');
    await once(`back-${tomorrow}`, at(tomorrow, 8, 30), 'Check da lombar', body, '/');
  }

  // Training-day food target, 9:00. Training follows a rotation, so the phone can't know in advance: it asks,
  // and skips today once today already counts as a training day (workout started or "Treino hoje" on).
  if (prefs.train) {
    const [goals, fp] = await Promise.all([getGoals(), foodPlan(today)]);
    const title = 'Vai treinar hoje?';
    const body = `Marque "Treino hoje": meta de ${thousands(goals.train)} kcal, carbo extra perto do treino.`;
    if (!fp.plan.train) await once(`train-${today}`, at(today, 9, 0), title, body, '/food');
    await once(`train-${tomorrow}`, at(tomorrow, 9, 0), title, body, '/food');
  }

  // Evening protein, 20:30: today's message uses what's logged right now.
  if (prefs.evening) {
    const [meals, targets] = await Promise.all([mealsOn(today), getGoals()]);
    const tot = totals(meals);
    const left = Math.round(targets.protein - tot.protein);
    if (!tot.meals) {
      await once(`food-${today}`, at(today, 20, 30), 'Comida', 'Nada registrado hoje. Adicione suas refeições para o coach checar sua proteína.', '/food');
    } else if (left > 25) {
      await once(`food-${today}`, at(today, 20, 30), `Faltam ${left} g de proteína`, 'Um skyr ou um shake de whey antes de dormir fecha a conta.', '/food');
    }
    await once(`food-${tomorrow}`, at(tomorrow, 20, 30), 'Comida', 'Registre as refeições de hoje para o coach checar sua proteína.', '/food');
  }

  // Sunday weekly check, 18:00 (the app writes it when you open it).
  if (prefs.weekly) {
    await N.scheduleNotificationAsync({
      identifier: 'weekly',
      content: { title: 'Balanço da semana', body: 'Seu coach olha a semana: treino, comida, peso, lombar. Toque para ler.', data: { url: '/' } },
      trigger: { type: N.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: 18, minute: 0, channelId: CHANNEL },
    });
  }

  // Block: one heads-up when the last cycle starts (blocks run on sessions, not dates), and one on
  // the first day of an approved block.
  if (prefs.block) {
    const [bs, p] = await Promise.all([blockState(), openProposal()]);
    if (p?.status === 'approved') {
      await once(`block-start-${p.start_date}`, at(p.start_date, 8, 0), `${p.name} começa hoje`, 'Suas rotinas foram atualizadas. Abra o app para ver o treino de hoje.', '/');
    } else if (bs && bs.status.cycle >= bs.block.weeks) {
      // The date is fixed the first time, so the reminder fires once, not every day.
      const key = `block_nudge_${bs.block.id}`;
      let day = await kvGet(key);
      if (!day) {
        day = addDays(today, new Date().getHours() < 9 ? 0 : 1);
        await kvSet(key, day);
      }
      const name = bs.block.name.replace(/ - .*/, '');
      if (!p) await once(`block-end-${bs.block.id}`, at(day, 9, 0), bs.status.over ? `${name} concluído` : `Último ciclo do ${name}`, 'Peça ao coach o próximo bloco: análise, mudanças, e você aprova.', '/');
      else await once(`block-review-${p.id}`, at(day, 9, 0), 'Seu próximo bloco está esperando', `${p.name}: revise e toque em Aprovar.`, `/block/${p.id}`);
    }
  }
  await kvSet('notify_refreshed', nowIso());
}

/** Tapping a notification opens the screen it points to (also when the app was closed). */
export function useNotificationTaps() {
  useEffect(() => {
    if (!N) return;
    const open = (r: any) => {
      const url = r?.notification?.request?.content?.data?.url;
      if (typeof url === 'string') router.push(url as any);
    };
    const last = N.getLastNotificationResponse();
    if (last) {
      open(last);
      N.clearLastNotificationResponse();
    }
    const sub = N.addNotificationResponseReceivedListener((r) => {
      open(r);
      N.clearLastNotificationResponse();
    });
    return () => sub.remove();
  }, []);
}
