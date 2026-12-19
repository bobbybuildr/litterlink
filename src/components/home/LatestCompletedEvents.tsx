import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleCheckBig,
  Clock,
  MapPin,
  Trash2,
  Users,
} from "lucide-react";
import type { CompletedEventHighlight } from "@/lib/events";
import { cn } from "@/lib/utils";

interface LatestCompletedEventsProps {
  highlights: CompletedEventHighlight[];
  className?: string;
}

interface LatestCompletedEventsSkeletonProps {
  /** How many placeholder cards to show — match the number of events the page loads. */
  count: number;
  className?: string;
}

/**
 * The homepage's "Latest completed litter picks": the newest events with impact logged, each beside (or above) its
 * first photo. Two events sit side by side from `lg`; a single event keeps the wide photo-beside-text layout.
 */
export function LatestCompletedEvents({ highlights, className }: LatestCompletedEventsProps) {
  const stacked = highlights.length > 1;

  return (
    <LatestCompletedEventsFrame className={className}>
      <ul className={cn("mt-6 grid grid-cols-1 gap-4", stacked && "lg:grid-cols-2")}>
        {highlights.map((highlight) => (
          <li key={highlight.event.id}>
            <CompletedEventCard highlight={highlight} stacked={stacked} />
          </li>
        ))}
      </ul>
    </LatestCompletedEventsFrame>
  );
}

/** Stand-in for `LatestCompletedEvents` while its events load: the real heading and link, with placeholder cards. */
export function LatestCompletedEventsSkeleton({ count, className }: LatestCompletedEventsSkeletonProps) {
  const stacked = count > 1;

  return (
    <LatestCompletedEventsFrame loading className={className}>
      <span className="sr-only" role="status">
        Loading completed litter picks…
      </span>
      <ul
        aria-hidden="true"
        className={cn("mt-6 grid animate-pulse grid-cols-1 gap-4", stacked && "lg:grid-cols-2")}
      >
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <CompletedEventCardSkeleton stacked={stacked} />
          </li>
        ))}
      </ul>
    </LatestCompletedEventsFrame>
  );
}

function LatestCompletedEventsFrame({
  loading,
  className,
  children,
}: {
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby="latest-completed-events-heading"
      aria-busy={loading || undefined}
      className={cn("rounded-3xl bg-mint p-4 sm:p-6 lg:p-8", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-forest text-forest"
          >
            <CircleCheckBig className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 id="latest-completed-events-heading" className="text-xl font-bold text-forest sm:text-2xl">
              Completed litter picks
            </h2>
            <p className="text-sm text-forest/80">See the most recently completed litter pick events</p>
          </div>
        </div>
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 self-start rounded-md py-1 text-sm font-semibold text-forest transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:self-auto"
        >
          Find more litter picks
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {children}
    </section>
  );
}

// Shared by the real card and its skeleton so the placeholder keeps the same footprint.
function completedCardClassName(stacked: boolean) {
  return cn(
    "grid h-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest/5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
    stacked && "lg:grid-cols-1"
  );
}

function completedPhotoClassName(stacked: boolean) {
  return cn("relative aspect-video sm:aspect-auto sm:min-h-64", stacked && "lg:aspect-video lg:min-h-0");
}

function CompletedEventCardSkeleton({ stacked }: { stacked: boolean }) {
  return (
    <div className={completedCardClassName(stacked)}>
      <div className={cn(completedPhotoClassName(stacked), "bg-gray-200")} />

      <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <div>
          <div className="h-6 w-24 rounded-full bg-gray-100" />
          <div className="mt-3 h-6 w-3/4 rounded bg-gray-200 sm:h-7" />
          <div className="mt-3 space-y-2">
            <div className="h-3.5 w-32 rounded bg-gray-100" />
            <div className="h-3.5 w-44 max-w-full rounded bg-gray-100" />
          </div>
          <div className="mt-3 h-3 w-36 rounded bg-gray-100" />
        </div>

        <div className="h-26 rounded-xl bg-gray-100" />
        <div className="mt-auto h-11 w-40 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

function CompletedEventCard({
  highlight,
  stacked,
}: {
  highlight: CompletedEventHighlight;
  stacked: boolean;
}) {
  const { event, stats, photoUrl } = highlight;
  // A group's name is the better "organiser" for events run on its behalf, matching the share cards.
  const organiser = event.group_name ?? event.organiser_name;

  const impact = [
    { icon: Trash2, value: stats.bags_collected, label: "Bags collected" },
    { icon: Users, value: stats.actual_attendees, label: "Volunteers" },
    { icon: Clock, value: stats.duration_hours, label: "Hours" },
  ].filter((item): item is typeof item & { value: number } => item.value != null);

  return (
    <div className={completedCardClassName(stacked)}>
      <div className={completedPhotoClassName(stacked)}>
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={`Volunteers at ${event.title}`}
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 35vw, 100vw"
            className="object-cover"
          />
        ) : (
          // Decorative stand-in until the organiser uploads a photo.
          <Image
            src="/images/litter-pick-cartoon.png"
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 35vw, 100vw"
            className="object-cover object-[25%_50%]"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-forest">
            <CircleCheckBig aria-hidden="true" className="h-3.5 w-3.5" />
            Completed
          </span>

          <h3 className="mt-2 line-clamp-2 text-lg font-bold text-gray-900 sm:text-xl">
            <Link
              href={`/events/${event.id}`}
              className="transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
            >
              {event.title}
            </Link>
          </h3>

          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            <Detail icon={<CalendarDays className="h-4 w-4" />}>
              <time dateTime={event.starts_at}>{formatDate(event.starts_at)}</time>
            </Detail>
            <Detail icon={<MapPin className="h-4 w-4" />}>
              {event.address_label && `${event.address_label}, `}
              <span className="whitespace-nowrap">{event.location_postcode}</span>
            </Detail>
          </ul>

          {organiser && (
            <p className="mt-2 text-xs text-gray-500">
              Organised by <span className="font-medium text-gray-700">{organiser}</span>
            </p>
          )}
        </div>

        {impact.length > 0 && (
          <ul className="flex divide-x divide-forest/15 rounded-xl bg-mint py-3">
            {impact.map(({ icon: Icon, value, label }) => (
              <li key={label} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-2 text-center">
                <Icon aria-hidden="true" className="h-6 w-6 text-forest" strokeWidth={1.75} />
                <p className="text-xl font-extrabold tabular-nums text-forest sm:text-2xl">
                  {value.toLocaleString("en-GB", { maximumFractionDigits: 1 })}
                </p>
                <p className="text-xs font-medium text-gray-600 sm:text-sm">{label}</p>
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/events/${event.id}`}
          className="mt-auto inline-flex items-center justify-center gap-2 self-start rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          See the results
          <span className="sr-only"> of {event.title}</span>          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function Detail({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-1.5">
      <span aria-hidden="true" className="mt-0.5 shrink-0 text-forest">
        {icon}
      </span>
      <span className="min-w-0 wrap-break-word">{children}</span>
    </li>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
