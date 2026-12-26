import { localStore } from './storage';

/** Voices cost data, so with the phone's data saver on they wait until somebody turns them on. */
const savingData = () => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** The adventure's sound switch: on unless it was turned off on this device. Nothing about the child. */
const KEY = 'adventure-sound';

export function soundWanted(): boolean {
  try {
    const saved = localStore.get(KEY);
    return saved ? saved !== 'off' : !savingData();
  } catch {
    return !savingData();
  }
}

export function saveSound(on: boolean) {
  try {
    localStore.set(KEY, on ? 'on' : 'off');
  } catch {
    // storage may be blocked: the switch still works until the page closes
  }
}
