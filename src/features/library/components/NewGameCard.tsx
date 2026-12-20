export function NewGameCard({ onCreate }: { onCreate: () => void }) {
  return (
    <div
      className="flex flex-row justify-center items-center w-full gap-4"
      id="newGameCard"
    >
      <div className="hover-3d">
        <figure>
          <div className="w-[295px] h-[295px] md:w-[350px] md:h-[350px] xl:w-[400px] xl:h-[400px] rounded-xl flex flex-col justify-center items-center pt-5 shadow-md backdrop-blur-md border border-neutral-700">
            <button
              type="button"
              aria-label="Criar primeiro card"
              className="flex relative justify-center items-center w-[36px] h-[36px] rounded-full border-neutral-700 bg-neutral-800 p-2 transition duration-300 cursor-pointer group hover:bg-neutral-700"
              onClick={onCreate}
            >
              <i className="hn hn-plus inline-block absolute text-white text-xl transition duration-300 opacity-100 group-hover:opacity-0"></i>
              <i className="hn hn-plus-solid inline-block absolute text-white text-xl transition duration-300 opacity-0 group-hover:opacity-100 group-hover:scale-110"></i>
            </button>
            <h3 className="font-silkscreen select-none">Novo Jogo</h3>
          </div>
        </figure>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
  )
}
