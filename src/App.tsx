import {
  readSteamGridDbKey,
  storeSteamGridDbKey,
} from './features/steamgriddb/steamGridDb'
import { useCallback, useRef, useState } from 'react'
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
import type { LibraryGame } from './features/library/types/library'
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

const emptyGames: LibraryGame[] = []

export function App({ saved }: { saved: SavedLibrary | null }) {
  const [storedGames, setGames] = useState(saved?.games ?? null)
  const games = storedGames ?? emptyGames
  const [presets, setPresets] = useState<PresetBackup>(
    () => saved?.presets ?? { default: '#542989' },
  )
  const [pageSize, setPageSize] = useState(readPageSize)
  const [form, setForm] = useState<{ game?: LibraryGame } | null>(null)
  const [steamGridDb, setSteamGridDb] = useState(readSteamGridDbKey)

  const saveSteamGridDb = useCallback((key: string, remember: boolean) => {
    storeSteamGridDbKey(key, remember)
    setSteamGridDb({ key, remember })
  }, [])

  const guide = useRef<HTMLDialogElement>(null)
  const settings = useRef<HTMLDialogElement>(null)

  function openCardForm(game?: LibraryGame) {
    setForm({ game })
  }

  function updateGames(values: LibraryGame[]) {
    persistGames(values)
    setGames(values)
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
  }

  const openGuide = () => guide.current?.showModal()
  const openSettings = () => settings.current?.showModal()
  const create = () => openCardForm()

  return (
    <>
      {form && (
        <CardForm
          game={form.game}
          steamGridDbKey={steamGridDb.key}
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
        games={games}
        pageSize={pageSize}
        actions={{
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
        renderToolbar={(filters, filtering) => (
          <Toolbar
            filters={filters}
            filtering={filtering}
            openGuide={openGuide}
            openSettings={openSettings}
          />
        )}
      />
      <MobileMenu openGuide={openGuide} openSettings={openSettings} />
      <Footer />
      <SettingsPanel
        dialog={settings}
        steamGridDb={steamGridDb}
        saveSteamGridDb={saveSteamGridDb}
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
