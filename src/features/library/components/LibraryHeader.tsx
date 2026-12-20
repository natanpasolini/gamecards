import { formatGameCount } from '../utils/formatGameCount'

export function LibraryHeader({ count }: { count?: number }) {
  return (
    <>
      <h1 className="text-[40px] md:text-[72px] title font-silkscreen text-center">
        My Gamecards
      </h1>
      <h1
        className="text-[20px] md:text-[40px] font-silkscreen text-center"
        id="headerGameCount"
      >
        {formatGameCount(count)}
      </h1>
    </>
  )
}
