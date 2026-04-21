import Link from "next/link";

import { CloseIcon, StarIcon } from "@/components/Icons";
import type { Restaurant } from "@/lib/mock-restaurants";

type RestaurantMarkerProps = {
  restaurant: Restaurant;
};

export function RestaurantMarker({ restaurant }: RestaurantMarkerProps) {
  if (restaurant.selected) {
    return (
      <div
        className="absolute z-20 -translate-x-1/2 -translate-y-full"
        style={{ top: restaurant.marker.top, left: restaurant.marker.left }}
      >
        <div className="w-[19rem] overflow-hidden rounded-[1.5rem] border border-white/70 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
          <div className="grid h-24 grid-cols-3 gap-0.5 bg-zinc-200">
            {(restaurant.gallery ?? [restaurant.image, restaurant.image, restaurant.image]).map((image, index) => (
              <div
                key={`${restaurant.id}-${index}`}
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${image})` }}
              />
            ))}
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-black tracking-tight text-teal-900">{restaurant.name}</h4>
                  <button className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2 py-1 text-[10px] font-bold text-zinc-700 transition hover:bg-zinc-50">
                    <StarIcon className="size-3.5" />
                    저장
                  </button>
                </div>
                <p className="text-sm font-bold text-orange-600">{restaurant.accent}</p>
              </div>
              <button className="rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700">
                <CloseIcon />
              </button>
            </div>
            <div className="space-y-2 text-xs font-medium text-zinc-600">
              <div className="flex items-center gap-1 text-orange-600">
                <span className="text-zinc-900">평점</span>
                <span className="font-bold">{restaurant.rating.toFixed(1)}</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <StarIcon key={value} filled={value <= Math.round(restaurant.rating)} className="size-3.5" />
                  ))}
                </div>
                <span className="text-zinc-400">({restaurant.reviews}건)</span>
              </div>
              <div className="flex gap-2">
                <span className="shrink-0 text-zinc-400">주소</span>
                <span className="text-zinc-700">{restaurant.address}</span>
              </div>
              <div className="flex gap-2">
                <span className="shrink-0 text-zinc-400">번호</span>
                <span className="font-bold text-teal-800">{restaurant.phone}</span>
              </div>
            </div>
            <Link
              href={`/restaurant/${restaurant.slug}`}
              className="inline-flex rounded-xl bg-teal-800 px-3 py-2 text-xs font-bold text-white transition hover:bg-teal-700"
            >
              상세 보기
            </Link>
          </div>
        </div>
        <div className="-mt-2 flex flex-col items-center">
          <div className="size-4 rotate-45 border-r border-b border-zinc-100 bg-white shadow-md" />
          <div className="mt-2 size-3 rounded-full border-2 border-white bg-teal-700 shadow-md" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ top: restaurant.marker.top, left: restaurant.marker.left }}
    >
      <Link
        href={`/restaurant/${restaurant.slug}`}
        className="rounded-full border border-teal-200/80 bg-white px-3 py-1.5 text-xs font-bold text-zinc-900 shadow-lg transition hover:scale-105"
      >
        {restaurant.name}
      </Link>
    </div>
  );
}
