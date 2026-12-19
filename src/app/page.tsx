import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { CommunityImpact, CommunityImpactSkeleton } from "@/components/home/CommunityImpact";
import { FeaturedGroup, FeaturedGroupSkeleton } from "@/components/home/FeaturedGroup";
import { HomeHero } from "@/components/home/HomeHero";
import {
  LatestCompletedEvents,
  LatestCompletedEventsSkeleton,
} from "@/components/home/LatestCompletedEvents";
import { UpcomingEvents, UpcomingEventsSkeleton } from "@/components/home/UpcomingEvents";
import { JsonLd } from "@/components/JsonLd";
import {
  getLatestCompletedEvents,
  getMostActiveGroup,
  getUpcomingEvents,
} from "@/lib/events";
import { getHomepageStats } from "@/lib/impact";
import { DEFAULT_DESCRIPTION, pageMetadata } from "@/lib/seo";
import { siteOrganizationJsonLd, websiteJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "LitterLink — Find Local Litter Picks Near You",
  absoluteTitle: true,
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

const UPCOMING_EVENT_COUNT = 2;
const COMPLETED_EVENT_COUNT = 2;

interface Props {
  searchParams: Promise<{ error?: string; error_code?: string; error_description?: string }>;
}

export default async function HomePage({ searchParams }: Props) {
  const { error_code, error_description } = await searchParams;

  if (error_code === "otp_expired") {
    redirect(
      "/forgot-password?error=" +
        encodeURIComponent("Your password reset link has expired. Please request a new one.")
    );
  }

  if (error_code) {
    const description = error_description
      ? decodeURIComponent(error_description)
      : "Something went wrong. Please try again.";
    redirect("/sign-in?error=" + encodeURIComponent(description));
  }

  return (
    <div>
      <JsonLd nodes={[siteOrganizationJsonLd(), websiteJsonLd()]} />
      <HomeHero />

      {/* Each data-backed section streams in behind its own skeleton so the page never waits on the slowest query */}
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        <Suspense fallback={<UpcomingEventsSkeleton count={UPCOMING_EVENT_COUNT} />}>
          <UpcomingEventsSection />
        </Suspense>
        <Suspense fallback={<CommunityImpactSkeleton />}>
          <CommunityImpactSection />
        </Suspense>
        <Suspense fallback={<LatestCompletedEventsSkeleton count={COMPLETED_EVENT_COUNT} />}>
          <LatestCompletedEventsSection />
        </Suspense>
        <Suspense fallback={<FeaturedGroupSkeleton />}>
          <FeaturedGroupSection />
        </Suspense>
      </div>

      {/* How it works */}
      <section className="px-4 py-1">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-bold text-forest">
            Getting involved is simple
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <Step
              number="1"
              title="📍 Find an event"
              description="Browse upcoming litter picks by postcode, date or map view."
            />
            <Step
              number="2"
              title="🤝 Join up"
              description="RSVP in one click and get all the details instantly."
            />
            <Step
              number="3"
              title="📊 Track your impact"
              description="Show up, help clean up, and see your contribution added to the collective total."
            />
          </div>
        </div>
      </section>

      {/* Secondary CTA */}
      <section className="flex flex-col items-center justify-center gap-3 px-4 pb-10 pt-8 sm:flex-row">
        <Link
          href="/events"
          className="inline-block rounded-xl border border-forest px-6 py-3 text-sm font-semibold text-forest transition-colors hover:bg-mint"
        >
          Browse upcoming events
        </Link>
        <Link
          href="/groups"
          className="inline-block rounded-xl border border-forest px-6 py-3 text-sm font-semibold text-forest transition-colors hover:bg-mint"
        >
          Find a litter-picking group
        </Link>
      </section>

      {/* CTA */}
      <section className="px-4 pb-10 sm:px-6 lg:px-8">
        <div className="relative mx-auto flex max-w-7xl flex-col gap-5 overflow-hidden rounded-3xl bg-mint px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between md:gap-8 md:pl-44">
          <Leaf
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 left-2 hidden h-24 w-24 -rotate-12 fill-current text-brand/25 md:block"
            strokeWidth={1.25}
          />
          <Leaf
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-14 hidden h-28 w-28 rotate-12 fill-current text-forest/20 md:block"
            strokeWidth={1.25}
          />
          <div className="relative">
            <h2 className="text-xl font-bold text-forest sm:text-2xl">A cleaner, greener UK — together</h2>
            <p className="mt-1 text-sm text-forest/80 sm:text-base">
              Join volunteers across the UK who are turning small actions into real change.
            </p>
          </div>
          <Link
            href="/sign-up"
            className="relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            Get involved today
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

async function UpcomingEventsSection() {
  return <UpcomingEvents events={await getUpcomingEvents(UPCOMING_EVENT_COUNT)} />;
}

async function CommunityImpactSection() {
  return <CommunityImpact stats={await getHomepageStats()} />;
}

async function LatestCompletedEventsSection() {
  const completedEvents = await getLatestCompletedEvents(COMPLETED_EVENT_COUNT);
  if (completedEvents.length === 0) return null;
  return <LatestCompletedEvents highlights={completedEvents} />;
}

async function FeaturedGroupSection() {
  // Same pick as the "Featured Group" on /groups, read as one row instead of every group
  const featuredGroup = await getMostActiveGroup();
  if (!featuredGroup) return null;
  return <FeaturedGroup group={featuredGroup} />;
}

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-forest text-lg font-bold text-white">
        {number}
      </div>
      <h3 className="mb-1 font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}
