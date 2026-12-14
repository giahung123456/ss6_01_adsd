import {useEffect, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './utils.js';

const createInitialForm = (roomId = '1', date = DEFAULT_BOOKING_DATE) => ({
  roomId: String(roomId || '1'),
  owner: CURRENT_USER,
  title: '',
  date: date || DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => createInitialForm(prefill?.roomId, prefill?.date));
  const [feedback, setFeedback] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        if (!ignore) setRooms(data);
      })
      .catch(() => {
        if (!ignore) {
          setFeedback({type: 'error', text: 'Không thể tải danh sách phòng họp. Vui lòng thử lại.'});
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!prefill?.version) return;
    setForm((prev) => ({
      ...prev,
      roomId: String(prefill.roomId),
      date: prefill.date || prev.date,
    }));
    setFeedback({type: '', text: ''});
  }, [prefill?.version, prefill?.roomId, prefill?.date]);

  const updateField = (name) => (event) => {
    setForm((prev) => ({...prev, [name]: event.target.value}));
  };

  const openDatePicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();

    if (!form.roomId || !trimmedTitle || !form.date || !form.startTime || !form.endTime) {
      setFeedback({type: 'error', text: 'Vui lòng nhập đầy đủ thông tin đặt phòng.'});
      return;
    }
    if (form.endTime <= form.startTime) {
      setFeedback({type: 'error', text: 'Giờ kết thúc phải sau giờ bắt đầu.'});
      return;
    }

    setSubmitting(true);
    setFeedback({type: '', text: ''});

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({
          roomId: form.roomId,
          owner: CURRENT_USER,
          title: trimmedTitle,
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        const selectedRoom = rooms.find((room) => String(room.id) === String(form.roomId));
        const roomLabel = result.roomName || selectedRoom?.name || 'phòng họp';
        setFeedback({
          type: 'success',
          text: `Đã đặt ${roomLabel} ngày ${formatDateVN(form.date)} (${form.startTime}–${form.endTime}).`,
        });
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng. Vui lòng thử lại.'});
      }
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối tới máy chủ. Vui lòng thử lại.'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">
        Đặt phòng
      </h1>

      <form className="card booking-card" noValidate onSubmit={submit}>
        <label className="field">
          <span className="field-label">Phòng</span>
          <select className="field-control" value={form.roomId} onChange={updateField('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Nội dung</span>
          <input
            type="text"
            className="field-control"
            placeholder="Nhập nội dung cuộc họp"
            value={form.title}
            onChange={updateField('title')}
          />
        </label>

        <label className="field">
          <span className="field-label">Ngày</span>
          <span className="date-input-box">
            <span className="date-input-text" aria-hidden="true">
              {formatDateVN(form.date)}
            </span>
            <span className="date-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </span>
            <input
              type="date"
              className="date-input-native"
              value={form.date}
              onChange={updateField('date')}
              onClick={openDatePicker}
            />
          </span>
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Từ</span>
            <span className="date-input-box">
              <span className="date-input-text" aria-hidden="true">
                {form.startTime || '--:--'}
              </span>
              <span className="date-input-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              <input
                type="time"
                className="date-input-native"
                aria-label="Giờ bắt đầu"
                value={form.startTime}
                onChange={updateField('startTime')}
                onClick={openDatePicker}
              />
            </span>
          </label>

          <label className="field">
            <span className="field-label">Đến</span>
            <span className="date-input-box">
              <span className="date-input-text" aria-hidden="true">
                {form.endTime || '--:--'}
              </span>
              <span className="date-input-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </span>
              <input
                type="time"
                className="date-input-native"
                aria-label="Giờ kết thúc"
                value={form.endTime}
                onChange={updateField('endTime')}
                onClick={openDatePicker}
              />
            </span>
          </label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang đặt phòng...' : 'Đặt phòng'}
          </button>
        </div>

        {feedback.text && (
          <p
            className={`feedback feedback-${feedback.type}`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.text}
          </p>
        )}
      </form>
    </section>
  );
}
