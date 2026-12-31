type SearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="event-search" className="font-semibold">
        Tìm theo tên
      </label>
      <input
        id="event-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-md border border-line bg-surface px-3 text-ink"
      />
    </div>
  )
}
