export function formatLocationName(
  name: string,
  admin1?: string,
  country?: string,
  postcode?: string,
): string {
  const label = postcode && !name.includes(postcode) ? `${name} (${postcode})` : name;
  const parts = [label];
  if (admin1) parts.push(admin1);
  if (country) parts.push(country);
  return parts.join(', ');
}

export function formatSuggestionMeta(result: {
  name: string;
  admin1?: string;
  country?: string;
  postcode?: string;
  placeType?: string;
}): string {
  const parts: string[] = [];

  if (result.postcode) {
    parts.push(`PIN ${result.postcode}`);
  } else if (result.placeType) {
    parts.push(result.placeType);
  }

  const region = [result.admin1, result.country].filter(Boolean).join(', ');
  if (region) parts.push(region);

  return parts.join(' · ');
}

export function formatDate(date: Date, timezone: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    ...options,
  }).format(date);
}

export function formatTime(date: Date, timezone: string): string {
  return formatDate(date, timezone, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatDayName(dateStr: string, timezone: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  return formatDate(date, timezone, { weekday: 'short' });
}

export function formatFullDate(date: Date, timezone: string): string {
  return formatDate(date, timezone, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function isToday(dateStr: string, timezone: string): boolean {
  const now = new Date();
  const today = formatDate(now, timezone, { year: 'numeric', month: '2-digit', day: '2-digit' });
  const target = formatDate(new Date(dateStr + 'T12:00:00'), timezone, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return today === target;
}

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function formatTemp(celsius: number, unit: 'C' | 'F'): string {
  const value = unit === 'C' ? celsius : celsiusToFahrenheit(celsius);
  return `${Math.round(value)}°${unit}`;
}

export function formatWind(speedKmh: number, unit: 'kmh' | 'mph'): string {
  const value = unit === 'mph' ? speedKmh * 0.621371 : speedKmh;
  return `${Math.round(value)} ${unit === 'mph' ? 'mph' : 'km/h'}`;
}
