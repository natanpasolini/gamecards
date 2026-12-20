import { useEffect, useRef, useState } from 'react'
import { CardForm } from './features/card-editor/components/CardForm'
import type { CardValues } from './features/card-editor/cardDraft'
import { UserGuide } from './features/help/UserGuide'
import { Library } from './features/library/components/Library'
import { LibraryHeader } from './features/library/components/LibraryHeader'
import {
  nextGameId,
  normalizeBackup,
  persistGames,
  persistPresets,
  type SavedLibrary,
} from './features/library/services/legacyStorage'
import type { CardMode, LibraryGame } from './features/library/types/library'
import type { PresetBackup } from './features/library/types/legacy'
import { Footer } from './features/navigation/Footer'
import { MobileMenu } from './features/navigation/MobileMenu'
import { Toolbar } from './features/navigation/Toolbar'
import { SettingsPanel } from './features/settings/components/SettingsPanel'
import {
  readPageSize,
  storePageSize,
  type PageSize,
} from './features/settings/pageSize'

const cursors: Record<CardMode, string> = {
  default: 'default',
  edit: "url('./src/assets/cursor-edit.svg') 0 32, crosshair",
  trash: "url('./src/assets/cursor-trash.svg') 0 0, crosshair",
}

export function App({ saved }: { saved: SavedLibrary | null }) {
  const [storedGames, setGames] = useState(saved?.games ?? null)
  const games = storedGames ?? []
  const [presets, setPresets] = useState<PresetBackup>(
    () => saved?.presets ?? { default: '#542989' },
  )
  const [pageSize, setPageSize] = useState(readPageSize)
  const [mode, setMode] = useState<CardMode>('default')
  const [libraryRevision, setLibraryRevision] = useState(0)
  const [form, setForm] = useState<{ game?: LibraryGame } | null>(null)
  const guide = useRef<HTMLDialogElement>(null)
  const settings = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    document.body.style.cursor = cursors[mode]
    return () => {
      document.body.style.cursor = ''
    }
  }, [mode])

  function openCardForm(game?: LibraryGame) {
    setMode('default')
    setForm({ game })
  }

  function updateGames(values: LibraryGame[]) {
    persistGames(values)
    setGames(values)
    setLibraryRevision((revision) => revision + 1)
  }

  function updatePresets(values: PresetBackup) {
    persistPresets(values)
    setPresets(values)
  }

  function saveCard(values: CardValues) {
    const game = form?.game
    if (game) {
      updateGames(
        games.map((entry) =>
          entry === game ? { ...entry, ...values } : entry,
        ),
      )
    } else {
      updateGames([...games, { ...values, uid: nextGameId(games) }])
    }
  }

  function changePageSize(size: PageSize) {
    storePageSize(size)
    setPageSize(size)
    setLibraryRevision((revision) => revision + 1)
  }

  const openGuide = () => guide.current?.showModal()
  const openSettings = () => settings.current?.showModal()
  const create = () => openCardForm()

  return (
    <>
      {form && (
        <CardForm
          game={form.game}
          initialPresets={presets}
          close={() => setForm(null)}
          save={saveCard}
          storePreset={(name, color) =>
            updatePresets({ ...presets, [name]: color })
          }
        />
      )}
      <header className="flex flex-col justify-center items-center min-h-[200px] w-full bg-stone-900">
        <LibraryHeader count={storedGames?.length} />
      </header>
      <Library
        key={libraryRevision}
        games={games}
        pageSize={pageSize}
        refreshed={Boolean(storedGames || libraryRevision)}
        actions={{
          mode,
          create,
          edit: (uid) => {
            const game = games.find(
              (entry) => String(entry.uid) === String(uid),
            )
            if (game) openCardForm(game)
          },
          remove: (uid) => {
            const index = games.findIndex(
              (entry) => String(entry.uid) === String(uid),
            )
            if (index >= 0)
              updateGames(games.filter((_, position) => position !== index))
          },
        }}
        renderToolbar={(filters) => (
          <Toolbar
            filters={filters}
            mode={mode}
            create={create}
            openGuide={openGuide}
            openSettings={openSettings}
            toggleMode={(selected) =>
              setMode((current) =>
                current === selected ? 'default' : selected,
              )
            }
          />
        )}
      />
      <MobileMenu openGuide={openGuide} openSettings={openSettings} />
      <Footer />
      <SettingsPanel
        dialog={settings}
        games={games}
        presets={presets}
        pageSize={pageSize}
        changePageSize={changePageSize}
        importGames={(backup) => updateGames(normalizeBackup(backup))}
        savePresets={updatePresets}
      />
      <UserGuide dialog={guide} />
    </>
  )
}
