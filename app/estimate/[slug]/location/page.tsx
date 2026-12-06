'use client';

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ESTIMATE_SESSION_QUERY, estimateStepPath } from '@/lib/estimate-session-url';
import { useEstimate } from '../EstimateContext';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { readApiError } from '@/lib/utils';

export default function LocationPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const { state, setProperty } = useEstimate();
  const sessionId = state.sessionId || searchParams.get(ESTIMATE_SESSION_QUERY);
  const [address, setAddress] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<{
    formattedAddress: string;
    lat: number;
    lng: number;
    placeId: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.property?.formattedAddress) {
      setAddress(state.property.formattedAddress);
      if (state.property.lat != null && state.property.lng != null) {
        setSelectedPlace({
          formattedAddress: state.property.formattedAddress,
          lat: state.property.lat,
          lng: state.property.lng,
          placeId: state.property.placeId ?? null,
        });
      }
    }
  }, [state.property?.formattedAddress, state.property?.lat, state.property?.lng, state.property?.placeId]);

  function handlePlaceSelect(place: { formattedAddress: string; lat: number; lng: number; placeId: string | null }) {
    setSelectedPlace(place);
    setAddress(place.formattedAddress);
  }

  function geocodeAddress(query: string): Promise<{
    formattedAddress: string;
    lat: number;
    lng: number;
    placeId: string | null;
  } | null> {
    return new Promise((resolve) => {
      const google = (window as Window & {
        google?: {
          maps?: {
            Geocoder?: new () => {
              geocode: (
                req: { address: string; componentRestrictions?: { country: string } },
                cb: (
                  results: { formatted_address?: string; place_id?: string; geometry?: { location?: { lat: () => number; lng: () => number } } }[] | null,
                  status: string
                ) => void
              ) => void;
            };
          };
        };
      }).google;
      if (!google?.maps?.Geocoder) {
        resolve(null);
        return;
      }
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode(
        { address: query, componentRestrictions: { country: 'CA' } },
        (results, status) => {
          const hit = results?.[0];
          const loc = hit?.geometry?.location;
          if (status !== 'OK' || !hit || !loc) {
            resolve(null);
            return;
          }
          resolve({
            formattedAddress: hit.formatted_address || query,
            lat: loc.lat(),
            lng: loc.lng(),
            placeId: hit.place_id || null,
          });
        }
      );
    });
  }

  async function handleConfirm() {
    const trimmed = address.trim();
    if (!trimmed) {
      setError('Please enter an address.');
      return;
    }
    if (!sessionId) {
      setError('Session missing. Please go back to contact and try again.');
      return;
    }
    setError(null);
    setLoading(true);
    let lat =
      selectedPlace?.lat ??
      (trimmed === state.property?.formattedAddress ? state.property?.lat ?? null : null);
    let lng =
      selectedPlace?.lng ??
      (trimmed === state.property?.formattedAddress ? state.property?.lng ?? null : null);
    let formatted = trimmed;
    let placeId = selectedPlace?.placeId ?? state.property?.placeId ?? null;
    if (lat == null || lng == null) {
      const found = await geocodeAddress(trimmed);
      if (!found) {
        setError('We couldn\u2019t find that address. Choose it from the suggestions, or add the city.');
        setLoading(false);
        return;
      }
      lat = found.lat;
      lng = found.lng;
      formatted = found.formattedAddress;
      placeId = found.placeId;
      setSelectedPlace(found);
      setAddress(found.formattedAddress);
    }
    try {
      const res = await fetch(`/api/public/quote-session/${sessionId}/property`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formattedAddress: formatted,
          latitude: lat,
          longitude: lng,
          placeId,
        }),
      });
      if (!res.ok) {
        throw new Error(await readApiError(res, 'Could not save that address. Please try again.'));
      }
      setProperty({
        formattedAddress: formatted,
        lat,
        lng,
        placeId,
      });
      router.push(estimateStepPath(slug, 'draw', sessionId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-xl border border-[var(--line)] bg-white/80 px-4 py-3 text-[var(--text)] outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:bg-white focus:ring-2 focus:ring-[var(--accent)]/20';

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white/90 shadow-xl shadow-slate-200/50 backdrop-blur-sm">
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-secondary))' }}
        />
        <div className="p-8">
          <Link
            href={estimateStepPath(slug, 'contact', sessionId)}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            Back to contact
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Find the property</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-600">
            Type the address and pick it from the list. Next you draw the fence on a photo of the lot.
          </p>

          <div className="mt-8 space-y-5">
          <div>
            <label htmlFor="address" className="block text-sm font-semibold text-slate-600">
              Address
            </label>
            <AddressAutocomplete
              value={address}
              onChange={setAddress}
              onPlaceSelect={handlePlaceSelect}
              placeholder="e.g. 123 Main St, Ottawa ON"
              inputId="address"
              className={`mt-2 ${inputClass}`}
            />
            <p className="mt-2 text-xs text-slate-500">
              Start typing and pick a suggestion if you see one. If you don't, continue and we'll find the address.
            </p>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="mt-2 w-full rounded-xl px-4 py-3.5 font-bold text-white shadow-lg shadow-[var(--accent)]/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--accent)]/30 disabled:translate-y-0 disabled:opacity-70"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}
          >
            {loading ? 'Saving…' : 'Continue to draw fence'}
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
