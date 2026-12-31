import { Link, useParams } from 'react-router'
import { PageContainer } from '../components/PageContainer'
import { findClub, findEvent, getClubImage } from '../data'
import { formatEventTime } from '../lib/format'
import { seatsLeft } from '../lib/events'
import { NotFoundPage } from './NotFoundPage'

export function EventDetailPage() {
  const { eventId } = useParams()
  const event = eventId ? findEvent(eventId) : undefined

  if (!event) {
    return <NotFoundPage message="Không tìm thấy sự kiện này…" />
  }

  const club = findClub(event.clubId)
  const clubName = club?.name ?? 'CLB'
  const left = seatsLeft(event)

  return (
    <PageContainer>
      <Link to="/events" className="text-primary underline underline-offset-4">
        ← Quay lại lịch sự kiện
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article>
          <h1>{event.name}</h1>
          <p className="mt-2 text-lg text-ink-muted">Do {clubName} tổ chức</p>

          <img
            src={getClubImage(event.clubId)}
            alt={`Biểu tượng ${clubName}`}
            className="mt-6 h-56 w-full rounded-md object-contain"
          />

          <section className="mt-8" aria-labelledby="noi-dung-su-kien">
            <h2 id="noi-dung-su-kien">Nội dung</h2>
            <p className="mt-3 text-lg text-ink-muted">{event.description}</p>
          </section>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-line bg-surface p-6">
            <h2>Thông tin chung</h2>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-semibold">Thời gian</dt>
                <dd className="mt-1 text-ink-muted">
                  <time dateTime={event.startTime}>{formatEventTime(event.startTime)}</time>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Địa điểm</dt>
                <dd className="mt-1 text-ink-muted">{event.location}</dd>
              </div>
              <div>
                <dt className="font-semibold">Số chỗ</dt>
                <dd className="mt-1 text-ink-muted">Còn {left}/{event.capacity} chỗ</dd>
              </div>
            </dl>

            <Link
              to="/register"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-6 py-2 text-center font-semibold text-on-primary hover:bg-primary-hover"
            >
              Đăng ký thành viên để giữ chỗ
            </Link>
          </div>
        </aside>
      </div>
    </PageContainer>
  )
}
