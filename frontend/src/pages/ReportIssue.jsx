import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { apiFetch, apiUpload } from '../api';
import { searchAddress, reverseGeocode } from '../geocode';
import { useToast } from '../context/ToastContext';
import LocationPicker from '../components/LocationPicker';

import { ISSUE_CATEGORIES } from '../issueTypes';

function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [type, setType] = useState('POTHOLE');
  const [customType, setCustomType] = useState(''); // only used when type is OTHER
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');

  // Location can come from GPS ("gps") or from a typed address ("address")
  const [locationMode, setLocationMode] = useState('gps');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  function handleUseMyLocation() {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude.toFixed(7);
        const lng = position.coords.longitude.toFixed(7);
        setLatitude(lat);
        setLongitude(lng);
        // Turn the coordinates into a readable address so staff know the spot
        setAddress(await reverseGeocode(lat, lng));
        setLocating(false);
      },
      () => {
        setLocationError('Could not get your location. Allow location access, or switch to "Enter address".');
        setLocating(false);
      }
    );
  }

  async function handleSearchAddress() {
    if (query.trim().length < 3) {
      setLocationError('Type at least a few letters of the address.');
      return;
    }
    setLocationError('');
    setSearching(true);
    try {
      const found = await searchAddress(query.trim());
      setResults(found);
      if (found.length === 0) {
        setLocationError('No match found. Try the area or locality name, then add the exact spot in "Landmark".');
      }
    } catch (err) {
      setLocationError(err.message);
    } finally {
      setSearching(false);
    }
  }

  function handlePickResult(place) {
    setLatitude(place.latitude);
    setLongitude(place.longitude);
    setAddress(place.label);
    setResults([]);
  }

  // Clicking the map sets the exact spot; we look up its address the same way GPS does
  async function handleMapPick(lat, lng) {
    setLatitude(lat);
    setLongitude(lng);
    setResults([]);
    setLocationError('');
    setAddress(await reverseGeocode(lat, lng));
  }

  function switchMode(mode) {
    setLocationMode(mode);
    setLatitude('');
    setLongitude('');
    setAddress('');
    setResults([]);
    setLocationError('');
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    setPhoto(file || null);
    setPreview(file ? URL.createObjectURL(file) : '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!latitude || !longitude) {
      setError(
        locationMode === 'gps'
          ? 'Please use your current location, or tap the spot on the map.'
          : 'Search for the address and pick a result, or tap the spot on the map.'
      );
      return;
    }

    // Landmark goes first because it is the most precise part ("Opposite SBI ATM, ...")
    const fullAddress = [landmark.trim(), address.trim()].filter(Boolean).join(', ');

    setLoading(true);
    try {
      const created = await apiFetch('/api/issues', {
        method: 'POST',
        body: JSON.stringify({
          type,
          custom_type: type === 'OTHER' ? customType.trim() : null,
          description,
          latitude,
          longitude,
          address: fullAddress
        })
      });

      if (photo) {
        const formData = new FormData();
        formData.append('image', photo);
        await apiUpload(`/api/issues/${created.issue_id}/image`, formData);
      }

      showToast('Issue reported. Thank you!');
      navigate(`/issues/${created.issue_id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen pt-28 pb-16 px-6 overflow-hidden">
      <img
        src="/report-bg.jpg"
        alt="Road crew laying fresh asphalt in the hills"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/45" />

      <div className="relative max-w-xl mx-auto fade-up">
        <p className="text-[11px] uppercase tracking-[0.35em] text-white/80 mb-4">
          New report
        </p>
        <h1 className="font-serif text-4xl font-medium mb-8 text-white">Report an issue</h1>

        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-sm p-8">
          {error && (
            <p className="border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 text-sm px-4 py-3 mb-5 rounded-md">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Type of issue
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-stone-900 dark:text-stone-100 bg-white focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors"
              >
                {/* <optgroup> shows a bold, unclickable heading for each category */}
                {ISSUE_CATEGORIES.map((group) => (
                  <optgroup key={group.category} label={group.category}>
                    {group.types.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {type === 'OTHER' && (
                <input
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value)}
                  required
                  maxLength={100}
                  placeholder="What kind of issue is it? e.g. Broken bus shelter"
                  className="mt-3 w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                placeholder="What's the problem? How long has it been there? Anything the staff should know."
                className="w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Location
              </label>
              {/* mode switch: at the spot (GPS) or somewhere else (typed address) */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-md mb-3">
                {[
                  { value: 'gps', label: "I'm at the spot" },
                  { value: 'address', label: 'Enter address' }
                ].map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => switchMode(m.value)}
                    className={`py-2 text-sm rounded transition-colors ${
                      locationMode === m.value
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-white font-medium shadow-sm'
                        : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {locationMode === 'gps' && (
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={locating}
                  className="w-full border border-stone-300 dark:border-stone-700 rounded-md py-2.5 text-sm font-medium text-stone-700 dark:text-stone-300 hover:border-stone-900 hover:text-stone-900 dark:hover:border-white dark:hover:text-white transition-colors disabled:opacity-50 mb-3"
                >
                  {locating ? 'Getting your location...' : '📍 Use my current location'}
                </button>
              )}

              {locationMode === 'address' && (
                <div className="mb-3">
                  <div className="flex gap-2">
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      // Enter would submit the whole report; make it run the search instead
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSearchAddress();
                        }
                      }}
                      placeholder="e.g. Salt Lake Sector 5, Kolkata"
                      className="w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleSearchAddress}
                      disabled={searching}
                      className="shrink-0 bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-medium rounded-md px-5 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors disabled:opacity-50"
                    >
                      {searching ? 'Searching...' : 'Search'}
                    </button>
                  </div>

                  {results.length > 0 && (
                    <ul className="mt-2 border border-stone-200 dark:border-stone-700 rounded-md divide-y divide-stone-200 dark:divide-stone-700 overflow-hidden">
                      {results.map((place, index) => (
                        <li key={index}>
                          <button
                            type="button"
                            onClick={() => handlePickResult(place)}
                            className="w-full text-left px-4 py-2.5 text-sm text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
                          >
                            {place.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {locationError && (
                <p className="text-sm text-red-600 dark:text-red-400 mb-3">{locationError}</p>
              )}

              {/* map: tap to set the spot, or to fine-tune what GPS / search found */}
              <div className="mb-3">
                <LocationPicker latitude={latitude} longitude={longitude} onPick={handleMapPick} />
                <p className="text-xs text-stone-400 mt-1.5">
                  Tap the map to place the pin on the exact spot.
                </p>
              </div>

              {/* confirmation once we have coordinates, with a link to double-check the spot */}
              {latitude && longitude && (
                <div className="border border-green-200 dark:border-green-500/30 bg-green-50 dark:bg-green-500/10 rounded-md px-4 py-3 mb-3">
                  <p className="text-sm text-green-800 dark:text-green-300">
                    📍 {address || `${latitude}, ${longitude}`}
                  </p>
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-green-700 dark:text-green-400 underline underline-offset-2"
                  >
                    Check this spot on the map
                  </a>
                </div>
              )}

              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Landmark / exact spot (optional), e.g. opposite SBI ATM, near bus stop"
                className="w-full bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-md px-4 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-stone-900 dark:focus:border-stone-400 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                Photo <span className="text-stone-400 font-normal">(optional)</span>
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoChange}
                className="w-full text-sm text-stone-600 dark:text-stone-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border-0 file:bg-stone-900 dark:file:bg-white file:text-white dark:file:text-stone-900 file:text-sm file:font-medium hover:file:bg-stone-700 dark:hover:file:bg-stone-200 file:transition-colors file:cursor-pointer"
              />
              {preview && (
                <img
                  src={preview}
                  alt="Selected"
                  className="mt-3 w-full aspect-[16/9] object-cover rounded-lg border border-stone-200 dark:border-stone-700"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-medium rounded-md py-3 hover:bg-stone-700 dark:hover:bg-stone-200 transition-colors disabled:opacity-50"
            >
              {loading ? 'Submitting report...' : 'Submit report'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReportIssue;
