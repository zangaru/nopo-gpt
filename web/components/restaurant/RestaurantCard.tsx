import Link from "next/link";

import { StarIcon } from "@/components/Icons";
import type { Restaurant } from "@/lib/mock-restaurants";

type RestaurantCardProps = {
  restaurant: Restaurant;
};

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <Link
      href={`/restaurant/${restaurant.slug}`}
      className="group flex gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
    >
      <div
        className="h-20 w-20 shrink-0 rounded-2xl bg-zinc-200 bg-cover bg-center"
        style={{ backgroundImage: `url(${restaurant.image})` }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="truncate pr-2 text-base font-bold text-zinc-950">{restaurant.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-100 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
            <StarIcon filled className="size-3" />
            노포지수 {restaurant.nopoScore}
          </span>
        </div>
        <p className="mt-1 truncate text-sm text-zinc-500">{restaurant.description}</p>
        <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
          <span className="rounded-md bg-teal-50 px-2 py-1 text-teal-800">{restaurant.category}</span>
          <span className="text-zinc-300">•</span>
          <span className="text-zinc-600">{restaurant.distance}</span>
        </div>
      </div>
    </Link>
  );
}

export function MobileRestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <Link
      href={`/restaurant/${restaurant.slug}`}
      className="flex min-w-[18.75rem] flex-col gap-3 rounded-[1.5rem] border border-zinc-100 bg-zinc-50 p-4 shadow-sm"
    >
      <div className="flex gap-3">
        <div
          className="h-20 w-20 shrink-0 rounded-2xl bg-zinc-200 bg-cover bg-center"
          style={{ backgroundImage: `url(${restaurant.image})` }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h4 className="truncate text-sm font-bold text-zinc-950">{restaurant.name}</h4>
            <span className="text-zinc-400 transition group-hover:text-zinc-700">
              <StarIcon className="size-4.5" />
            </span>
          </div>
          <p className="mt-1 text-[11px] font-bold text-orange-600">{restaurant.accent}</p>
          <div className="mt-2 text-[10px] font-bold text-teal-800">노포지수 {restaurant.nopoScore}</div>
        </div>
      </div>
      <div className="space-y-1 border-t border-zinc-100 pt-2 text-[10px]">
        <div className="flex items-center gap-1 font-bold text-orange-600">
          <span className="text-zinc-500">평점</span>
          {restaurant.rating.toFixed(1)}
          <span className="ml-1 text-zinc-300">({restaurant.reviews})</span>
        </div>
        <div className="flex gap-2 text-zinc-600">
          <span className="shrink-0 text-zinc-400">주소</span>
          <span className="truncate">{restaurant.address}</span>
        </div>
      </div>
    </Link>
  );
}
