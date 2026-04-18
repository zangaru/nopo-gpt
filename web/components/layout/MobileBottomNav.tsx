import Link from "next/link";

import { AddCircleIcon, ExploreIcon, ProfileIcon, SearchIcon } from "@/components/Icons";

type MobileBottomNavProps = {
  active: "discover" | "search" | "report";
  className?: string;
};

const navItems = [
  { href: "/", label: "Discover", key: "discover" as const },
  { href: "/search", label: "Search", key: "search" as const },
  { href: "/report", label: "Report", key: "report" as const },
];

function NavIcon({ itemKey, active }: { itemKey: MobileBottomNavProps["active"]; active: MobileBottomNavProps["active"] }) {
  if (itemKey === "discover") {
    return <ExploreIcon />;
  }

  if (itemKey === "search") {
    return <SearchIcon filled={active === "search"} />;
  }

  return <AddCircleIcon filled={active === "report"} />;
}

export function MobileBottomNav({ active, className = "" }: MobileBottomNavProps) {
  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-50 flex items-center justify-around rounded-t-[1.5rem] bg-white/90 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] shadow-[0_-10px_30px_rgba(0,0,0,0.05)] backdrop-blur-xl md:hidden ${className}`}
    >
      {navItems.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={
            active === item.key
              ? "flex flex-col items-center justify-center rounded-full bg-teal-50 px-5 py-2 text-teal-700 transition active:scale-90"
              : "flex flex-col items-center justify-center px-5 py-2 text-zinc-400 transition active:scale-90"
          }
        >
          <NavIcon itemKey={item.key} active={active} />
          <span className="mt-1 text-[11px] font-medium tracking-wide">{item.label}</span>
        </Link>
      ))}
      <a className="flex flex-col items-center justify-center px-5 py-2 text-zinc-400 transition active:scale-90" href="#">
        <ProfileIcon />
        <span className="mt-1 text-[11px] font-medium tracking-wide">Profile</span>
      </a>
    </nav>
  );
}
