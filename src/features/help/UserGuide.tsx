import { useEffect } from 'react'
import type { RefObject } from 'react'

const guideGif = './src/assets/gifs/card-creator.gif'

export function UserGuide({
  dialog,
}: {
  dialog: RefObject<HTMLDialogElement | null>
}) {
  useEffect(() => {
    if (localStorage.getItem('modalGuiaVisto') !== 'true') {
      dialog.current?.showModal()
      localStorage.setItem('modalGuiaVisto', 'true')
    }
  }, [dialog])

  return (
    <dialog
      className="modal outline-none"
      id="modalGuia"
      ref={dialog}
      aria-labelledby="user-guide-heading"
    >
      <div className="modal-box bg-neutral-800 border border-neutral-700 flex flex-col gap-2 relative max-h-[70dvh]">
        <button
          type="button"
          aria-label="Fechar guia"
          className="hn hn-window-close-solid text-red-600 absolute top-2 right-2 hover:text-red-800 cursor-pointer"
          onClick={() => dialog.current?.close()}
        />
        <h1
          className="font-silkscreen font-bold text-lg"
          id="user-guide-heading"
        >
          Guia do Usuário
        </h1>
        <span className="w-full h-[2px] rounded-full bg-neutral-500"></span>
        <div className="flex flex-col gap-4 overflow-y-scroll outline-none">
          <p className="font-pixelify-sans text-md">
            Use Novo jogo na biblioteca para criar um card. Para editar ou
            excluir, escolha o botão correspondente e selecione um card. Os
            filtros e as configurações ficam na barra de ferramentas.
          </p>
          <img src={guideGif} alt="Demonstração do criador de cards" />
          <p className="font-pixelify-sans text-md">
            Os gamecards permitem imagens via link (gifs também funcionam).
          </p>
          <p className="font-pixelify-sans text-md">
            JACKPOT! As notas vão de D a SSS, sendo D a pior.
          </p>
          <div className="flex justify-center items-center gap-5 w-full">
            <div className="p-2 w-full flex justify-center items-center border-2 border-black score-D">
              <span className="text-3xl font-pixelify-sans select-none text-shadow-md/60">
                D
              </span>
            </div>
            <i className="hn hn-arrow-right text-white text-3xl"></i>
            <div className="p-2 w-full flex justify-center items-center border-2 border-black score-SSS">
              <span className="text-3xl font-pixelify-sans select-none text-shadow-md/60">
                SSS
              </span>
            </div>
          </div>
          <div className="alert alert-info">
            <i className="hn hn-info-circle-solid"></i>
            <span className="font-silkscreen text-xs">
              Você pode exportar sua database e ver os patch notes nas configs!
            </span>
          </div>
        </div>
        <span className="w-full h-[2px] rounded-full bg-neutral-500"></span>
      </div>
    </dialog>
  )
}
