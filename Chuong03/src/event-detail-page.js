import { getClub, getEvent } from './api.js';
import { getClubImage } from './club-images.js';
import {
  createEventMeta,
  createTime,
  renderStatus,
} from './render.js';
import {
  getSeatsLeft,
  getSeatStatus,
} from './utils/format.ts';

const statusBox = document.querySelector('#detail-status');
const article = document.querySelector('#event-detail');

/** Phần tử có data-field="…" trong khung chi tiết */
function field(name) {
  return article.querySelector(`[data-field="${name}"]`);
}

function getEventIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function fillDetail(event, clubName) {
  document.title = `${event.name} · EduHub Web`;

  field('meta').replaceChildren(createEventMeta(event, clubName));
  field('name').textContent = event.name;
  field('club').textContent = clubName;
  field('time').replaceChildren(createTime(event.startTime));
  field('location').textContent = event.location;
  field('seats').textContent =
    `${event.capacity} (còn ${getSeatsLeft(event)} chỗ)`;
  field('description').textContent = event.description;

  if (getSeatStatus(event) === 'full') {
    field('cta').textContent = 'Sự kiện đã hết chỗ.';
  } else {
    field('cta').textContent =
      'Đăng ký tham gia sự kiện cần tài khoản thành viên.';
  }

  const image = field('image');
  image.src = getClubImage(event.clubId);
  image.alt = `Biểu tượng ${clubName}`;

  statusBox.replaceChildren();
  article.hidden = false;
}

async function loadDetail() {
  const id = getEventIdFromUrl();

  if (!id) {
    renderStatus(
      statusBox,
      'empty',
      'Thiếu mã sự kiện. Vui lòng quay lại danh sách và chọn một sự kiện.'
    );
    article.hidden = true;
    return;
  }

  renderStatus(statusBox, 'loading', 'Đang tải sự kiện…');
  article.hidden = true;

  try {
    const event = await getEvent(id);

    let clubName = 'Câu lạc bộ';

    try {
      const club = await getClub(event.clubId);
      clubName = club.name;
    } catch {
      // Giữ tên dự phòng nếu API CLB không tải được.
    }

    fillDetail(event, clubName);
  } catch (error) {
    if (error.status === 404) {
      renderStatus(
        statusBox,
        'empty',
        'Không tìm thấy sự kiện này.'
      );
      return;
    }

    renderStatus(
      statusBox,
      'error',
      error.message,
      {
        label: 'Thử lại',
        onClick: loadDetail,
      }
    );
  }
}

loadDetail();