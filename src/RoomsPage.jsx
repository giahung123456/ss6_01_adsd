import {useEffect, useState} from 'react';
import {formatDateVN} from './utils.js';

export default function RoomsPage({selectedDate, onDateChange, onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không thể tải danh sách phòng họp.');
        }
        return data;
      })
      .then((data) => {
        if (!ignore) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message || 'Không thể kết nối tới máy chủ. Vui lòng thử lại.');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [selectedDate]);

  const openDatePicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Trình duyệt không hỗ trợ showPicker
    }
  };

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">
        Phòng họp
      </h1>

      <div className="date-toolbar">
        <label className="date-pill">
          <span className="date-pill-text">Ngày: {formatDateVN(selectedDate)}</span>
          <input
            type="date"
            className="date-input-native"
            aria-label="Chọn ngày xem phòng họp"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) onDateChange(event.target.value);
            }}
            onClick={openDatePicker}
          />
        </label>
      </div>

      {error && (
        <p className="feedback feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="status-note">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <h2 className="card-title">{room.name}</h2>
              <p className="card-meta">Sức chứa: {room.capacity} người</p>

              <div className="room-slots">
                {room.bookings && room.bookings.length > 0 ? (
                  room.bookings.map((slot) => (
                    <p key={slot.id} className="room-slot">
                      {slot.startTime}–{slot.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="room-slot room-slot-free">Còn trống cả ngày</p>
                )}
              </div>

              <div className="card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onBookRoom(room.id, selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

