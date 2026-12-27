import React, { useRef, useState } from 'react';
import { Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { Switch } from '../components/Switch';
import { useApp } from '../context/AppContext';
import { INCREMENT_OPTIONS } from '../data/dhikr';
import { LANGUAGES } from '../data/i18n';
import { downloadBackupJson, validateBackupPayload } from '../lib/backup';
import type { BackupPayload, LanguageCode, ThemeMode } from '../types';

export function SettingsPage() {
  const { settings, updateSettings, buildBackupPayload, restoreBackup } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingImport, setPendingImport] = useState<BackupPayload | null>(null);

  const handleExport = () => {
    const payload = buildBackupPayload();
    downloadBackupJson(payload);
    setStatusMsg({ kind: 'ok', text: 'Backup exported as JSON file.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateBackupPayload(parsed);
      if (!result.valid || !result.data) {
        setStatusMsg({ kind: 'err', text: result.error || 'Invalid backup file.' });
        return;
      }
      setStatusMsg(null);
      setPendingImport(result.data);
    } catch {
      setStatusMsg({ kind: 'err', text: 'Could not read JSON. Make sure you selected a valid backup file.' });
    }
  };

  const confirmImport = async () => {
    if (!pendingImport) return;
    await restoreBackup(pendingImport);
    setPendingImport(null);
    setStatusMsg({ kind: 'ok', text: 'Backup restored successfully.' });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-8 lg:px-8 lg:py-10 space-y-8">
        <header>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            Counter settings
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Changes save automatically on this device.
          </p>
        </header>

        {/* APPEARANCE */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Appearance
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm font-medium text-foreground">Theme</div>
            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {(['dark', 'light', 'system'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={settings.theme === t}
                  onClick={() => updateSettings({ theme: t })}
                  className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                    settings.theme === t
                      ? 'bg-accent text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border/70">
            <div>
              <label htmlFor="settings-lang" className="text-sm font-medium text-foreground">
                Language
              </label>
              <p className="text-xs text-muted-foreground">
                Arabic text is always shown right-to-left.
              </p>
            </div>
            <select
              id="settings-lang"
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as LanguageCode })}
              className="rounded-xl border border-input bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* COUNTING */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Counting
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm font-medium text-foreground">Tap adds</div>
            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {INCREMENT_OPTIONS.map((inc) => (
                <button
                  key={inc}
                  type="button"
                  aria-pressed={settings.defaultIncrement === inc}
                  onClick={() => updateSettings({ defaultIncrement: inc })}
                  className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium tabular-nums transition-colors ${
                    settings.defaultIncrement === inc
                      ? 'bg-accent text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  +{inc}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border/70">
            <div>
              <div className="text-sm font-medium text-foreground">Default target</div>
              <p className="text-xs text-muted-foreground">Used when you start fresh.</p>
            </div>
            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {[33, 99, 100].map((tgt) => (
                <button
                  key={tgt}
                  type="button"
                  aria-pressed={settings.defaultTarget === tgt}
                  onClick={() => updateSettings({ defaultTarget: tgt })}
                  className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium tabular-nums transition-colors ${
                    settings.defaultTarget === tgt
                      ? 'bg-accent text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tgt}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border/70 pt-2 border-t border-border/70">
            <Switch
              id="set-autosave"
              label="Save every count automatically"
              description="When off, your count is saved when a round ends."
              checked={settings.autoSave}
              onChange={(v) => updateSettings({ autoSave: v })}
            />
            <Switch
              id="set-translit"
              label="Show transliteration"
              checked={settings.showTransliteration}
              onChange={(v) => updateSettings({ showTransliteration: v })}
            />
            <Switch
              id="set-meaning"
              label="Show meaning"
              checked={settings.showMeaning}
              onChange={(v) => updateSettings({ showMeaning: v })}
            />
          </div>
        </section>

        {/* FEEDBACK */}
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary mb-2">
            Feedback
          </h2>
          <div className="divide-y divide-border/70">
            <Switch
              id="set-vib"
              label="Vibrate on each count"
              checked={settings.vibration}
              onChange={(v) => updateSettings({ vibration: v })}
            />
            <Switch
              id="set-chime"
              label="Completion chime"
              checked={settings.completionChime}
              onChange={(v) => updateSettings({ completionChime: v })}
            />
            <Switch
              id="set-wake"
              label="Keep screen awake while counting"
              checked={settings.keepScreenAwake}
              onChange={(v) => updateSettings({ keepScreenAwake: v })}
            />
          </div>
        </section>

        {/* ACCESSIBILITY */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Accessibility
          </h2>
          <div className="space-y-2 pb-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="set-size" className="font-medium text-foreground">
                Counter size
              </label>
              <span className="text-xs tabular-nums text-primary font-medium">
                {Math.round(settings.counterSize * 100)}%
              </span>
            </div>
            <input
              id="set-size"
              type="range"
              min="0.8"
              max="1.3"
              step="0.05"
              value={settings.counterSize}
              onChange={(e) => updateSettings({ counterSize: Number(e.target.value) })}
              className="sanctuary-slider"
            />
          </div>
          <div className="divide-y divide-border/70 border-t border-border/70">
            <Switch
              id="set-motion"
              label="Reduce motion"
              checked={settings.reducedMotion}
              onChange={(v) => updateSettings({ reducedMotion: v })}
            />
            <Switch
              id="set-hc"
              label="Higher contrast"
              checked={settings.highContrast}
              onChange={(v) => updateSettings({ highContrast: v })}
            />
          </div>
        </section>

        {/* YOUR DATA */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your data
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Everything is stored locally in this browser. Export a backup to keep it safe or move it
            to another device.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              Export backup
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
            >
              <Upload className="h-4 w-4" />
              Import backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              aria-label="Choose backup file"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Importing replaces your current counts, settings, history, bookmarks, and custom dhikr
            after validation and confirmation.
          </p>
          {statusMsg && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                statusMsg.kind === 'ok'
                  ? 'border border-primary/40 bg-primary/10 text-primary'
                  : 'border border-destructive/40 bg-destructive/10 text-destructive'
              }`}
            >
              {statusMsg.kind === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}
        </section>
      </div>

      {/* Confirm Import Modal */}
      <Modal
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title="Restore this backup?"
        subtitle="Review the backup summary before replacing your current device data."
      >
        {pendingImport && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-border bg-background p-4 space-y-1.5 tabular-nums">
              <div>Exported: {new Date(pendingImport.exportedAt).toLocaleString()}</div>
              <div>Active count: {pendingImport.counter.count} / {pendingImport.counter.target}</div>
              <div>Saved sessions: {pendingImport.history.length}</div>
              <div>Custom dhikr: {pendingImport.customDhikr.length}</div>
              <div>Quran bookmarks: {pendingImport.bookmarks.length}</div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="cursor-pointer rounded-xl border border-border px-4 py-2 font-medium text-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmImport}
                className="cursor-pointer rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90"
              >
                Restore backup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
