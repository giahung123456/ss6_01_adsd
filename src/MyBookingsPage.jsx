import {useEffect, useState} from 'react';
import {ACTIVE_STATUS, CURRENT_USER, formatDateVN} from './utils.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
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

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">
        Lịch của tôi
      </h1>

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
      ) : bookings.length === 0 ? (
        <div className="card empty-card">
          <p className="card-meta">Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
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

