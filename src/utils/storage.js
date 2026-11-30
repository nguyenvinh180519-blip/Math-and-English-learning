/**
 * LocalStorage persistence & Import/Export (.md and .json)
 */

const KEYS = {
  DECKS: 'mtqa_decks_v1',
  PROGRESS: 'mtqa_progress_v1',
  SETTINGS: 'mtqa_settings_v1',
  HISTORY: 'mtqa_battle_history_v1',
};

export const DEFAULT_SETTINGS = {
  darkMode: true,
  soundEnabled: true,
  speechLang: 'en-US',
  autoReadEnglish: true,
  timerSeconds: 35,
  timerEnabled: true,
};

export function loadDecks() {
  try {
    const raw = localStorage.getItem(KEYS.DECKS);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDecks(decks) {
  try {
    localStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
  } catch (e) {
    console.error('Failed to save decks:', e);
  }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEYS.PROGRESS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress:', e);
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function loadBattleHistory() {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBattleHistory(history) {
  try {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history.slice(0, 50)));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
}

export function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportBackupJSON(decks, progress, history, settings) {
  const payload = {
    app: 'Markdown-to-Quiz Arena',
    version: 1,
    exportedAt: new Date().toISOString(),
    decks,
    progress,
    history,
    settings,
  };
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadFile(`quiz-arena-backup-${dateStr}.json`, JSON.stringify(payload, null, 2), 'application/json');
}
