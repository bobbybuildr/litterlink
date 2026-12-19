import Link from "next/link";
import { ArrowRight, CalendarDays, CalendarPlus, Clock, MapPin } from "lucide-react";
import { EventIconTile } from "@/components/events/EventIconTile";
import { londonClockTime, londonDateParts } from "@/lib/datetime";
import type { EventWithCount } from "@/lib/events";
import { cn } from "@/lib/utils";

interface UpcomingEventsProps {
  events: EventWithCount[];
  className?: string;
}

interface UpcomingEventsSkeletonProps {
  /** How many placeholder cards to show — match the number of events the page loads. */
  count: number;
  className?: string;
}

/** The homepage's "Upcoming litter picks": the next few events as cards, or a prompt to create one. */
export function UpcomingEvents({ events, className }: UpcomingEventsProps) {
  return (
    <UpcomingEventsFrame className={className}>
      {events.length > 0 ? (
        <ul className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {events.map((event) => (
            <li key={event.id}>
              <UpcomingEventCard event={event} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="font-semibold text-gray-900">No litter picks are coming up just yet</p>
          <p className="mt-1 text-sm text-gray-600">Be the first to bring your neighbours together.</p>
          <Link
            href="/events/create"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <CalendarPlus aria-hidden="true" className="h-4 w-4" />
            Create an event
          </Link>
        </div>
      )}
    </UpcomingEventsFrame>
  );
}

/** Stand-in for `UpcomingEvents` while its events load: the real heading and link, with placeholder cards. */
export function UpcomingEventsSkeleton({ count, className }: UpcomingEventsSkeletonProps) {
  return (
    <UpcomingEventsFrame loading className={className}>
      <span className="sr-only" role="status">
        Loading upcoming litter picks…
      </span>
      <ul aria-hidden="true" className="mt-6 grid animate-pulse grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
            <UpcomingEventCardSkeleton />
          </li>
        ))}
      </ul>
    </UpcomingEventsFrame>
  );
}

function UpcomingEventsFrame({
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
      aria-labelledby="upcoming-events-heading"
      aria-busy={loading || undefined}
      className={cn("rounded-3xl bg-mint p-4 sm:p-6 lg:p-8", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-forest text-forest"
          >
            <CalendarDays className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 id="upcoming-events-heading" className="text-xl font-bold text-forest sm:text-2xl">
              Upcoming litter picks
            </h2>
            <p className="text-sm text-forest/80">Get involved in your local community</p>
          </div>
        </div>
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 self-start rounded-md py-1 text-sm font-semibold text-forest transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:self-auto"
        >
          View all events
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {children}
    </section>
  );
}

function UpcomingEventCardSkeleton() {
  return (
    <div className="flex h-full items-start gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-forest/5 sm:gap-4 sm:p-4">
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:gap-4">
        <div className="h-16 w-14 shrink-0 rounded-xl bg-gray-100" />
        <div className="h-14 w-14 shrink-0 rounded-2xl bg-gray-100 sm:h-16 sm:w-16" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="h-5 w-3/4 rounded bg-gray-200 sm:h-7" />
        <div className="mt-2.5 space-y-2">
          <div className="h-3.5 w-24 rounded bg-gray-100" />
          <div className="h-3.5 w-48 max-w-full rounded bg-gray-100" />
        </div>
        <div className="mt-3 h-3 w-36 rounded bg-gray-100" />
      </div>
    </div>
  );
}

function UpcomingEventCard({ event }: { event: EventWithCount }) {
  const date = londonDateParts(event.starts_at);
  // A group's name is the better "organiser" for events run on its behalf, matching the share cards.
  const organiser = event.group_name ?? event.organiser_name;

  return (
    <Link
      href={`/events/${event.id}`}
      className="group flex h-full items-start gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-forest/5 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:gap-4 sm:p-4"
    >
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:gap-4">
        <time
          dateTime={event.starts_at}
          className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-mint text-forest"
        >
          <span className="sr-only">{formatFullDate(event.starts_at)}</span>
          <span aria-hidden="true" className="text-[11px] font-semibold uppercase leading-none tracking-wide">
            {date.weekday}
          </span>
          <span aria-hidden="true" className="text-2xl font-extrabold leading-tight">
            {date.day}
          </span>
          <span aria-hidden="true" className="text-[11px] font-semibold uppercase leading-none tracking-wide">
            {date.month}
          </span>
        </time>

        <EventIconTile iconKey={event.icon_key} className="h-14 w-14 sm:h-16 sm:w-16" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-bold text-gray-900 transition-colors group-hover:text-brand sm:text-lg">
          {event.title}
        </h3>
        <ul className="mt-1.5 space-y-1 text-sm text-gray-600">
          <Detail icon={<Clock className="h-4 w-4" />}>{londonClockTime(event.starts_at)}</Detail>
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
    </Link>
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

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Europe/London",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
