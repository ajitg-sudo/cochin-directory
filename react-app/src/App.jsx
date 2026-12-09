import { useEffect, useRef, useState } from 'react';
import { fetchExcelDelegates } from './services/excel';
import DirectoryPage from './components/DirectoryPage';

const DAY_CONFIG = {
  day1: { label: 'Day 1', pdfTitle: 'Navig8-Cochin-Directory-Day-1' },
  day2: { label: 'Day 2', pdfTitle: 'Navig8-Cochin-Directory-Day-2' },
};

function DownloadIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export default function App() {
  const [activeDay, setActiveDay] = useState('day1');
  const [delegates, setDelegates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const pendingPrintDayRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchExcelDelegates(activeDay, controller.signal)
      .then((items) => {
        setDelegates(items);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load Excel directory data.');
        setLoading(false);
        pendingPrintDayRef.current = null;
      });

    return () => controller.abort();
  }, [activeDay]);

  useEffect(() => {
    if (!loading && !error && pendingPrintDayRef.current === activeDay && delegates.length > 0) {
      pendingPrintDayRef.current = null;
      document.title = DAY_CONFIG[activeDay].pdfTitle;
      const timer = setTimeout(() => window.print(), 150);
      return () => clearTimeout(timer);
    }
  }, [loading, error, activeDay, delegates]);

  const handleDownloadPdf = (day) => {
    if (day === activeDay && !loading && !error && delegates.length > 0) {
      document.title = DAY_CONFIG[day].pdfTitle;
      window.print();
      return;
    }
    pendingPrintDayRef.current = day;
    setActiveDay(day);
  };

  const handleSwitchDay = (day) => {
    if (day === activeDay) return;
    pendingPrintDayRef.current = null;
    setActiveDay(day);
  };

  return (
    <>
      <header className="toolbar" role="banner">
        <div className="toolbar-left">
          <div className="day-switcher" role="tablist" aria-label="Select directory day">
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 'day1'}
              className={`btn-day${activeDay === 'day1' ? ' btn-day-active' : ''}`}
              onClick={() => handleSwitchDay('day1')}
            >
              Day 1
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 'day2'}
              className={`btn-day${activeDay === 'day2' ? ' btn-day-active' : ''}`}
              onClick={() => handleSwitchDay('day2')}
            >
              Day 2
            </button>
          </div>
          <span className="toolbar-viewing">
            {!loading && !error && delegates.length > 0 && `${delegates.length} pages`}
          </span>
        </div>

        <div className="toolbar-right">
          <button
            className={`btn-print${activeDay === 'day1' ? ' btn-active' : ' btn-secondary'}`}
            type="button"
            onClick={() => handleDownloadPdf('day1')}
            disabled={loading && pendingPrintDayRef.current === 'day1'}
          >
            <DownloadIcon />
            Download Day 1 PDF
          </button>

          <button
            className={`btn-print${activeDay === 'day2' ? ' btn-active' : ' btn-secondary'}`}
            type="button"
            onClick={() => handleDownloadPdf('day2')}
            disabled={loading && pendingPrintDayRef.current === 'day2'}
          >
            <DownloadIcon />
            Download Day 2 PDF
          </button>
        </div>
      </header>

      <main className="document-stack">
        {loading && (
          <div className="status-card">
            Loading {DAY_CONFIG[activeDay].label} directory...
          </div>
        )}
        {error && <div className="status-card status-error">{error}</div>}
        {!loading && !error && delegates.length === 0 && (
          <div className="status-card">No directory records found.</div>
        )}
        {!loading &&
          !error &&
          delegates.map((delegate, index) => (
            <DirectoryPage
              key={`${activeDay}-${delegate.id}`}
              delegate={delegate}
              pageNumber={index + 1}
              dayLabel={DAY_CONFIG[activeDay].label}
            />
          ))}
      </main>
    </>
  );
}
