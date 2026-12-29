// Form tạo tài khoản thành viên: kiểm dữ liệu ở trình duyệt, gửi POST /api/auth/register,
// rồi hiện kết quả. Lỗi của trình duyệt và lỗi server (400, 409) hiện cùng một chỗ: dưới từng ô.
import { clearDraft, restoreDraft, saveDraft } from './register-draft.js';
import { el } from './render.js';
import { ApiError, registerMember } from './api.js';

const form = document.querySelector('#register-form');
const alertBox = document.querySelector('#form-alert');
const submitButton = form.querySelector('button[type="submit"]');

/** FormData đọc mọi ô theo thuộc tính name — không cần querySelector từng ô */
function readForm() {
  const data = new FormData(form);

  return {
    studentId: String(data.get('studentId') ?? '').trim(),
    name: String(data.get('name') ?? '').trim(),
    email: String(data.get('email') ?? '').trim(),
    password: String(data.get('password') ?? ''),
    passwordConfirm: String(data.get('passwordConfirm') ?? ''),
    agree: data.has('agree'),
  };
}

/**
 * Kiểm dữ liệu trước khi gửi. Trả về lỗi theo đúng dạng `errors` server gửi về
 * ({ email: ['…'] }) để dùng chung hàm showFieldErrors. Object rỗng = hợp lệ.
 */
function validate(values) {
  const errors = {};
  const addError = (field, message) => {
    (errors[field] ??= []).push(message);
  };

  if (!/^\d{10}$/.test(values.studentId)) {
    addError('studentId', 'Mã sinh viên phải gồm đúng 10 chữ số.');
  }
  if (values.name.length < 2) {
    addError('name', 'Họ và tên phải có ít nhất 2 ký tự.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    addError('email', 'Email không hợp lệ.');
  }
  if (values.password.length < 8) {
    addError('password', 'Mật khẩu phải có ít nhất 8 ký tự.');
  }
  if (values.passwordConfirm !== values.password) {
    addError('passwordConfirm', 'Mật khẩu nhập lại không khớp.');
  }
  if (!values.agree) {
    addError('agree', 'Bạn phải đồng ý với nội quy sinh hoạt câu lạc bộ.');
  }

  return errors;
}

// ---- Hiện thông báo ----

function clearMessages() {
  alertBox.replaceChildren();
  for (const box of form.querySelectorAll('[data-error-for]')) box.textContent = '';
  for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
}

function showFieldErrors(errors) {
  let firstField = null;

  for (const [fieldName, messages] of Object.entries(errors)) {
    const errorBox = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (errorBox) {
      errorBox.textContent = messages.join(' ');
    }

    const input = form.elements[fieldName];
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      firstField ??= input;
    }
  }

  if (firstField) {
    firstField.focus();
  }
}

function showAlert(kind, message) {
  const role = kind === 'error' ? 'alert' : 'status';
  alertBox.replaceChildren(el('p', { className: `alert alert--${kind}`, text: message, attrs: { role } }));
}

function setSubmitting(isSubmitting) {
  // Khoá nút khi đang gửi: bấm hai lần sẽ gửi hai request
  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? 'Đang gửi…' : 'Tạo tài khoản';
}

// ---- Gửi form ----

async function handleSubmit(event) {
  event.preventDefault(); // không để trình duyệt tự gửi form và tải lại trang
  clearMessages();

  const values = readForm();
  const errors = validate(values);
  if (Object.keys(errors).length > 0) {
    showFieldErrors(errors);
    return;
  }

  setSubmitting(true);

  try {
    const member = await registerMember(values);
    form.reset();
    showAlert(
      'success',
      `Đã tạo tài khoản cho ${member.name} (${member.email}).`
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      showFieldErrors({ email: [error.message] });
      showAlert('error', error.message);
    } else if (error instanceof ApiError && error.status === 400) {
      showFieldErrors(error.fieldErrors);
      showAlert('error', error.message);
    } else {
      showAlert(
        'error',
        error instanceof ApiError
          ? error.message
          : 'Không thể tạo tài khoản. Vui lòng thử lại.'
      );
    }
  } finally {
    setSubmitting(false);
  }
}

form.addEventListener('submit', handleSubmit);
form.addEventListener('reset', () => {
  clearMessages();
  clearDraft();
});

// (Challenge ch3-T7) nháp tự lưu mỗi lần gõ, tự điền lại khi mở trang
form.addEventListener('input', () => saveDraft(form));
restoreDraft(form);
