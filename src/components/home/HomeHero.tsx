import Image from "next/image";
import Link from "next/link";
import { FlashBanner } from "@/components/FlashBanner";
import { PostcodeSearch } from "@/components/PostcodeSearch";
import { cn } from "@/lib/utils";

interface HomeHeroProps {
  className?: string;
}

/**
 * From `md` up the photo is pinned to the right and the section is pulled up by `--navbar-height`, so the photo
 * runs behind the (then transparent) navbar. Below `md` the photo sits behind the copy with a mint overlay.
 */
export function HomeHero({ className }: HomeHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden bg-mint md:-mt-(--navbar-height)",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden md:left-auto md:w-[48%] md:photo-wave">
        <Image
          src="/images/litter-pick-cartoon.png"
          alt="Illustration of two volunteers in hi-vis vests picking up litter in a park"
          fill
          preload
          sizes="(min-width: 768px) 48vw, 100vw"
          className="object-cover object-[15%_50%]"
        />
        <div className="absolute inset-0 bg-mint/80 md:hidden" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 md:pb-16 md:pt-[calc(var(--navbar-height)+3rem)] lg:px-8">
        <div className="md:w-1/2">
          <FlashBanner className="mb-6 w-fit" />
          <h1 className="text-balance text-[clamp(1.875rem,4.2vw,3rem)] font-extrabold leading-tight tracking-tight text-forest">
            <span className="block">Cleaner communities.</span>
            <span className="block">Greener future.</span>
          </h1>
          <p className="mt-4 max-w-md text-balance text-base text-forest/90 sm:text-lg">
            Find local litter picks, join a community and help make a difference.
          </p>
          <PostcodeSearch className="mt-6 sm:mt-8" />
          <p className="mt-4 text-sm text-forest/80">
            Running a cleanup?&nbsp;
            <Link
              href="/events/create"
              className="font-semibold underline underline-offset-2 transition-colors hover:text-forest"
            >
              Create an event
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
