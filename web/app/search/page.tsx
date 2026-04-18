import Link from "next/link";

import { ArrowLeftIcon, SparkleIcon } from "@/components/Icons";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopNav } from "@/components/layout/TopNav";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import { restaurants } from "@/lib/mock-restaurants";

const suggestionChips = [
  { emoji: "🍜", label: "오래된 냉면 맛집" },
  { emoji: "🍶", label: "허름한 동네 술집" },
  { emoji: "🥟", label: "3대째 운영하는 만두집" },
  { emoji: "🍱", label: "60년대 분위기 한정식" },
];

const searchResults = [
  {
    restaurant: restaurants.find((item) => item.slug === "jinju-hoegwan") ?? restaurants[0],
    reason:
      "40년 전통의 손맛과 오래된 골목 분위기가 살아 있어서, 정겨운 노포를 찾는 검색 의도와 잘 맞아요.",
  },
  {
    restaurant: restaurants.find((item) => item.slug === "yeongbinru") ?? restaurants[1],
    reason:
      "낡은 간판과 묵직한 불맛, 지역 단골의 비중이 높아 세월감 있는 중식 노포라는 조건과 잘 맞습니다.",
  },
  {
    restaurant: restaurants.find((item) => item.slug === "euljiro-boseok") ?? restaurants[0],
    reason:
      "세대를 이어 찾는 대표 메뉴와 을지로 특유의 빈티지한 분위기가 검색 문장에 담긴 감성과 닿아 있어요.",
  },
];

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] pb-32 text-zinc-950">
      <div className="md:hidden">
        <header className="fixed inset-x-0 top-0 z-50 bg-white/80 shadow-[0_20px_40px_rgba(0,0,0,0.04)] backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-screen-xl items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="rounded-full p-2 text-zinc-900 transition hover:bg-zinc-100 active:scale-95"
              >
                <ArrowLeftIcon />
              </Link>
              <div className="leading-tight">
                <h1 className="text-lg font-black text-zinc-900">AI 검색</h1>
                <p className="text-[14px] font-medium text-zinc-500">문장으로 노포를 찾아보세요</p>
              </div>
            </div>
          </div>
        </header>
      </div>
      <div className="hidden md:block">
        <TopNav active="search" />
      </div>

      <div className="mx-auto max-w-screen-md px-6 pt-24">
        <section className="mb-12 overflow-hidden rounded-2xl bg-white">
          <div className="relative">
            <textarea
              className="min-h-[10rem] w-full resize-none rounded-2xl border-none bg-zinc-100 p-6 text-lg font-medium outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900/20"
              placeholder={`예) 비 오는 날 어울리는 허름한 종로 술집
예) 40년 넘은 손칼국수 맛집
예) 아버지 세대부터 다닌 오래된 중국집`}
            />
            <span className="absolute right-4 bottom-4 text-xs font-medium text-zinc-400">0/100</span>
          </div>

          <button className="mt-4 w-full rounded-2xl bg-[#004C48] py-5 text-lg font-bold text-white shadow-lg shadow-teal-900/10 transition hover:opacity-90 active:scale-[0.98]">
            검색
          </button>

          <div className="mt-8">
            <h3 className="mb-4 px-1 text-sm font-bold text-zinc-500">이런 검색은 어떠세요?</h3>
            <div className="flex flex-wrap gap-2">
              {suggestionChips.map((chip) => (
                <button
                  key={chip.label}
                  className="flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-200"
                >
                  <span>{chip.emoji}</span>
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span className="text-emerald-700">
                <SparkleIcon />
              </span>
              <h2 className="text-xl font-black tracking-tight">17개의 노포를 찾았어요</h2>
            </div>
            <div className="flex gap-4 text-sm">
              <button className="font-bold text-[#004C48]">관련도순</button>
              <button className="font-medium text-zinc-400">노포지수순</button>
              <button className="font-medium text-zinc-400">거리순</button>
            </div>
          </div>

          <div className="grid gap-6">
            {searchResults.map(({ restaurant, reason }) => (
              <SearchResultCard key={restaurant.slug} restaurant={restaurant} reason={reason} />
            ))}
          </div>
        </section>
      </div>

      <MobileBottomNav active="search" />
    </main>
  );
}
