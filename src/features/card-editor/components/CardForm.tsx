import { cardCreationDate, isCardDate } from '../../library/utils/cardDate'
import { SteamGridDbLogo } from './SteamGridDbLogo'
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
import {
  gameStatuses,
  isGameStatus,
  type LibraryGame,
} from '../../library/types/library'

const sections = [
  { id: 'game', label: 'Jogo' },
  { id: 'progress', label: 'Progresso' },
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
  const creationDate = game ? cardCreationDate(game.uid) : ''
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
    if (key === 'status' || key === 'completedManually' || key === 'cardDate')
      return
    setChanged(true)
    if (key !== 'color') setBack(key === 'desc')
  }
  function field(
    key: Exclude<
      keyof CardDraft,
      'earlyAccess' | 'contentKind' | 'status' | 'completedManually'
    >,
  ) {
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
  function loadPreset(name: string) {
    setSelectedPreset(name)
    if (Object.hasOwn(presets, name)) {
      const color = presets[name]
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
      setSection('progress')
      window.alert('Maximo de conquistas menor que o alcançado!')
      return
    }
    save(
      toCardValues(
        {
          ...draft,
          cardDate: draft.cardDate === creationDate ? '' : draft.cardDate,
        },
        editing,
      ),
    )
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
          <form
            className="card-form"
            id={editing ? 'cardEditor' : 'cardCreator'}
            noValidate
            onSubmit={submit}
          >
            <div className="card-form-layout">
              <div className="card-form-fields">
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
                  <div className="card-form-group">
                    <h3 className="font-silkscreen">Dados do jogo</h3>
                    <div className="card-form-pair">
                      <label className="card-form-text-field">
                        Título
                        <input
                          type="text"
                          required
                          placeholder="TITULO"
                          id="inputGameTitle"
                          {...field('title')}
                          className="font-silkscreen text-white"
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
                          className="font-silkscreen text-white"
                        />
                      </label>
                    </div>
                    <label className="card-form-text-field">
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
                    <label className="card-form-text-field">
                      Nota
                      <select
                        id="inputGameScore"
                        {...field('score')}
                        className="font-silkscreen"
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
                    {editing && (
                      <label className="card-form-text-field">
                        Data do card
                        <input
                          type="date"
                          aria-describedby="card-date-help"
                          {...field('cardDate')}
                        />
                        <small id="card-date-help">
                          Por padrão, usa a data em que o card foi criado.
                        </small>
                      </label>
                    )}
                  </div>
                  <div className="card-form-group">
                    <label htmlFor="inputGameDesc" className="font-silkscreen">
                      Descrição do verso
                    </label>
                    <textarea
                      className="card-form-description font-pixelify-sans"
                      placeholder="Descrição no verso do card"
                      id="inputGameDesc"
                      {...field('desc')}
                    />
                  </div>
                </section>
                <section
                  id="card-form-progress"
                  hidden={section !== 'progress'}
                  className="card-form-section"
                  aria-label="Progresso"
                >
                  <div className="card-form-group">
                    <h3 className="font-silkscreen">Progresso</h3>
                    <label className="card-form-text-field">
                      Status
                      <select
                        value={draft.status}
                        onChange={(event) => {
                          const status = event.target.value
                          update('status', isGameStatus(status) ? status : '')
                        }}
                      >
                        <option value="">Sem status</option>
                        {Object.entries(gameStatuses).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                    {Number(draft.maxachievements) <= 0 ? (
                      <label className="card-form-completion font-pixelify-sans">
                        <span>
                          <input
                            type="checkbox"
                            checked={draft.completedManually}
                            onChange={(event) =>
                              update('completedManually', event.target.checked)
                            }
                          />
                          Marcar como 100%
                        </span>
                        <small>
                          Disponível para jogos sem conquistas cadastradas.
                        </small>
                      </label>
                    ) : (
                      <p className="font-pixelify-sans">
                        O 100% é calculado pelas conquistas cadastradas.
                      </p>
                    )}
                  </div>
                  <div className="card-form-group">
                    <h3 className="font-silkscreen">CONQUISTAS</h3>
                    <div className="card-form-pair">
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
                  <div className="card-form-group">
                    <h3 className="font-silkscreen">Tempo de jogo</h3>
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
                  </div>
                </section>
                <section
                  id="card-form-appearance"
                  hidden={section !== 'appearance'}
                  className="card-form-section"
                  aria-label="Aparência"
                >
                  <div className="card-form-group">
                    <div className="card-form-group-heading">
                      <h3 className="font-silkscreen">Capa</h3>
                      <div className="card-form-cover-actions">
                        <button
                          type="button"
                          className="flex flex-row gap-1 justify-center items-center bg-stone-800 rounded-md border border-stone-700 px-1 cursor-pointer hover:scale-105"
                          onClick={searchSteam}
                        >
                          <i
                            className="hn hn-steam select-none"
                            aria-hidden="true"
                          />
                          <span className="font-silkscreen select-none">
                            Steam
                          </span>
                        </button>
                        <a
                          className="steamgriddb-cover-button font-silkscreen select-none"
                          href="https://www.steamgriddb.com/"
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Abrir SteamGridDB em outra aba"
                        >
                          <SteamGridDbLogo />
                          SteamGridDB <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    </div>
                    <label className="card-form-text-field">
                      Link da imagem ou GIF
                      <input
                        type="text"
                        placeholder="https://"
                        id="inputGameImg"
                        {...field('imglink')}
                      />
                    </label>
                    <div className="card-form-pair">
                      <label className="card-form-text-field">
                        Enquadramento
                        <select id="inputGameImgStyle" {...field('imgStyle')}>
                          <option value="" disabled>
                            Escolha um estilo
                          </option>
                          <option value="object-fill">Preencher</option>
                          <option value="object-cover">Cobrir</option>
                          <option value="object-fit">Cortar</option>
                          <option value="object-contain">Conter</option>
                        </select>
                      </label>
                      {['object-cover', 'object-contain'].includes(
                        draft.imgStyle,
                      ) && (
                        <label className="card-form-text-field">
                          Posição
                          <select id="inputGameImgPos" {...field('imgPos')}>
                            <option value="" disabled>
                              Escolha uma posição
                            </option>
                            <option value="object-left">Esquerda</option>
                            <option value="object-center">Centro</option>
                            <option value="object-right">Direita</option>
                          </select>
                        </label>
                      )}
                    </div>
                  </div>
                  <div className="card-form-group">
                    <h3 className="font-silkscreen">Fundo e presets</h3>
                    <div className="card-form-color-layout">
                      <label className="card-form-text-field card-form-color">
                        Cor
                        <input
                          type="color"
                          id="inputGameColor"
                          {...field('color')}
                        />
                      </label>
                      <div className="card-form-preset-fields">
                        <div className="card-form-inline">
                          <label className="card-form-text-field">
                            Nome do preset
                            <input
                              type="text"
                              placeholder="Ex.: Roxo"
                              id="inputGameColorPresetName"
                              value={presetName}
                              onChange={(event) =>
                                setPresetName(event.target.value)
                              }
                            />
                          </label>
                          <button
                            type="button"
                            className="card-form-action font-silkscreen"
                            id="inputGameColorPresetSave"
                            onClick={savePreset}
                          >
                            Salvar preset
                          </button>
                        </div>
                        <div className="card-form-inline">
                          <label className="card-form-text-field">
                            Presets salvos
                            <select
                              id="inputGameColorPresetList"
                              value={selectedPreset}
                              onChange={(event) =>
                                loadPreset(event.target.value)
                              }
                            >
                              <option disabled value="">
                                Selecione
                              </option>
                              {Object.keys(presets).map((name) => (
                                <option key={name} value={name}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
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
                <CardPreview
                  draft={draft}
                  back={back}
                  changed={changed}
                  cardDate={
                    isCardDate(draft.cardDate) ? draft.cardDate : creationDate
                  }
                />
              </section>
            </div>
            <div className="card-form-footer">
              <input
                type="submit"
                value={editing ? 'Salvar alterações' : 'Criar card'}
                className="card-form-submit btn font-silkscreen"
              />
            </div>
          </form>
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
