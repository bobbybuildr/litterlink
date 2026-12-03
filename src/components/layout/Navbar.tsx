import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { NavLinks } from "@/components/layout/NavLinks";
import { NavbarShell } from "@/components/layout/NavbarShell";
import { AvatarDropdown } from "@/components/layout/AvatarDropdown";
import { NavbarMobileMenu } from "@/components/layout/NavbarMobileMenu";
import { CalendarPlus } from "lucide-react";

export async function Navbar() {
  const supabase = await createClient();
  // Display only: the proxy has already refreshed the session on this request, and the claims are verified
  // locally, so no Auth round trip is needed. Anything that grants access must still call getUser().
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims ?? null;

  const profile = claims
    ? (
        await supabase
          .from("profiles")
          .select("display_name, avatar_url")
          .eq("id", claims.sub)
          .single()
      ).data
    : null;

  const initials = (profile?.display_name ?? claims?.email ?? "?")
    .charAt(0)
    .toUpperCase();

  return (
    <NavbarShell>
      <div className="mx-auto flex h-(--navbar-height) max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/LitterLink_logo-horizontal.png"
              alt="LitterLink"
              width={360}
              height={90}
              priority
              className="h-8 w-auto sm:h-10"
            />
          </Link>

          <NavLinks className="hidden md:flex" />
        </div>

        <div className="flex items-center gap-4">
          {claims ? (
            <div className="flex items-center gap-3">
              <NavbarMobileMenu isAuthenticated />
              <Link
                href="/events/create"
                className="hidden md:inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dark transition-colors"
                >
                <CalendarPlus className="h-4 w-4" />
                Create event
              </Link>
              <AvatarDropdown
                avatarUrl={profile?.avatar_url}
                displayName={profile?.display_name}
                initials={initials}
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavbarMobileMenu isAuthenticated={false} />
              <Link
                href="/sign-in"
                className="hidden md:inline-flex rounded-lg bg-brand px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-dark transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="hidden md:inline-flex rounded-lg border border-brand bg-white px-3 py-1.5 text-sm font-medium text-brand hover:bg-green-50 transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </NavbarShell>
  );
}
