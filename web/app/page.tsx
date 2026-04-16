import Link from "next/link";

import { discoverRestaurants, type Restaurant } from "@/lib/mock-restaurants";

const filters = ["전체", "한식", "중식", "일식", "술집"];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function StarIcon({ filled = false, className = "size-4" }: { filled?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      className={className}
    >
      <path d="m12 3.7 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9L12 3.7Z" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
      <path d="M10.3 20a2 2 0 0 0 3.4 0" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-6">
      <path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="M7 4h10v16l-5-3-5 3V4Z" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z" />
      <path d="M9 4v14" />
      <path d="M15 6v14" />
    </svg>
  );
}

function ExploreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <path d="m14.5 9.5-5 5 2-7 7-2-4 4Z" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

function Marker({ restaurant }: { restaurant: Restaurant }) {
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

function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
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

function MobileRestaurantCard({ restaurant }: { restaurant: Restaurant }) {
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

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-zinc-950">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <span className="text-2xl font-black tracking-[-0.08em] text-zinc-950">Zenith Moss</span>
            <nav className="hidden items-center gap-6 text-sm font-semibold tracking-tight md:flex">
              <a className="border-b-2 border-teal-800 pb-1 text-teal-800" href="#">
                Discover
              </a>
              <a className="text-zinc-500 transition hover:text-zinc-950" href="#">
                Favorites
              </a>
              <a className="text-zinc-500 transition hover:text-zinc-950" href="#">
                Reservations
              </a>
              <a className="text-zinc-500 transition hover:text-zinc-950" href="#">
                Nopo Guide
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

      <div className="flex min-h-screen pt-16">
        <aside className="hidden w-[40%] min-w-[25rem] flex-col border-r border-zinc-200/70 bg-[#f8f8f6] md:flex">
          <div className="space-y-4 p-6">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-400">
                <SearchIcon />
              </span>
              <input
                type="text"
                placeholder="지역이나 음식 종류로 검색"
                className="w-full rounded-2xl border border-zinc-200 bg-white py-3 pr-4 pl-12 text-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-100"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {filters.map((filter, index) => (
                  <button
                    key={filter}
                    className={
                      index === 0
                        ? "rounded-full bg-teal-800 px-4 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-sm"
                        : "rounded-full bg-zinc-100 px-4 py-1.5 text-xs font-medium whitespace-nowrap text-zinc-600 transition hover:bg-zinc-200"
                    }
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <select className="shrink-0 bg-transparent py-1 pr-2 text-xs font-semibold text-zinc-500 outline-none">
                <option>거리순</option>
                <option>평점순</option>
              </select>
            </div>
          </div>

          <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-6 pb-8">
            {discoverRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        </aside>

        <section className="relative flex-1 overflow-hidden bg-[#eceee9]">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-75"
            style={{
              backgroundImage:
                "linear-gradient(rgba(244,244,241,0.45), rgba(244,244,241,0.45)), url('https://images.unsplash.com/photo-1510431198580-7727c9fa1e3a?auto=format&fit=crop&w=1600&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.45),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(15,118,110,0.10),transparent_25%)]" />

          {discoverRestaurants.map((restaurant) => (
            <Marker key={restaurant.id} restaurant={restaurant} />
          ))}

          <div className="absolute inset-x-4 top-4 z-30 space-y-3 md:hidden">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-zinc-400">
                <SearchIcon />
              </span>
              <input
                type="text"
                placeholder="지역이나 음식 종류로 검색"
                className="w-full rounded-[1.25rem] border border-white/70 bg-white/95 py-4 pr-4 pl-12 text-sm shadow-xl outline-none backdrop-blur-md"
              />
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter, index) => (
                <button
                  key={filter}
                  className={
                    index === 0
                      ? "rounded-full bg-teal-800 px-4 py-2 text-xs font-bold whitespace-nowrap text-white shadow-md"
                      : "rounded-full bg-white/90 px-4 py-2 text-xs font-bold whitespace-nowrap text-zinc-700 shadow-md backdrop-blur-sm"
                  }
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <button className="absolute right-6 bottom-6 z-30 flex size-14 items-center justify-center rounded-full bg-zinc-950 text-white shadow-2xl transition hover:scale-105 md:right-10 md:bottom-10">
            <LocationIcon />
          </button>

          <div className="absolute inset-x-0 bottom-0 z-40 rounded-t-[2rem] bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:hidden">
            <div className="flex justify-center py-3">
              <div className="h-1.5 w-12 rounded-full bg-zinc-200" />
            </div>
            <div className="overflow-hidden px-6 pb-24">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-black tracking-tight text-zinc-950">근처 노포 추천</h2>
                <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-400">
                  <span className="text-teal-800">거리순</span>
                  <span className="h-2 w-px bg-zinc-300" />
                  <span>평점순</span>
                </div>
              </div>
              <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                {discoverRestaurants.map((restaurant) => (
                  <MobileRestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-50 flex h-20 items-center justify-around rounded-t-[1.5rem] bg-white/90 px-6 pb-[max(env(safe-area-inset-bottom),0.75rem)] shadow-[0_-10px_30px_rgba(0,0,0,0.05)] backdrop-blur-xl md:hidden">
        <a className="-mt-6 flex size-12 items-center justify-center rounded-full bg-teal-800 text-white shadow-lg shadow-teal-100" href="#">
          <ExploreIcon />
        </a>
        <a className="flex flex-col items-center justify-center text-zinc-400" href="#">
          <MapIcon />
          <span className="text-[10px] font-bold">Map</span>
        </a>
        <a className="flex flex-col items-center justify-center text-zinc-400" href="#">
          <BookmarkIcon />
          <span className="text-[10px] font-bold">Saved</span>
        </a>
        <a className="flex flex-col items-center justify-center text-zinc-400" href="#">
          <ProfileIcon />
          <span className="text-[10px] font-bold">Profile</span>
        </a>
      </nav>
    </main>
  );
}
