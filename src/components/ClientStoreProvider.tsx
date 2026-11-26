"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";

export interface SavedSearch {
  id: string;
  label: string;
  queryString: string;
  createdAt: string;
}

interface StoreSnapshot {
  favorites: string[];
  compareIds: string[];
  savedSearches: SavedSearch[];
}

interface ClientStoreContextValue extends StoreSnapshot {
  hydrated: boolean;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  toggleCompare: (id: string) => void;
  isCompared: (id: string) => boolean;
  clearCompare: () => void;
  saveSearch: (label: string, queryString: string) => void;
  removeSavedSearch: (id: string) => void;
}

const STORAGE_KEY = "autotori_user_store_v1";
const EMPTY_SNAPSHOT: StoreSnapshot = {
  favorites: [],
  compareIds: [],
  savedSearches: [],
};

let cachedRaw: string | null = null;
let cachedSnapshot: StoreSnapshot = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();

function readSnapshot(): StoreSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_SNAPSHOT;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds : [],
      savedSearches: Array.isArray(parsed.savedSearches)
        ? parsed.savedSearches
        : [],
    };
    return cachedSnapshot;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function writeSnapshot(next: StoreSnapshot) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage quota errors
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeHydrated = () => () => {};

const ClientStoreContext = createContext<ClientStoreContextValue | null>(null);

export function ClientStoreProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => EMPTY_SNAPSHOT
  );
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const toggleFavorite = (id: string) => {
    const current = readSnapshot();
    const exists = current.favorites.includes(id);
    writeSnapshot({
      ...current,
      favorites: exists
        ? current.favorites.filter((item) => item !== id)
        : [...current.favorites, id],
    });
  };

  const isFavorite = (id: string) => snapshot.favorites.includes(id);

  const toggleCompare = (id: string) => {
    const current = readSnapshot();
    const exists = current.compareIds.includes(id);
    const nextCompare = exists
      ? current.compareIds.filter((item) => item !== id)
      : current.compareIds.length >= 3
      ? [...current.compareIds.slice(1), id]
      : [...current.compareIds, id];
    writeSnapshot({ ...current, compareIds: nextCompare });
  };

  const isCompared = (id: string) => snapshot.compareIds.includes(id);

  const clearCompare = () => {
    const current = readSnapshot();
    writeSnapshot({ ...current, compareIds: [] });
  };

  const saveSearch = (label: string, queryString: string) => {
    const current = readSnapshot();
    if (current.savedSearches.some((s) => s.queryString === queryString)) return;
    writeSnapshot({
      ...current,
      savedSearches: [
        {
          id: `srch-${Date.now()}`,
          label,
          queryString,
          createdAt: new Date().toISOString(),
        },
        ...current.savedSearches,
      ],
    });
  };

  const removeSavedSearch = (id: string) => {
    const current = readSnapshot();
    writeSnapshot({
      ...current,
      savedSearches: current.savedSearches.filter((s) => s.id !== id),
    });
  };

  return (
    <ClientStoreContext.Provider
      value={{
        favorites: snapshot.favorites,
        compareIds: snapshot.compareIds,
        savedSearches: snapshot.savedSearches,
        hydrated,
        toggleFavorite,
        isFavorite,
        toggleCompare,
        isCompared,
        clearCompare,
        saveSearch,
        removeSavedSearch,
      }}
    >
      {children}
    </ClientStoreContext.Provider>
  );
}

export function useClientStore() {
  const ctx = useContext(ClientStoreContext);
  if (!ctx) {
    throw new Error("useClientStore must be used inside ClientStoreProvider");
  }
  return ctx;
}
