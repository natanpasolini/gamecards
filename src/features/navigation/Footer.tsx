export function Footer() {
  return (
    <footer>
      <div className="flex flex-row justify-between items-center p-4 gap-6 w-full bg-neutral-800 z-10 box-shadow border border-neutral-700">
        <div className="flex flex-col justify-center items-center flex-1 gap-2">
          <p className="font-silkscreen text-center">
            Feito com 🎮 por Natan Pasolini
          </p>
          <div className="flex flex-row gap-2">
            <a
              className="flex flex-row gap-1 justify-center items-center bg-blue-800 rounded-md border border-blue-600 px-1 cursor-pointer hover:scale-105"
              href="https://www.linkedin.com/in/natan-pasolini/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="hn hn-linkedin select-none"></i>
              <p className="font-silkscreen select-none">LinkedIn</p>
            </a>
            <a
              className="flex flex-row gap-1 justify-center items-center bg-stone-800 rounded-md border border-stone-700 px-1 cursor-pointer hover:scale-105"
              href="https://github.com/natanpasolini"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="hn hn-github select-none"></i>
              <p className="font-silkscreen select-none">Github</p>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
