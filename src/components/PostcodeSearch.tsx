"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Loader2, LocateFixed, MapPin } from "lucide-react";
import {
  GEOLOCATION_UNSUPPORTED_MESSAGE,
  geolocationErrorMessage,
  isGeolocationSupported,
  lookupNearestPostcode,
  requestCurrentPosition,
} from "@/lib/geolocation";
import { cn } from "@/lib/utils";

interface PostcodeSearchProps {
  className?: string;
}

export function PostcodeSearch({ className }: PostcodeSearchProps) {
  const router = useRouter();
  const [postcode, setPostcode] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = postcode.trim().toUpperCase();
    const sp = new URLSearchParams();
    if (trimmed) sp.set("postcode", trimmed);
    router.push(`/events?${sp.toString()}`);
  }

  async function handleUseMyLocation() {
    setLocationError(null);

    if (!isGeolocationSupported()) {
      setLocationError(GEOLOCATION_UNSUPPORTED_MESSAGE);
      return;
    }

    setIsLocating(true);

    try {
      const position = await requestCurrentPosition();
      const result = await lookupNearestPostcode(
        position.coords.latitude,
        position.coords.longitude
      );

      if (!result.ok) {
        setLocationError(result.error);
        return;
      }

      setPostcode(result.postcode);
    } catch (error) {
      setLocationError(geolocationErrorMessage(error));
    } finally {
      setIsLocating(false);
    }
  }

  // The layout follows this component's own width (container queries), not the viewport: in the homepage hero the
  // column is narrow on tablets and wide on desktops, so the viewport alone can't tell us how much room there is.
  return (
    <div className={cn("@container w-full max-w-xl", className)}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 @md:flex-row @md:items-center @md:gap-2 @md:rounded-full @md:bg-white @md:p-1.5 @md:shadow-md @md:ring-1 @md:ring-forest/10 @md:has-[input:focus]:ring-2 @md:has-[input:focus]:ring-forest/40"
      >
        <div className="relative flex min-w-0 flex-1 items-center rounded-full bg-white shadow-md ring-1 ring-forest/10 has-[input:focus]:ring-2 has-[input:focus]:ring-forest/40 @md:shadow-none @md:ring-0 @md:has-[input:focus]:ring-0">
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute left-4 h-5 w-5 text-forest"
          />
          <input
            type="text"
            name="postcode"
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            placeholder="Enter your postcode…"
            aria-label="Postcode"
            autoComplete="postal-code"
            className="w-full min-w-0 rounded-full bg-transparent py-3 pl-11 pr-32 text-base text-gray-900 placeholder:text-gray-500 focus:outline-none @md:pr-14"
          />
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={isLocating}
            className="absolute right-1.5 top-1/2 inline-flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 @md:w-9 @md:justify-center @md:px-0"
            title="Use my current location"
          >
            {isLocating ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed aria-hidden="true" className="h-4 w-4" />
            )}
            <span className="@md:sr-only">{isLocating ? "Locating..." : "Use location"}</span>
          </button>
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          Find events
          <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </button>
      </form>
      {locationError && (
        <p role="status" className="mt-2 text-sm text-amber-700">
          {locationError}
        </p>
      )}
    </div>
  );
}
