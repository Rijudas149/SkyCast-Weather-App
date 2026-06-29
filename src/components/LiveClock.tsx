import { useClock } from '../hooks/useClock';
import { formatFullDate, formatTime } from '../utils/formatters';

interface LiveClockProps {
  locationTimezone?: string;
  locationName?: string;
}

export function LiveClock({ locationTimezone, locationName }: LiveClockProps) {
  const now = useClock();

  const localTime = formatTime(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const localDate = formatFullDate(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const utcTime = formatTime(now, 'UTC');
  const utcDate = formatFullDate(now, 'UTC');
  const locationTime = locationTimezone ? formatTime(now, locationTimezone) : null;
  const locationDate = locationTimezone ? formatFullDate(now, locationTimezone) : null;

  return (
    <div className="live-clock">
      <div className="live-clock__card live-clock__card--local">
        <span className="live-clock__label">Your Local Time</span>
        <time className="live-clock__time" dateTime={now.toISOString()}>
          {localTime}
        </time>
        <span className="live-clock__date">{localDate}</span>
      </div>

      {locationTimezone && locationName && (
        <div className="live-clock__card live-clock__card--location">
          <span className="live-clock__label">{locationName}</span>
          <time className="live-clock__time">{locationTime}</time>
          <span className="live-clock__date">{locationDate}</span>
        </div>
      )}

      <div className="live-clock__card live-clock__card--utc">
        <span className="live-clock__label">UTC</span>
        <time className="live-clock__time">{utcTime}</time>
        <span className="live-clock__date">{utcDate}</span>
      </div>
    </div>
  );
}
