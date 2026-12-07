"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useSyncExternalStore } from "react"
import { getSavedRevision, loadSaved, subscribeSaved } from "@/lib/saved/library"
import { emptySaved, type SavedSnapshot } from "@/lib/saved/types"

const SavedContext = createContext<SavedSnapshot>(emptySaved)

export function SavedProvider({ children }: { children: ReactNode }) {
  const revision = useSyncExternalStore(subscribeSaved, getSavedRevision, () => 0)
  const [snapshot, setSnapshot] = useState<SavedSnapshot>(emptySaved)

  useEffect(() => {
    let cancel = false
    void loadSaved().then((next) => {
      if (!cancel) setSnapshot(next)
    })
    return () => {
      cancel = true
    }
  }, [revision])

  return <SavedContext.Provider value={snapshot}>{children}</SavedContext.Provider>
}

export function useSavedSnapshot(): SavedSnapshot {
  return useContext(SavedContext)
}
