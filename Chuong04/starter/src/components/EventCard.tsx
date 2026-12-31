import { Link } from 'react-router'
import { findClub, getClubImage } from '../data'
import { formatEventTime } from '../lib/format'
import { isAlmostFull, seatsLeft } from '../lib/events'
import type { EventItem } from '../types'

type EventCardProps = {
  event: EventItem
  past?: boolean // sự kiện đã diễn ra → làm mờ, không hiện số chỗ
}

// TODO(ch4-T1): Dựng card sự kiện giống .event-card của Ch02 bằng class Tailwind:
//  - Ảnh CLB: getClubImage(event.clubId), alt "Biểu tượng <tên CLB>" (findClub trong ../data)
//  - Nhãn tên CLB; nhãn "Sắp hết chỗ" (isAlmostFull), "Hết chỗ" (seatsLeft = 0), "Đã diễn ra" (past)
//  - Tên sự kiện là <Link to={`/events/${event.id}`}> phủ cả card (after:absolute after:inset-0)
//  - <time dateTime=…>{formatEventTime(event.startTime)}</time> · địa điểm; mô tả
//  - Chưa diễn ra thì có dòng "Còn x/y chỗ" ở đáy card
//  Chạy `npm run test:watch` để xem src/components/EventCard.test.tsx chuyển xanh.
export function EventCard({ event, past = false }: EventCardProps) {
  const club = findClub(event.clubId)
  const clubName = club?.name ?? 'CLB'
  const left = seatsLeft(event)

  return (
    <article
      className={
        past
          ? 'relative h-full rounded-md border border-line bg-surface p-6 opacity-75'
          : 'relative h-full rounded-md border border-line bg-surface p-6'
      }
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={getClubImage(event.clubId)}
            alt={`Biểu tượng ${clubName}`}
            className="h-12 w-12 rounded-full object-cover"
          />
          <span className="text-sm font-semibold text-ink-muted">{clubName}</span>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {past && (
            <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-ink-muted">
              Đã diễn ra
            </span>
          )}
          {!past && left === 0 && (
            <span className="rounded-full bg-danger px-3 py-1 text-xs font-bold text-white">
              Hết chỗ
            </span>
          )}
          {!past && isAlmostFull(event) && (
            <span className="rounded-full bg-warning-soft px-3 py-1 text-xs font-bold text-warning">
              Sắp hết chỗ
            </span>
          )}
        </div>
      </div>

      <h3 className="mb-2 text-lg font-bold text-primary">
        <Link
          to={`/events/${event.id}`}
          className="after:absolute after:inset-0"
        >
          {event.name}
        </Link>
      </h3>

      <time dateTime={event.startTime} className="block text-sm font-semibold">
        {formatEventTime(event.startTime)}
      </time>
      <p className="mt-1 text-sm text-ink-muted">{event.location}</p>
      <p className="mt-3 text-ink-muted">{event.description}</p>

      {!past && (
        <p className="mt-4 border-t border-line pt-3 text-sm font-semibold">
          Còn {left}/{event.capacity} chỗ
        </p>
      )}
    </article>
  )
}
