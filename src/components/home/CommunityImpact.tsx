import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ChartNoAxesColumn,
  Clock,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommunityImpactProps {
  stats: {
    totalBags: number;
    volunteerCount: number;
    eventCount: number;
    totalHours: number;
  };
  className?: string;
}

/** The homepage's "Latest Community Impact": headline totals beside a photo (below it on small screens). */
export function CommunityImpact({ stats, className }: CommunityImpactProps) {
  return (
    <CommunityImpactFrame
      className={className}
      items={[
        { icon: Trash2, value: stats.totalBags, label: "Bags collected" },
        { icon: Users, value: stats.volunteerCount, label: "Volunteers" },
        { icon: CalendarCheck, value: stats.eventCount, label: "Events completed" },
        { icon: Clock, value: stats.totalHours, label: "Hours volunteered" },
      ]}
    />
  );
}

/** Stand-in for `CommunityImpact` while its totals load: everything but the figures is already in place. */
export function CommunityImpactSkeleton({ className }: { className?: string }) {
  return (
    <CommunityImpactFrame
      loading
      className={className}
      items={[
        { icon: Trash2, label: "Bags collected" },
        { icon: Users, label: "Volunteers" },
        { icon: CalendarCheck, label: "Events completed" },
        { icon: Clock, label: "Hours volunteered" },
      ]}
    />
  );
}

interface ImpactItem {
  icon: LucideIcon;
  label: string;
  /** Undefined while the figure is still loading. */
  value?: number;
}

function CommunityImpactFrame({
  items,
  loading,
  className,
}: {
  items: ImpactItem[];
  loading?: boolean;
  className?: string;
}) {
  return (
    <section
      aria-labelledby="community-impact-heading"
      aria-busy={loading || undefined}
      className={cn("overflow-hidden rounded-3xl bg-cream lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]", className)}
    >
      <div className="p-5 sm:p-8 lg:p-10">
        <div className="flex items-center gap-3">
          <ChartNoAxesColumn aria-hidden="true" className="h-7 w-7 shrink-0 text-brand sm:h-8 sm:w-8" />
          <h2 id="community-impact-heading" className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Latest Community Impact
          </h2>
        </div>
        <p className="mt-2 text-forest/80">Together, we&apos;re making a real difference.</p>

        {loading && (
          <span className="sr-only" role="status">
            Loading community impact figures…
          </span>
        )}
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-0 sm:divide-x sm:divide-forest/15">
          {items.map(({ icon: Icon, value, label }) => (
            <li key={label} className="flex flex-col items-center gap-1 text-center sm:px-3">
              <Icon aria-hidden="true" className="h-7 w-7 text-forest" strokeWidth={1.75} />
              {value === undefined ? (
                <div aria-hidden="true" className="h-8 w-16 animate-pulse rounded bg-forest/10 sm:h-9" />
              ) : (
                <p className="text-2xl font-extrabold tabular-nums text-forest sm:text-3xl">
                  {value.toLocaleString("en-GB")}
                </p>
              )}
              <p className="text-xs font-medium text-gray-600 sm:text-sm">{label}</p>
            </li>
          ))}
        </ul>

        <Link
          href="/impact"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:w-auto"
        >
          See the full impact
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>

      <div className="relative aspect-video sm:aspect-2/1 lg:aspect-auto lg:photo-arc">
        <Image
          src="/images/group-litter-pick.png"
          alt="A group of volunteers in hi-vis vests picking up litter in a park"
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
