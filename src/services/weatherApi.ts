import type { AirQualityData, GeocodingResult, LocationSelection, WeatherData } from '../types/weather';
import { looksLikePostcode, resolvePlaceNameFromPostcode } from '../utils/postcode';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const PHOTON_URL = 'https://photon.komoot.io/api/';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const MAX_SEARCH_RESULTS = 20;

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id: number;
    osm_type: string;
    osm_value?: string;
    name?: string;
    city?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    postcode?: string;
    type?: string;
    district?: string;
    county?: string;
    locality?: string;
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (query.trim().length < 2) return [];

  const [geonames, osm] = await Promise.all([
    searchGeonames(query),
    searchPhoton(query),
  ]);

  return mergeSearchResults(geonames, osm, query.trim());
}

function sortPostcodeResults(results: GeocodingResult[], query: string): GeocodingResult[] {
  const normalized = query.replace(/\s/g, '').toLowerCase();

  return [...results].sort((a, b) => {
    const aExact = a.postcode?.replace(/\s/g, '').toLowerCase() === normalized ? 0 : 1;
    const bExact = b.postcode?.replace(/\s/g, '').toLowerCase() === normalized ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    return a.name.localeCompare(b.name);
  });
}

async function searchGeonames(query: string): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    name: query.trim(),
    count: '12',
    language: 'en',
    format: 'json',
  });

  try {
    const data = await fetchJson<{ results?: Omit<GeocodingResult, 'source'>[] }>(
      `${GEO_URL}?${params}`,
    );
    return (data.results ?? []).map((r) => normalizeGeonamesResult(r, query.trim()));
  } catch {
    return [];
  }
}

async function searchPhoton(query: string): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    q: query.trim(),
    limit: '15',
    lang: 'en',
  });

  try {
    const data = await fetchJson<PhotonResponse>(`${PHOTON_URL}?${params}`);
    return (data.features ?? [])
      .map((feature) => photonToResult(feature))
      .filter((r): r is GeocodingResult => r !== null);
  } catch {
    return [];
  }
}

function normalizeGeonamesResult(
  result: Omit<GeocodingResult, 'source'> & { postcodes?: string[] },
  query: string,
): GeocodingResult {
  const matchedPostcode = result.postcodes?.find(
    (code) => code.replace(/\s/g, '') === query.replace(/\s/g, ''),
  );

  if (matchedPostcode && looksLikePostcode(query)) {
    return {
      ...result,
      name: result.name,
      postcode: matchedPostcode,
      placeType: 'postcode',
      source: 'geonames',
    };
  }

  return { ...result, source: 'geonames' };
}

function photonToResult(feature: PhotonFeature): GeocodingResult | null {
  const props = feature.properties;
  const [longitude, latitude] = feature.geometry.coordinates;
  const isPostcodeEntry =
    props.osm_value === 'postcode' || (props.name ? looksLikePostcode(props.name) : false);

  if (isPostcodeEntry && props.name) {
    const placeName = resolvePlaceNameFromPostcode({
      postcode: props.name,
      city: props.city,
      district: props.district,
      locality: props.locality,
      county: props.county,
      state: props.state,
    });

    if (!placeName) return null;

    return {
      id: props.osm_id,
      name: placeName,
      latitude,
      longitude,
      country: props.country ?? '',
      country_code: props.countrycode?.toUpperCase(),
      admin1: props.state || props.county,
      placeType: 'postcode',
      postcode: props.name,
      source: 'osm',
    };
  }

  const name =
    props.name ||
    props.locality ||
    props.city ||
    props.district ||
    props.county;

  if (!name) return null;

  const admin1 = props.state || props.county;
  const placeType = props.type?.replace(/_/g, ' ');

  return {
    id: props.osm_id,
    name,
    latitude,
    longitude,
    country: props.country ?? '',
    country_code: props.countrycode?.toUpperCase(),
    admin1,
    placeType,
    postcode: props.postcode,
    source: 'osm',
  };
}

function mergeSearchResults(
  geonames: GeocodingResult[],
  osm: GeocodingResult[],
  query: string,
): GeocodingResult[] {
  const merged: GeocodingResult[] = [];
  const seen = new Set<string>();

  const add = (result: GeocodingResult) => {
    const key = `${result.latitude.toFixed(3)}:${result.longitude.toFixed(3)}:${result.name.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(result);
  };

  for (const result of geonames) add(result);
  for (const result of osm) add(result);

  const results = merged.slice(0, MAX_SEARCH_RESULTS);
  return looksLikePostcode(query) ? sortPostcodeResults(results, query) : results;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'surface_pressure',
      'uv_index',
      'is_day',
    ].join(','),
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'wind_speed_10m_max',
      'uv_index_max',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: 'auto',
    forecast_days: '5',
  });

  return fetchJson<WeatherData>(`${WEATHER_URL}?${params}`);
}

export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'us_aqi,european_aqi,pm2_5,pm10',
    timezone: 'auto',
  });

  return fetchJson<AirQualityData>(`${AIR_URL}?${params}`);
}

export async function fetchWeatherForLocation(location: LocationSelection) {
  const [weather, airQuality] = await Promise.all([
    fetchWeather(location.latitude, location.longitude),
    fetchAirQuality(location.latitude, location.longitude),
  ]);
  return { weather, airQuality };
}

export async function reverseGeocode(lat: number, lon: number): Promise<LocationSelection | null> {
  return resolveLocationFromCoords(lat, lon);
}

interface BigDataCloudReverse {
  city?: string;
  locality?: string;
  countryName?: string;
  principalSubdivision?: string;
}

interface NominatimReverse {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    suburb?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

async function reverseGeocodeBigDataCloud(lat: number, lon: number): Promise<LocationSelection | null> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    localityLanguage: 'en',
  });

  const data = await fetchJson<BigDataCloudReverse>(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`,
  );

  const name = data.locality || data.city;
  if (!name) return null;

  return {
    name,
    country: data.countryName ?? '',
    admin1: data.principalSubdivision,
    latitude: lat,
    longitude: lon,
    source: 'gps',
  };
}

async function reverseGeocodeNominatim(lat: number, lon: number): Promise<LocationSelection | null> {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: 'json',
    addressdetails: '1',
    'accept-language': 'en',
  });

  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
    headers: { 'User-Agent': 'SkyCast-Weather-App/1.0' },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as NominatimReverse;
  const address = data.address;
  if (!address) return null;

  const name =
    address.city || address.town || address.village || address.suburb || address.county;
  if (!name) return null;

  return {
    name,
    country: address.country ?? '',
    admin1: address.state,
    latitude: lat,
    longitude: lon,
    source: 'gps',
  };
}

export async function resolveLocationFromCoords(
  lat: number,
  lon: number,
): Promise<LocationSelection> {
  try {
    const result = await reverseGeocodeBigDataCloud(lat, lon);
    if (result) return result;
  } catch {
    // fall through to Nominatim
  }

  try {
    const result = await reverseGeocodeNominatim(lat, lon);
    if (result) return result;
  } catch {
    // fall through to coordinate fallback
  }

  return {
    name: 'Your Location',
    country: '',
    latitude: lat,
    longitude: lon,
    source: 'gps',
  };
}
