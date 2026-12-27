import type { BackupPayload } from '../types';

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  data?: BackupPayload;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Backup file must contain a JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.app !== 'tasbih-online' || obj.version !== 1) {
    return {
      valid: false,
      error: 'Unrecognized backup format or unsupported version.',
    };
  }
  if (!obj.counter || typeof obj.counter !== 'object') {
    return { valid: false, error: 'Missing counter state in backup file.' };
  }
  if (!obj.settings || typeof obj.settings !== 'object') {
    return { valid: false, error: 'Missing settings data in backup file.' };
  }
  if (!Array.isArray(obj.customDhikr)) {
    return { valid: false, error: 'Invalid customDhikr list in backup file.' };
  }
  if (!Array.isArray(obj.history)) {
    return { valid: false, error: 'Invalid history list in backup file.' };
  }
  if (!Array.isArray(obj.bookmarks)) {
    return { valid: false, error: 'Invalid bookmarks list in backup file.' };
  }

  const counter = obj.counter as Record<string, unknown>;
  if (
    typeof counter.count !== 'number' ||
    !Number.isFinite(counter.count) ||
    counter.count < 0 ||
    typeof counter.target !== 'number' ||
    !Number.isFinite(counter.target) ||
    counter.target < 1
  ) {
    return { valid: false, error: 'Invalid counter numbers in backup file.' };
  }

  for (const item of obj.customDhikr) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof (item as Record<string, unknown>).id !== 'string' ||
      typeof (item as Record<string, unknown>).name !== 'string' ||
      typeof (item as Record<string, unknown>).arabic !== 'string'
    ) {
      return { valid: false, error: 'One or more custom dhikr entries are invalid.' };
    }
  }

  for (const s of obj.history) {
    if (
      !s ||
      typeof s !== 'object' ||
      typeof (s as Record<string, unknown>).id !== 'string' ||
      typeof (s as Record<string, unknown>).count !== 'number'
    ) {
      return { valid: false, error: 'One or more history entries are invalid.' };
    }
  }

  return { valid: true, data: raw as BackupPayload };
}

export function downloadBackupJson(payload: BackupPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `tasbih-online-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
