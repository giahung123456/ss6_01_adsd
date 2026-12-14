import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import {DEFAULT_BOOKING_DATE, DEFAULT_ROOMS_DATE} from './utils.js';

const TABS = [
  {id: 'book', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

const getTabFromHash = () => {
  const hash = window.location.hash;
  const matched = TABS.find((tab) => tab.hash === hash);
  return matched ? matched.id : 'book';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [roomsDate, setRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [bookingPrefill, setBookingPrefill] = useState({
    roomId: '1',
    date: DEFAULT_BOOKING_DATE,
    version: 0,
  });

  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (tabId) => {
    setActiveTab(tabId);
    const target = TABS.find((tab) => tab.id === tabId);
    if (target && window.location.hash !== target.hash) {
      window.history.replaceState(null, '', target.hash);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill((prev) => ({
      roomId: String(roomId),
      date,
      version: prev.version + 1,
    }));
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={isActive ? 'nav-item active' : 'nav-item'}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigate(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-content">
        {activeTab === 'book' && <BookingForm prefill={bookingPrefill} />}
        {activeTab === 'rooms' && (
          <RoomsPage
            selectedDate={roomsDate}
            onDateChange={setRoomsDate}
            onBookRoom={handleBookRoom}
          />
        )}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}

