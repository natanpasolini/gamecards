import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { CardPreview } from './CardPreview'
import { SteamCoverPicker } from './SteamCoverPicker'
import {
  cardBackground,
  createDraft,
  toCardValues,
  type CardDraft,
  type CardValues,
} from '../cardDraft'
import type { LibraryGame } from '../../library/types/library'

type Props = {
  game?: LibraryGame
  initialPresets: Record<string, string>
  close: () => void
  save: (values: CardValues) => void
  storePreset: (name: string, color: string) => void
}

export function CardForm({
  game,
  initialPresets,
  close,
  save,
  storePreset,
}: Props) {
  const editing = game !== undefined
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(() => createDraft(game))
  const [presets, setPresets] = useState(initialPresets)
  const [presetName, setPresetName] = useState('')
  const [selectedPreset, setSelectedPreset] = useState('')
  const [back, setBack] = useState(false)
  const [changed, setChanged] = useState(false)
  const [steamQuery, setSteamQuery] = useState('')

  useLayoutEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  function update(key: keyof CardDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }))
    setChanged(true)
    if (key !== 'color') setBack(key === 'desc')
  }
  function field(key: keyof CardDraft) {
    return {
      value: draft[key],
      onChange: (
        event: ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => update(key, event.target.value),
    }
  }
  function clamp(key: 'year' | 'hours', min: number, max: number) {
    const value = draft[key]
    if (value && Number(value) > max) update(key, String(max))
    if (key === 'year' && value && Number(value) < min) update(key, String(min))
  }
  function savePreset() {
    if (!presetName.trim()) {
      window.alert('Nome vazio ou inválido!')
      return
    }
    storePreset(presetName, draft.color)
    setPresets((current) => ({ ...current, [presetName]: draft.color }))
    setSelectedPreset('')
  }
  function loadPreset() {
    if (Object.hasOwn(presets, selectedPreset)) {
      const color = presets[selectedPreset]
      if (/^#[0-9a-f]{6}$/i.test(color)) update('color', color)
    }
  }
  function searchSteam() {
    const query = draft.title.trim()
    if (!query) {
      window.alert('Nome de jogo inválido ou vazio.')
      return
    }
    setSteamQuery(query)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (Number(draft.maxachievements) < Number(draft.achievements)) {
      window.alert('Maximo de conquistas menor que o alcançado!')
      return
    }
    save(toCardValues(draft, editing))
    close()
  }
  return (
    <>
      <dialog
        className="modal"
        ref={dialog}
        id={editing ? 'modalCardEditor' : 'modalCardCreator'}
        onClose={close}
      >
        <div className="flex flex-col bg-neutral-800 border border-neutral-700 rounded-lg p-5 relative">
          <i
            className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
            onClick={close}
          ></i>
          <div className="flex flex-col gap-2 mb-2">
            <div className="font-silkscreen text-lg">
              {editing ? 'EDITOR' : 'NOVO JOGO'}
            </div>
            <span className="w-full h-[2px] bg-neutral-500 rounded-full"></span>
          </div>
          <div
            className={
              editing
                ? undefined
                : 'flex flex-row justify-center items-center md:gap-4 max-h-[400px]'
            }
          >
            {!editing && (
              <CardPreview draft={draft} back={back} changed={changed} />
            )}
            <div
              className={
                editing
                  ? 'w-[295px] lg:w-[400px]'
                  : 'w-[295px] lg:w-[400px] flex flex-col h-full'
              }
            >
              <form
                className="flex flex-col gap-4 max-h-[400px]"
                id={editing ? 'cardEditor' : 'cardCreator'}
                onSubmit={submit}
              >
                <h1 className="text-white font-silkscreen">Configurações</h1>
                <div className="flex flex-col gap-4 overflow-y-scroll outline-none py-1">
                  <div className="flex flex-row gap-4 rounded w-full">
                    <input
                      type="text"
                      required
                      placeholder="TITULO"
                      id="inputGameTitle"
                      {...field('title')}
                      className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                    />
                    <input
                      type="number"
                      required
                      min="1900"
                      max="2099"
                      onBlur={() => clamp('year', 1900, 2099)}
                      placeholder="ANO"
                      id="inputGameYear"
                      {...field('year')}
                      className="min-w-0 w-[20%] border-b border-white font-silkscreen text-white outline-none"
                    />
                  </div>
                  <div className="flex flex-col w-full">
                    <h1 className="text-white font-silkscreen">CONQUISTAS</h1>
                    <div className="flex flex-row gap-4 w-full">
                      <input
                        type="number"
                        placeholder="ALCANÇADAS"
                        id="inputGameAch"
                        {...field('achievements')}
                        className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                      />
                      <input
                        type="number"
                        placeholder="TOTAL"
                        id="inputGameMaxAch"
                        {...field('maxachievements')}
                        className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col w-full">
                    <h1 className="text-white font-silkscreen">HORAS & NOTA</h1>
                    <div className="flex flex-row gap-4 w-full">
                      <input
                        type="number"
                        step="0.1"
                        required
                        min="1"
                        max="100000"
                        onBlur={() => clamp('hours', 1, 100000)}
                        placeholder="HORAS"
                        id="inputGameHours"
                        {...field('hours')}
                        className="flex-1 min-w-0 border-b border-white font-silkscreen text-white outline-none"
                      />
                      <div className="flex flex-1 items-center rounded text-white relative min-w-[100px] max-w-[170px] group">
                        <select
                          id="inputGameScore"
                          {...field('score')}
                          className="peer z-1 pl-2 border rounded border-white appearance-none bg-transparent outline-none cursor-pointer w-full h-full font-silkscreen"
                        >
                          <option value="N/A" disabled>
                            NOTA
                          </option>
                          <option value="SSS">SSS</option>
                          <option value="SS">SS</option>
                          <option value="S">S</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                        <i className="hn hn-chevron-up absolute select-none z-0 right-3 text-[12px] peer-focus:rotate-180 transform transition"></i>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col w-full">
                    <div className="flex flex-row w-full items-center gap-2">
                      <h1 className="text-white font-silkscreen">FUNDO</h1>
                      <span
                        hidden={editing}
                        className="border border-transparent w-[24px] h-[24px] md:hidden"
                        id="previewcardCardMobile"
                        style={
                          !editing && changed
                            ? cardBackground(draft.color)
                            : undefined
                        }
                      ></span>
                    </div>
                    <div className="flex flex-row justify-start items-center gap-4 w-full h-[64px]">
                      <input
                        type="color"
                        className="min-w-[64px] h-full p-0 m-0 appearance-none bg-transparent cursor-pointer"
                        id="inputGameColor"
                        {...field('color')}
                      />
                      <div className="flex flex-1 flex-row justify-between gap-4">
                        <div className="flex flex-col justify-center items-center w-1/2 gap-2 h-full">
                          <input
                            type="text"
                            placeholder="Nome"
                            className="w-full flex-1 border-b border-white font-silkscreen text-white outline-none"
                            id="inputGameColorPresetName"
                            value={presetName}
                            onChange={(event) =>
                              setPresetName(event.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="text-[10px] gamecard-bg-basic border gamecard-border-basic rounded-md p-2 font-silkscreen duration-200 cursor-pointer hover:bg-white hover:text-black hover:scale-105 active:scale-95"
                            id="inputGameColorPresetSave"
                            onClick={savePreset}
                          >
                            Salvar
                          </button>
                        </div>
                        <div className="flex flex-col justify-between items-center w-1/2 gap-2 h-full">
                          <div className="flex flex-1 justify-center items-center w-full relative">
                            <select
                              className="peer z-1 pl-2 border rounded border-white appearance-none bg-transparent outline-none cursor-pointer w-full h-full font-silkscreen"
                              id="inputGameColorPresetList"
                              value={selectedPreset}
                              onChange={(event) =>
                                setSelectedPreset(event.target.value)
                              }
                            >
                              <option disabled value="">
                                PRESETS
                              </option>
                              {Object.keys(presets).map((name) => (
                                <option key={name} value={name}>
                                  {name}
                                </option>
                              ))}
                            </select>
                            <i className="hn hn-chevron-up absolute select-none z-0 right-2 text-[12px] peer-focus:rotate-180 transform transition"></i>
                          </div>
                          <div className="flex flex-1 justify-center items-center">
                            <button
                              type="button"
                              className="text-[10px] gamecard-bg-basic border gamecard-border-basic rounded-md p-2 font-silkscreen duration-200 cursor-pointer hover:bg-white hover:text-black hover:scale-105 active:scale-95"
                              onClick={loadPreset}
                            >
                              Carregar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col w-full gap-2">
                    <div className="flex flex-row gap-2">
                      <h1 className="text-white font-silkscreen">
                        IMAGEM OU GIF
                      </h1>
                      <div
                        className="flex flex-row gap-1 justify-center items-center bg-stone-800 rounded-md border border-stone-700 px-1 cursor-pointer hover:scale-105"
                        onClick={searchSteam}
                      >
                        <i className="hn hn-steam select-none"></i>
                        <p className="font-silkscreen select-none">Steam</p>
                      </div>
                    </div>
                    <div className="flex flex-row gap-4 w-full">
                      <input
                        type="text"
                        placeholder="link"
                        id="inputGameImg"
                        {...field('imglink')}
                        className="min-w-0 flex-1 border-b border-white font-silkscreen text-white outline-none"
                      />
                      <div className="flex flex-1 items-center rounded text-white relative min-w-[100px] max-w-[170px] group">
                        <select
                          id="inputGameImgStyle"
                          {...field('imgStyle')}
                          className="peer z-1 pl-2 border rounded border-white appearance-none bg-transparent outline-none cursor-pointer w-full h-full font-silkscreen"
                        >
                          <option value="" disabled>
                            ESTILO
                          </option>
                          <option value="object-fill">PREENCHER</option>
                          <option value="object-cover">COBRIR</option>
                          <option value="object-fit">CORTAR</option>
                          <option value="object-contain">CONTER</option>
                        </select>
                        <i className="hn hn-chevron-up absolute select-none z-0 right-3 text-[12px] peer-focus:rotate-180 transform transition"></i>
                      </div>
                      <div
                        className="flex flex-1 items-center rounded text-white relative min-w-[100px] max-w-[170px] group"
                        hidden={
                          !['object-cover', 'object-contain'].includes(
                            draft.imgStyle,
                          )
                        }
                      >
                        <select
                          id="inputGameImgPos"
                          {...field('imgPos')}
                          className="peer z-1 pl-2 border rounded border-white appearance-none bg-transparent outline-none cursor-pointer w-full h-full font-silkscreen"
                        >
                          <option value="" disabled>
                            POS
                          </option>
                          <option value="object-left">ESQUERDA</option>
                          <option value="object-center">CENTRO</option>
                          <option value="object-right">DIRETA</option>
                        </select>
                        <i className="hn hn-chevron-up absolute select-none z-0 right-3 text-[12px] peer-focus:rotate-180 transform transition"></i>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col w-full">
                    <h1 className="text-white font-silkscreen">DESCRIÇÃO</h1>
                    <div className="flex flex-row gap-4 w-full">
                      <textarea
                        placeholder="Digite aqui!"
                        id="inputGameDesc"
                        {...field('desc')}
                        className="min-w-0 w-full h-[100px] border border-white rounded-lg p-1 font-pixelify-sans text-white resize-none outline-none"
                      ></textarea>
                    </div>
                  </div>
                </div>
                <span className="w-full h-[2px] bg-neutral-500 rounded-full"></span>
                <div
                  className={
                    editing
                      ? 'flex justify-center items-center h-full'
                      : 'flex justify-center items-center flex-1'
                  }
                >
                  <input
                    type="submit"
                    value={editing ? 'Salvar' : 'Criar Card'}
                    className="btn gamecard-bg-basic gamecard-border-basic rounded-md p-2 font-silkscreen duration-200 cursor-pointer hover:bg-white hover:text-black hover:scale-105 active:scale-95"
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </dialog>
      {steamQuery && (
        <SteamCoverPicker
          query={steamQuery}
          close={() => setSteamQuery('')}
          select={(url) => {
            update('imglink', url)
            setSteamQuery('')
          }}
        />
      )}
    </>
  )
}
