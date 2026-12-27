import React, { useEffect, useMemo, useState } from 'react';
import { Compass, LocateFixed, MapPin, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { QiblaDial } from '../components/QiblaDial';
import { useApp } from '../context/AppContext';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  compassDirectionLabel,
  KAABA_COORDS,
  validateCoordinates,
} from '../lib/qibla';

type CompassStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported';

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
  webkitCompassHeading?: number;
}

export function QiblaPage() {
  const { qiblaLocation, setQiblaLocation } = useApp();

  const [latInput, setLatInput] = useState(qiblaLocation ? String(qiblaLocation.latitude) : '');
  const [lonInput, setLonInput] = useState(qiblaLocation ? String(qiblaLocation.longitude) : '');
  const [locError, setLocError] = useState('');
  const [locLoading, setLocLoading] = useState(false);

  const [heading, setHeading] = useState<number | null>(null);
  const [compassStatus, setCompassStatus] = useState<CompassStatus>('idle');

  useEffect(() => {
    if (qiblaLocation) {
      setLatInput(qiblaLocation.latitude.toFixed(4));
      setLonInput(qiblaLocation.longitude.toFixed(4));
    }
  }, [qiblaLocation]);

  const bearing = useMemo(
    () =>
      qiblaLocation
        ? calculateQiblaBearing(qiblaLocation.latitude, qiblaLocation.longitude)
        : null,
    [qiblaLocation]
  );

  const distanceKm = useMemo(
    () =>
      qiblaLocation
        ? calculateDistanceToKaabaKm(qiblaLocation.latitude, qiblaLocation.longitude)
        : null,
    [qiblaLocation]
  );

  // Live magnetic / device compass listener
  useEffect(() => {
    if (compassStatus !== 'active') return;
    const onOrientation = (e: Event) => {
      const ev = e as IOSDeviceOrientationEvent;
      if (typeof ev.webkitCompassHeading === 'number') {
        setHeading(ev.webkitCompassHeading);
      } else if (typeof ev.alpha === 'number') {
        setHeading((360 - ev.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation, true);
      window.removeEventListener('deviceorientation', onOrientation, true);
    };
  }, [compassStatus]);

  const handleUseLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocError('Geolocation is not supported in this browser. Enter coordinates manually below.');
      return;
    }
    setLocError('');
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setQiblaLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          source: 'gps',
          updatedAt: Date.now(),
        });
        setLocLoading(false);
      },
      (err) => {
        setLocLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocError('Location permission was denied. You can allow location access or enter coordinates manually.');
        } else {
          setLocError('Unable to determine your location right now. Enter coordinates manually below.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = validateCoordinates(latInput, lonInput);
    if (!parsed) {
      setLocError('Enter a valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setLocError('');
    setQiblaLocation({
      latitude: parsed.lat,
      longitude: parsed.lon,
      source: 'manual',
      updatedAt: Date.now(),
    });
  };

  const enableCompass = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setCompassStatus('unsupported');
      return;
    }
    setCompassStatus('requesting');
    const DOE = window.DeviceOrientationEvent as unknown as IOSDeviceOrientationEvent;
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') setCompassStatus('active');
        else setCompassStatus('denied');
      } catch {
        setCompassStatus('denied');
      }
    } else {
      setCompassStatus('active');
    }
  };

  const alignmentDelta =
    bearing !== null && heading !== null
      ? Math.abs((((bearing - heading) % 360) + 540) % 360 - 180)
      : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-5 py-8 lg:py-10 space-y-6">
        <header>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            Qibla direction
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground">
            Find the direction of the Kaaba from where you are. Your location stays on this device.
          </p>
        </header>

        {/* Compass Card */}
        <section className="rounded-3xl border border-border bg-card p-6 sm:p-8 text-center">
          <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground mb-4">
            Qibla direction
          </div>
          <QiblaDial bearing={bearing} heading={heading} size={250} />

          {bearing !== null ? (
            <div className="mt-5 space-y-1.5">
              <div className="text-3xl font-semibold tabular-nums text-primary">
                {bearing.toFixed(1)}° {compassDirectionLabel(bearing)}
              </div>
              <div className="text-sm text-muted-foreground">
                From true north ·{' '}
                {distanceKm !== null && `${Math.round(distanceKm).toLocaleString()} km to the Kaaba`}
              </div>
              {heading !== null && alignmentDelta !== null && (
                <div className="pt-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                      alignmentDelta <= 5
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-accent text-foreground'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    {alignmentDelta <= 5
                      ? 'Aligned with Qibla'
                      : `Heading ${Math.round(heading)}° · Turn ${Math.round(alignmentDelta)}°`}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Set your location to see the direction.
            </p>
          )}

          {/* Live Sensor Controls */}
          <div className="mt-5 pt-5 border-t border-border/70">
            {compassStatus === 'active' && heading === null && (
              <p className="text-xs text-muted-foreground">
                Waiting for magnetic sensor readings. Desktop browsers without a magnetometer show static true-north bearing instead.
              </p>
            )}
            {compassStatus === 'denied' && (
              <p className="text-xs text-destructive">
                Motion/compass sensor permission was denied. You can still align using the true-north bearing degree above.
              </p>
            )}
            {compassStatus === 'unsupported' && (
              <p className="text-xs text-muted-foreground">
                Device compass sensor is unavailable on this device. Use a physical compass aligned to{' '}
                {bearing !== null ? `${bearing.toFixed(1)}° from true north` : 'the calculated bearing'}.
              </p>
            )}
            {compassStatus !== 'active' && (
              <button
                type="button"
                onClick={enableCompass}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-accent"
              >
                <Compass className="h-3.5 w-3.5 text-primary" />
                Enable live device compass
              </button>
            )}
          </div>
        </section>

        {/* Location Card */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Your location
            </h2>
            {qiblaLocation && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {qiblaLocation.latitude.toFixed(4)}°, {qiblaLocation.longitude.toFixed(4)}° ({qiblaLocation.source})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleUseLocation}
            disabled={locLoading}
            className="inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4" />
            {locLoading ? 'Getting location…' : 'Use my location'}
          </button>

          {locError && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/35 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{locError}</span>
            </div>
          )}

          <form onSubmit={handleSaveManual} className="space-y-4 pt-3 border-t border-border/70">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Enter coordinates
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="qibla-lat" className="block text-xs font-medium text-foreground mb-1">
                  Latitude
                </label>
                <input
                  id="qibla-lat"
                  type="text"
                  inputMode="decimal"
                  placeholder="23.81"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="qibla-lon" className="block text-xs font-medium text-foreground mb-1">
                  Longitude
                </label>
                <input
                  id="qibla-lon"
                  type="text"
                  inputMode="decimal"
                  placeholder="90.41"
                  value={lonInput}
                  onChange={(e) => setLonInput(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-border bg-accent/60 px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
            >
              Save location
            </button>
          </form>
        </section>

        {/* How it works & Calibration */}
        <section className="rounded-3xl border border-border bg-card p-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <h2 className="text-lg font-medium text-foreground">How it works</h2>
          <p>
            The bearing is calculated locally on your device from the Kaaba&apos;s coordinates (
            {KAABA_COORDS.latitude}° N, {KAABA_COORDS.longitude}° E) along the shortest great-circle
            path on Earth.
          </p>
          <p>
            <strong className="text-foreground">Calibration tip:</strong> On phones with a magnetic
            compass, move your device gently in a figure-8 pattern away from magnets or metal
            surfaces. Phone compasses read magnetic north and can differ slightly from true north;
            confirm with your local mosque where high precision matters.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
