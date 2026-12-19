import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Calendar, Flame, MapPin, Users, UsersRound } from "lucide-react";
import { GROUP_TYPE_LABELS } from "@/lib/constants";
import type { GroupWithCounts } from "@/lib/events";
import { cn } from "@/lib/utils";

interface FeaturedGroupProps {
  group: GroupWithCounts;
  className?: string;
}

/** The homepage's "Featured group": the same most-active group that `/groups` showcases, as a single card. */
export function FeaturedGroup({ group, className }: FeaturedGroupProps) {
  const typeLabel = GROUP_TYPE_LABELS[group.group_type] ?? "Organisation";
  const locationLabel = group.location_name || group.location_postcode;

  return (
    <FeaturedGroupFrame className={className}>
      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-accent/10 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        {group.logo_url ? (
          <Image
            src={group.logo_url}
            alt={`${group.name} logo`}
            width={96}
            height={96}
            className="h-16 w-16 shrink-0 rounded-2xl border border-gray-100 object-cover sm:h-24 sm:w-24"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent sm:h-24 sm:w-24"
          >
            <Users className="h-8 w-8 sm:h-10 sm:w-10" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
            <Flame aria-hidden="true" className="h-3.5 w-3.5" />
            Most active this month
          </span>

          <div className="mt-2 flex items-center gap-1.5">
            <h3 className="min-w-0 text-lg font-bold text-gray-900 sm:text-xl">
              <Link
                href={`/groups/${group.slug}`}
                className="block truncate transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {group.name}
              </Link>
            </h3>
            {group.creator_is_verified && (
              <BadgeCheck className="h-5 w-5 shrink-0 text-accent" aria-label="Verified group" />
            )}
          </div>
          <p className="text-xs font-medium text-gray-500">{typeLabel}</p>

          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
            {locationLabel && <Detail icon={<MapPin className="h-4 w-4" />}>{locationLabel}</Detail>}
            <Detail icon={<Users className="h-4 w-4" />}>
              {group.member_count} member{group.member_count !== 1 ? "s" : ""}
            </Detail>
            <Detail icon={<Calendar className="h-4 w-4" />}>
              {group.upcoming_event_count} upcoming event{group.upcoming_event_count !== 1 ? "s" : ""}
            </Detail>
          </ul>

          {group.description && <p className="mt-3 line-clamp-2 text-sm text-gray-600">{group.description}</p>}
        </div>

        <Link
          href={`/groups/${group.slug}`}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View group
          <span className="sr-only">: {group.name}</span>          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </FeaturedGroupFrame>
  );
}

/** Stand-in for `FeaturedGroup` while the group loads: the real heading and link, with a placeholder card. */
export function FeaturedGroupSkeleton({ className }: { className?: string }) {
  return (
    <FeaturedGroupFrame loading className={className}>
      <span className="sr-only" role="status">
        Loading featured group…
      </span>
      <div
        aria-hidden="true"
        className="mt-6 flex animate-pulse flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-accent/10 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
      >
        <div className="h-16 w-16 shrink-0 rounded-2xl bg-gray-100 sm:h-24 sm:w-24" />
        <div className="min-w-0 flex-1">
          <div className="h-6 w-40 rounded-full bg-gray-100" />
          <div className="mt-3 h-6 w-2/3 rounded bg-gray-200 sm:h-7" />
          <div className="mt-2 h-3 w-24 rounded bg-gray-100" />
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <div className="h-3.5 w-28 rounded bg-gray-100" />
            <div className="h-3.5 w-24 rounded bg-gray-100" />
            <div className="h-3.5 w-32 rounded bg-gray-100" />
          </div>
          <div className="mt-3 h-3.5 w-full max-w-md rounded bg-gray-100" />
        </div>
        <div className="h-11 w-full shrink-0 rounded-full bg-gray-200 sm:w-36" />
      </div>
    </FeaturedGroupFrame>
  );
}

function FeaturedGroupFrame({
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
      aria-labelledby="featured-group-heading"
      aria-busy={loading || undefined}
      className={cn("rounded-3xl bg-accent/10 p-4 sm:p-6 lg:p-8", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-accent text-accent"
          >
            <UsersRound className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 id="featured-group-heading" className="text-xl font-bold text-accent sm:text-2xl">
              Featured group
            </h2>
            <p className="text-sm text-accent/80">Join a community that&apos;s making a difference</p>
          </div>
        </div>
        <Link
          href="/groups"
          className="inline-flex items-center gap-1.5 self-start rounded-md py-1 text-sm font-semibold text-accent transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:self-auto"
        >
          View all groups
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      {children}
    </section>
  );
}

function Detail({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-1.5">
      <span aria-hidden="true" className="mt-0.5 shrink-0 text-accent">
        {icon}
      </span>
      <span className="min-w-0 wrap-break-word">{children}</span>
    </li>
  );
}
