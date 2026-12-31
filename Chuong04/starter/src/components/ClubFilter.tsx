import { clubs } from '../data'

type ClubFilterProps = {
  value: string
  onChange: (value: string) => void
}

export function ClubFilter({ value, onChange }: ClubFilterProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="club-filter" className="font-semibold">
        Câu lạc bộ
      </label>
      <select
        id="club-filter"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-md border border-line bg-surface px-3 text-ink"
      >
        <option value="">Tất cả CLB</option>
        {clubs.map((club) => (
          <option key={club.id} value={club.id}>
            {club.name}
          </option>
        ))}
      </select>
    </div>
  )
}
