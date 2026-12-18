import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

/**
 * Rest-over chime on the MEDIA stream, mixed over whatever music is playing (16 Dec 2026).
 *
 * Why: the alarm-stream notification did not ring on a Pixel in vibrate mode. People listen to
 * music at the gym, so the music (media) volume is up and vibrate mode never mutes it. With
 * `interruptionMode: 'mixWithOthers'` the app asks Android for no audio focus, so Spotify keeps
 * playing at full volume and the chime plays on top of it.
 *
 * How it rings with the phone locked (JS timers stop then): `rest-chime.ogg` is 10 minutes of silence
 * followed by the chime. When a rest starts we seek to (600 s − rest) and play, so the native player
 * reaches the chime exactly when the rest ends, with no JS needed. Silence is mixed in, so the music
 * is untouched meanwhile. expo-audio docs: Android may stop background audio after ~3 minutes without
 * lock-screen controls (which would need exclusive focus and pause the music), so rests over 3 min
 * also keep the alarm notification as a backup.
 *
 * Needs an APK that includes expo-audio (native). On older APKs and the web preview this does nothing
 * and returns false, and the alarm notification rings as before.
 */
const available = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoAudio');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const A: typeof import('expo-audio') | null = available ? require('expo-audio') : null;

const LEAD_S = 600; // silence before the chime in the file
/** Rests up to this long ring by the chime alone; Android may cut background audio after ~3 min. */
export const CHIME_ONLY_MAX_S = 170;

type Player = ReturnType<NonNullable<typeof A>['createAudioPlayer']>;
let player: Player | null = null;
let modeSet = false;

async function ready(): Promise<Player | null> {
  if (!A) return null;
  if (!modeSet) {
    await A.setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: true, shouldPlayInBackground: true });
    modeSet = true;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (!player) player = A.createAudioPlayer(require('../assets/sounds/rest-chime.ogg'));
  return player;
}

/** Arm the chime to ring `secs` from now. Returns false when it can't (old APK, web, too long). */
export async function armRestChime(secs: number): Promise<boolean> {
  if (secs <= 0 || secs > LEAD_S) return false;
  try {
    const p = await ready();
    if (!p) return false;
    p.pause();
    await p.seekTo(LEAD_S - secs);
    p.play();
    return true;
  } catch {
    return false;
  }
}

/** Ring the chime now (end of a timed hold). */
export async function playChimeNow(): Promise<boolean> {
  return armRestChime(0.05);
}

/** Rest skipped, a new set ticked or the workout left: silence it. */
export function stopRestChime() {
  try {
    player?.pause();
  } catch {
    // nothing to stop
  }
}
