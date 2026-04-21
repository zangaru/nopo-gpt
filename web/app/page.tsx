import { LocationIcon, SearchIcon } from "@/components/Icons";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopNav } from "@/components/layout/TopNav";
import { RestaurantCard, MobileRestaurantCard } from "@/components/restaurant/RestaurantCard";
import { RestaurantMarker } from "@/components/restaurant/RestaurantMarker";
import { discoverRestaurants } from "@/lib/mock-restaurants";

const filters = ["전체", "한식", "중식", "일식", "술집"];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-zinc-950">
      <TopNav active="discover" />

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
            <RestaurantMarker key={restaurant.id} restaurant={restaurant} />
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

      <MobileBottomNav active="discover" className="px-6" />
    </main>
  );
}
