/** Detect if a string looks like a postal / PIN / ZIP code rather than a place name. */
export function looksLikePostcode(value: string): boolean {
  const trimmed = value.trim();
  return (
    /^\d{4,10}$/.test(trimmed) ||
    /^\d{5,6}(-\d{4})?$/.test(trimmed) ||
    /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(trimmed) ||
    /^\d{3}-\d{4}$/.test(trimmed)
  );
}

/** Turn admin labels like "Pune City Subdistrict" into "Pune". */
export function cleanAdminAreaLabel(label?: string): string | undefined {
  if (!label) return undefined;

  return label
    .replace(/\s+(City\s+)?Subdistrict$/i, '')
    .replace(/\s+District$/i, '')
    .replace(/\s+County$/i, '')
    .trim();
}

export function resolvePlaceNameFromPostcode(fields: {
  postcode?: string;
  city?: string;
  district?: string;
  locality?: string;
  county?: string;
  state?: string;
}): string | undefined {
  return (
    fields.city ||
    fields.district ||
    fields.locality ||
    cleanAdminAreaLabel(fields.county) ||
    fields.state
  );
}
