import {useEffect, useState} from 'react';
import {ACTIVE_STATUS, CANCELLED_STATUS, CURRENT_USER, formatDateVN} from './utils.js';

const ALL_STATUS = 'Tất cả';
const STATUS_FILTERS = [
  {value: ALL_STATUS, label: 'Tất cả'},
  {value: ACTIVE_STATUS, label: 'Đã đặt'},
  {value: CANCELLED_STATUS, label: 'Đã hủy'},
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState(ALL_STATUS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({type: '', text: ''});
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không thể tải danh sách lịch đặt phòng.');
        }
        return data;
      })
      .then((data) => {
        if (!ignore) {
          setBookings(data);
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
  }, []);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, cancelling]);

  const confirmCancel = async () => {
    if (!pendingCancel || cancelling) return;
    setCancelling(true);
    setNotice({type: '', text: ''});

    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setNotice({type: 'error', text: result.error || 'Không thể hủy lịch. Vui lòng thử lại.'});
        setPendingCancel(null);
        return;
      }

      setBookings((prev) => prev.map((item) => (item.id === result.id ? result : item)));
      setNotice({
        type: 'success',
        text: `Đã hủy lịch "${result.title}" ngày ${formatDateVN(result.date)}.`,
      });
      setPendingCancel(null);
    } catch {
      setNotice({type: 'error', text: 'Không thể kết nối tới máy chủ. Vui lòng thử lại.'});
      setPendingCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  const cancelledCount = bookings.filter((booking) => booking.status === CANCELLED_STATUS).length;
  const filteredBookings =
    statusFilter === ALL_STATUS
      ? bookings
      : bookings.filter((booking) => booking.status === statusFilter);

  const emptyMessage =
    bookings.length === 0
      ? 'Bạn chưa có lịch đặt phòng nào.'
      : statusFilter === CANCELLED_STATUS
        ? 'Bạn chưa có lịch nào đã hủy.'
        : statusFilter === ACTIVE_STATUS
          ? 'Bạn không có lịch nào đang đặt.'
          : 'Không có lịch phù hợp với bộ lọc hiện tại.';

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

      <div className="bookings-toolbar">
        <div className="filter-group" role="group" aria-label="Lọc lịch theo trạng thái">
          {STATUS_FILTERS.map((option) => {
            const isSelected = statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={isSelected ? 'filter-btn active' : 'filter-btn'}
                aria-pressed={isSelected}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {!loading && !error && (
          <p className="bookings-summary" aria-live="polite">
            Số lịch đã hủy: <strong>{cancelledCount}</strong>
          </p>
        )}
      </div>

      {notice.text && (
        <p
          className={`feedback feedback-${notice.type} page-feedback`}
          role={notice.type === 'error' ? 'alert' : 'status'}
        >
          {notice.text}
        </p>
      )}

      {error && (
        <p className="feedback feedback-error page-feedback" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="status-note">Đang tải lịch của bạn...</p>
      ) : filteredBookings.length === 0 ? (
        <div className="card empty-card">
          <p className="card-meta">{emptyMessage}</p>
        </div>
      ) : (
        <div className="card-grid">
          {filteredBookings.map((booking) => {
            const isActive = booking.status === ACTIVE_STATUS;
            return (
              <article key={booking.id} className="card booking-item-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>

                <div className="card-status-row">
                  <span className={isActive ? 'badge badge-active' : 'badge badge-cancelled'}>
                    {booking.status}
                  </span>
                </div>

                {isActive && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline-danger"
                      onClick={() => setPendingCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="dialog-backdrop"
          onClick={() => {
            if (!cancelling) setPendingCancel(null);
          }}
        >
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="dialog-title">
              Xác nhận hủy lịch
            </h2>
            <p className="dialog-body">
              Bạn có chắc muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại {pendingCancel.roomName} ngày{' '}
              {formatDateVN(pendingCancel.date)} ({pendingCancel.startTime}–{pendingCancel.endTime}) không?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setPendingCancel(null)}
                disabled={cancelling}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

