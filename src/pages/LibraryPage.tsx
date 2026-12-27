import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';
import { DHIKR_CATEGORIES } from '../data/dhikr';
import type { DhikrCategory, DhikrItem } from '../types';

type FilterId = 'all' | 'custom' | DhikrCategory;

export function LibraryPage() {
  const navigate = useNavigate();
  const {
    allDhikr,
    counter,
    selectDhikr,
    addCustomDhikr,
    updateCustomDhikr,
    deleteCustomDhikr,
  } = useApp();

  const [filter, setFilter] = useState<FilterId>('all');
  const [search, setSearch] = useState('');

  // Create/Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DhikrItem | null>(null);
  const [name, setName] = useState('');
  const [transliteration, setTransliteration] = useState('');
  const [meaning, setMeaning] = useState('');
  const [arabic, setArabic] = useState('');
  const [suggestedTarget, setSuggestedTarget] = useState('33');
  const [categories, setCategories] = useState<DhikrCategory[]>(['general']);
  const [formError, setFormError] = useState('');

  // Delete confirm state
  const [pendingDelete, setPendingDelete] = useState<DhikrItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDhikr.filter((item) => {
      if (filter === 'custom' && !item.isCustom) return false;
      if (filter !== 'all' && filter !== 'custom' && !item.categories.includes(filter)) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.arabic.includes(q)
      );
    });
  }, [allDhikr, filter, search]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setTransliteration('');
    setMeaning('');
    setArabic('');
    setSuggestedTarget('33');
    setCategories(['general']);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item: DhikrItem) => {
    setEditing(item);
    setName(item.name);
    setTransliteration(item.transliteration);
    setMeaning(item.meaning);
    setArabic(item.arabic);
    setSuggestedTarget(String(item.suggestedTarget));
    setCategories(item.categories.length ? item.categories : ['general']);
    setFormError('');
    setFormOpen(true);
  };

  const toggleCat = (cat: DhikrCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !arabic.trim()) {
      setFormError('Name and Arabic text are required.');
      return;
    }
    const targetNum = Math.max(1, Math.min(100000, Math.floor(Number(suggestedTarget) || 33)));
    const payload = {
      name: name.trim(),
      transliteration: transliteration.trim(),
      meaning: meaning.trim(),
      arabic: arabic.trim(),
      suggestedTarget: targetNum,
      categories: categories.length ? categories : (['general'] as DhikrCategory[]),
    };
    if (editing) {
      updateCustomDhikr(editing.id, payload);
    } else {
      addCustomDhikr(payload);
    }
    setFormOpen(false);
  };

  const handleCountThis = (id: string) => {
    selectDhikr(id, true);
    navigate('/');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8 lg:py-10 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
              Dhikr Library
            </h1>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Choose a dhikr to start counting. Translations are approximate meanings, kept separate
              from the Arabic text.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add your own
          </button>
        </header>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dhikr by name, transliteration, meaning, or Arabic"
            aria-label="Search dhikr"
            className="w-full rounded-xl border border-border bg-card py-3 ps-10 pe-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              ...DHIKR_CATEGORIES,
              { id: 'custom', label: 'My dhikr' },
            ] as { id: FilterId; label: string }[]
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                filter === c.id
                  ? 'border-primary bg-accent text-primary'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent/40'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <h2 className="text-lg font-medium text-foreground">
              {filter === 'custom' ? 'No custom dhikr yet' : 'No matching dhikr found'}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter === 'custom'
                ? 'Create your own dhikr phrase to track it right inside the counter.'
                : 'Try a different search term or switch categories.'}
            </p>
            {filter === 'custom' && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                <Plus className="h-4 w-4" />
                Add your own
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isCounting = counter.activeDhikrId === item.id;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    isCounting
                      ? 'border-primary/50 bg-accent/25'
                      : 'border-border bg-card'
                  }`}
                >
                  <div>
                    <div
                      className="font-arabic text-end text-2xl leading-relaxed text-foreground"
                      dir="rtl"
                      lang="ar"
                    >
                      {item.arabic}
                    </div>
                    <h2 className="mt-3 text-base font-medium text-foreground">
                      {!item.isCustom ? (
                        <Link to={`/dhikr/${item.slug}`} className="hover:text-primary hover:underline">
                          {item.name}
                        </Link>
                      ) : (
                        item.name
                      )}
                    </h2>
                    {item.transliteration && (
                      <div className="mt-0.5 text-xs font-medium text-primary">
                        {item.transliteration}
                      </div>
                    )}
                    {item.meaning && (
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {item.meaning}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-border/70">
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Suggested {item.suggestedTarget}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {item.isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(item)}
                            aria-label={`Delete ${item.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCountThis(item.id)}
                        className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          isCounting
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border bg-background text-foreground hover:bg-accent'
                        }`}
                      >
                        {isCounting ? 'Counting' : 'Count this'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Custom Dhikr Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit custom dhikr' : 'Add your own dhikr'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="dhikr-name" className="block text-xs font-medium text-foreground mb-1">
              Name *
            </label>
            <input
              id="dhikr-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rabbi zidni ilma"
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label htmlFor="dhikr-arabic" className="block text-xs font-medium text-foreground mb-1">
              Arabic text *
            </label>
            <input
              id="dhikr-arabic"
              type="text"
              dir="rtl"
              required
              value={arabic}
              onChange={(e) => setArabic(e.target.value)}
              placeholder="رَبِّ زِدْنِي عِلْمًا"
              className="font-arabic w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dhikr-translit" className="block text-xs font-medium text-foreground mb-1">
                Transliteration
              </label>
              <input
                id="dhikr-translit"
                type="text"
                value={transliteration}
                onChange={(e) => setTransliteration(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="dhikr-target" className="block text-xs font-medium text-foreground mb-1">
                Suggested target
              </label>
              <input
                id="dhikr-target"
                type="number"
                min={1}
                max={100000}
                value={suggestedTarget}
                onChange={(e) => setSuggestedTarget(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dhikr-meaning" className="block text-xs font-medium text-foreground mb-1">
              Meaning
            </label>
            <input
              id="dhikr-meaning"
              type="text"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-foreground mb-2">Categories</div>
            <div className="flex flex-wrap gap-2">
              {DHIKR_CATEGORIES.map((c) => {
                const active = categories.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCat(c.id)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-primary bg-accent text-primary'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {formError && <p className="text-xs text-destructive">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete custom dhikr?"
        subtitle={
          pendingDelete
            ? `“${pendingDelete.name}” will be removed from your library. Existing history records remain intact.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setPendingDelete(null)}
            className="cursor-pointer rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (pendingDelete) deleteCustomDhikr(pendingDelete.id);
              setPendingDelete(null);
            }}
            className="cursor-pointer rounded-xl bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90"
          >
            Delete
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
