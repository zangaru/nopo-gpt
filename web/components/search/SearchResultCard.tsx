import Link from "next/link";

import { ArrowRightIcon } from "@/components/Icons";
import type { Restaurant } from "@/lib/mock-restaurants";

type SearchResultCardProps = {
  restaurant: Restaurant;
  reason: string;
};

export function SearchResultCard({ restaurant, reason }: SearchResultCardProps) {
  return (
    <Link
      href={`/restaurant/${restaurant.slug}`}
      className="group flex flex-col gap-5 rounded-2xl bg-white p-5 transition hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] sm:flex-row"
    >
      <div
        className="h-40 rounded-2xl bg-zinc-200 bg-cover bg-center sm:h-28 sm:w-28 sm:shrink-0"
        style={{ backgroundImage: `url(${restaurant.image})` }}
      />
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="mb-1 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold">{restaurant.name}</h3>
            <div className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-amber-800">
              NOPO {restaurant.nopoScore}
            </div>
          </div>
          <p className="mb-3 text-sm text-zinc-500">{restaurant.address}</p>
          <div className="rounded-xl bg-emerald-100/50 p-3">
            <p className="text-[13px] font-semibold leading-relaxed text-emerald-900">
              <span className="opacity-70">이 식당이 매칭된 이유:</span> {reason}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1 text-sm font-bold text-[#004C48]">
          자세히 보기
          <ArrowRightIcon />
        </div>
      </div>
    </Link>
  );
}
