import { useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { CardPreview } from './CardPreview'
import { SteamCoverPicker } from './SteamCoverPicker'
import './cardForm.css'
import {
  createDraft,
  toCardValues,
  type CardDraft,
  type CardValues,
} from '../cardDraft'
import type { LibraryGame } from '../../library/types/library'

const sections = [
  { id: 'game', label: 'Jogo' },
  { id: 'rating', label: 'Avaliação' },
  { id: 'appearance', label: 'Aparência' },
] as const

type FormSection = (typeof sections)[number]['id']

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
  const [section, setSection] = useState<FormSection>('game')
  const [back, setBack] = useState(false)
  const [changed, setChanged] = useState(editing)
  const [steamQuery, setSteamQuery] = useState('')

  useLayoutEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  function update<K extends keyof CardDraft>(key: K, value: CardDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setChanged(true)
    if (key !== 'color') setBack(key === 'desc')
  }
  function field(key: Exclude<keyof CardDraft, 'earlyAccess' | 'contentKind'>) {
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
    const invalid = event.currentTarget.querySelector<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >('input:invalid, select:invalid, textarea:invalid')
    if (invalid) {
      const owner = sections.find(({ id }) =>
        invalid.closest(`#card-form-${id}`),
      )
      if (owner) setSection(owner.id)
      requestAnimationFrame(() => invalid.reportValidity())
      return
    }
    if (Number(draft.maxachievements) < Number(draft.achievements)) {
      setSection('rating')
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
        aria-labelledby="card-form-heading"
        ref={dialog}
        id={editing ? 'modalCardEditor' : 'modalCardCreator'}
        onClose={close}
      >
        <div className="card-form-box bg-neutral-800 border border-neutral-700 rounded-lg">
          <button
            type="button"
            aria-label="Fechar formulário"
            className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
            onClick={close}
          />
          <div className="flex flex-col gap-2 mb-2">
            <div className="font-silkscreen text-lg" id="card-form-heading">
              {editing ? 'EDITAR JOGO' : 'NOVO JOGO'}
            </div>
            <span className="w-full h-[2px] bg-neutral-500 rounded-full"></span>
          </div>
          <div className="card-form-layout">
            <div className="card-form-fields">
              <form
                className="flex flex-col gap-4"
                id={editing ? 'cardEditor' : 'cardCreator'}
                noValidate
                onSubmit={submit}
              >
                <div
                  className="card-form-segments card-form-section-picker"
                  role="group"
                  aria-label="Seções do formulário"
                >
                  {sections.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-controls={'card-form-' + id}
                      aria-pressed={section === id}
                      onClick={() => setSection(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <section
                  id="card-form-game"
                  hidden={section !== 'game'}
                  className="card-form-section"
                  aria-label="Jogo"
                >
                  <div className="flex flex-row gap-4 rounded w-full">
                    <label className="card-form-text-field">
                      Título
                      <input
                        type="text"
                        required
                        placeholder="TITULO"
                        id="inputGameTitle"
                        {...field('title')}
                        className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                      />
                    </label>
                    <label className="card-form-text-field">
                      Ano
                      <input
                        type="number"
                        required
                        min="1900"
                        max="2099"
                        onBlur={() => clamp('year', 1900, 2099)}
                        placeholder="ANO"
                        id="inputGameYear"
                        {...field('year')}
                        className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                      />
                    </label>
                  </div>
                  <div className="card-form-classification font-pixelify-sans">
                    <label>
                      Tipo de conteúdo
                      <select
                        value={draft.contentKind}
                        onChange={(event) => {
                          const kind = event.target.value
                          update(
                            'contentKind',
                            kind === 'dlc' || kind === 'demo' ? kind : '',
                          )
                        }}
                      >
                        <option value="">Jogo base / sem selo</option>
                        <option value="dlc">DLC</option>
                        <option value="demo">Demo</option>
                      </select>
                    </label>
                    <label className="card-form-early-access">
                      <span>Early Access</span>
                      <input
                        role="switch"
                        type="checkbox"
                        checked={draft.earlyAccess}
                        onChange={(event) =>
                          update('earlyAccess', event.target.checked)
                        }
                      />
                    </label>
                  </div>
                  <div className="flex flex-col w-full">
                    <label
                      htmlFor="inputGameDesc"
                      className="font-pixelify-sans"
                    >
                      Descrição do verso
                    </label>
                    <div className="flex flex-row gap-4 w-full">
                      <textarea
                        placeholder="Descrição no verso do card"
                        id="inputGameDesc"
                        {...field('desc')}
                        className="min-w-0 w-full h-[100px] border border-white rounded-lg p-1 font-pixelify-sans text-white resize-none outline-none"
                      ></textarea>
                    </div>
                  </div>
                </section>
                <section
                  id="card-form-rating"
                  hidden={section !== 'rating'}
                  className="card-form-section"
                  aria-label="Avaliação"
                >
                  <div className="flex flex-col w-full">
                    <h1 className="text-white font-silkscreen">CONQUISTAS</h1>
                    <div className="flex flex-row gap-4 w-full">
                      <label className="card-form-text-field">
                        Alcançadas
                        <input
                          type="number"
                          placeholder="ALCANÇADAS"
                          id="inputGameAch"
                          {...field('achievements')}
                          className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                        />
                      </label>
                      <label className="card-form-text-field">
                        Total
                        <input
                          type="number"
                          placeholder="TOTAL"
                          id="inputGameMaxAch"
                          {...field('maxachievements')}
                          className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex flex-col w-full">
                    <h1 className="text-white font-silkscreen">HORAS & NOTA</h1>
                    <div className="flex flex-row gap-4 w-full">
                      <label className="card-form-text-field">
                        Horas jogadas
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
                          className="min-w-0 border-b border-white font-silkscreen text-white outline-none"
                        />
                      </label>
                      <label className="card-form-text-field">
                        Nota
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
                      </label>
                    </div>
                  </div>
                </section>
                <section
                  id="card-form-appearance"
                  hidden={section !== 'appearance'}
                  className="card-form-section"
                  aria-label="Aparência"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col w-full">
                      <h2 className="font-silkscreen">Fundo</h2>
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
                  </div>
                </section>
                <span className="w-full h-[2px] bg-neutral-500 rounded-full"></span>
                <div className="flex justify-center items-center">
                  <input
                    type="submit"
                    value={editing ? 'Salvar alterações' : 'Criar card'}
                    className="card-form-submit btn font-silkscreen"
                  />
                </div>
              </form>
            </div>
            <section
              className="card-form-preview"
              aria-labelledby="card-preview-heading"
            >
              <div className="card-preview-controls">
                <h2 id="card-preview-heading" className="font-silkscreen">
                  Prévia
                </h2>
                <div
                  className="card-form-segments"
                  role="group"
                  aria-label="Lado da prévia"
                >
                  <button
                    type="button"
                    aria-pressed={!back}
                    onClick={() => setBack(false)}
                  >
                    Frente
                  </button>
                  <button
                    type="button"
                    aria-pressed={back}
                    onClick={() => setBack(true)}
                  >
                    Verso
                  </button>
                </div>
              </div>
              <CardPreview draft={draft} back={back} changed={changed} />
            </section>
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
