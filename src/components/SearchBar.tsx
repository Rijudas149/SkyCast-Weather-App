import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { searchLocations, resolveLocationFromCoords } from '../services/weatherApi';
import type { GeocodingResult, LocationSelection } from '../types/weather';
import { formatSuggestionMeta } from '../utils/formatters';
import { looksLikePostcode } from '../utils/postcode';

interface SearchBarProps {
  onSelect: (location: LocationSelection) => void;
  onGeolocate: () => void;
  geolocating: boolean;
  currentLocation?: string;
}

export function SearchBar({ onSelect, onGeolocate, geolocating, currentLocation }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const debouncedQuery = useDebounce(query, 280);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setNoResults(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    setNoResults(false);

    searchLocations(debouncedQuery)
      .then((results) => {
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(results.length > 0);
          setNoResults(results.length === 0);
          setHighlightIndex(-1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSuggestions([]);
          setIsOpen(false);
          setNoResults(true);
        }
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const handleSelect = async (result: GeocodingResult) => {
    let name = result.name;

    if (looksLikePostcode(name)) {
      const resolved = await resolveLocationFromCoords(result.latitude, result.longitude);
      if (resolved.name !== 'Your Location') {
        name = resolved.name;
      }
    }

    const location: LocationSelection = {
      name,
      country: result.country,
      admin1: result.admin1,
      postcode: result.postcode,
      latitude: result.latitude,
      longitude: result.longitude,
      source: 'search',
    };
    onSelect(location);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Escape') setIsOpen(false);
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightIndex((i) => (i < suggestions.length - 1 ? i + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightIndex((i) => (i > 0 ? i - 1 : suggestions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightIndex >= 0) {
          handleSelect(suggestions[highlightIndex]);
        } else if (suggestions.length > 0) {
          handleSelect(suggestions[0]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const item = listRef.current.children[highlightIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightIndex]);

  return (
    <div className="search-bar">
      <div className="search-bar__input-wrap">
        <span className="search-bar__icon" aria-hidden="true">
          🔍
        </span>
        <input
          ref={inputRef}
          type="text"
          className="search-bar__input"
          placeholder={
            currentLocation
              ? `Search any city, town, or postal code (current: ${currentLocation})`
              : 'Search any city, town, village, or postal code...'
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-label="Search location"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="location-suggestions"
          role="combobox"
        />
        {searching && <span className="search-bar__loader" aria-hidden="true" />}
        <button
          type="button"
          className="search-bar__geo"
          onClick={onGeolocate}
          disabled={geolocating}
          aria-label="Use my location"
          title="Use my location"
        >
          {geolocating ? '⏳' : '📍'}
        </button>
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul
          ref={listRef}
          id="location-suggestions"
          className="search-bar__suggestions"
          role="listbox"
        >
          {suggestions.map((s, i) => (
            <li
              key={`${s.source}-${s.id}-${s.latitude}`}
              role="option"
              aria-selected={i === highlightIndex}
              className={`search-bar__suggestion${i === highlightIndex ? ' search-bar__suggestion--active' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(s)}
              onMouseEnter={() => setHighlightIndex(i)}
            >
              <span className="search-bar__suggestion-name">{s.name}</span>
              <span className="search-bar__suggestion-meta">{formatSuggestionMeta(s)}</span>
            </li>
          ))}
        </ul>
      )}

      {noResults && debouncedQuery.length >= 2 && !searching && (
        <div className="search-bar__empty" role="status">
          No places found for &ldquo;{debouncedQuery}&rdquo;
        </div>
      )}
    </div>
  );
}
