import Link from "next/link";

import { BellIcon, UserIcon } from "@/components/Icons";

type TopNavProps = {
  active: "discover" | "search" | "report";
};

const navItems = [
  { href: "/", label: "Discover", key: "discover" },
  { href: "/search", label: "Search", key: "search" },
  { href: "/report", label: "Report", key: "report" },
] as const;

export function TopNav({ active }: TopNavProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <span className="text-2xl font-black tracking-[-0.08em] text-zinc-950">Zenith Moss</span>
          <nav className="hidden items-center gap-6 text-sm font-semibold tracking-tight md:flex">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={
                  active === item.key
                    ? "border-b-2 border-teal-800 pb-1 text-teal-800"
                    : "text-zinc-500 transition hover:text-zinc-950"
                }
              >
                {item.label}
              </Link>
            ))}
            <a className="text-zinc-500 transition hover:text-zinc-950" href="#">
              Profile
            </a>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <button className="rounded-full p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950">
            <BellIcon />
          </button>
          <button className="rounded-full p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950">
            <UserIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
