import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import {
  ArrowLeftIcon,
  BookmarkIcon,
  HeartIcon,
  InfoIcon,
  MenuIcon,
  PhoneIcon,
  PinIcon,
  ProfileIcon,
  ShareIcon,
  SparkleIcon,
  StarIcon,
} from "@/components/Icons";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getRestaurantBySlug } from "@/lib/mock-restaurants";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function IconButton({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`rounded-full p-2 text-zinc-700 transition hover:bg-zinc-100 active:scale-95 ${className}`}
    >
      {children}
    </button>
  );
}

export default async function RestaurantDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const restaurant = getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] pb-28 text-zinc-950">
      <header className="fixed inset-x-0 top-0 z-50 mx-auto flex h-16 w-full max-w-[45rem] items-center justify-between bg-white/80 px-6 shadow-[0_20px_40px_rgba(0,0,0,0.04)] backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Link href="/" className="rounded-full p-2 text-zinc-900 transition hover:bg-zinc-100 active:scale-95">
            <ArrowLeftIcon />
          </Link>
          <h1 className="text-lg font-bold tracking-tight text-zinc-950">Restaurant Details</h1>
        </div>
        <IconButton>
          <ShareIcon />
        </IconButton>
      </header>

      <div className="mx-auto flex max-w-[45rem] flex-col gap-8 px-4 pt-20">
        <section className="space-y-6">
          <div className="h-[15rem] overflow-hidden rounded-[2rem] shadow-sm">
            <div
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url(${restaurant.image})` }}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-extrabold tracking-tight text-zinc-950">{restaurant.name}</h2>
              <IconButton className="text-red-500">
                <HeartIcon />
              </IconButton>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700">
                {restaurant.category}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">
                {restaurant.status}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400">
                    <PinIcon />
                  </span>
                  <span className="text-sm font-medium text-zinc-800">{restaurant.address}</span>
                </div>
                <button type="button" className="text-zinc-500 transition hover:text-zinc-900">
                  <BookmarkIcon />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400">
                    <PhoneIcon />
                  </span>
                  <span className="text-sm font-medium text-zinc-800">{restaurant.phone}</span>
                </div>
                <a href={`tel:${restaurant.phone}`} className="text-zinc-500 transition hover:text-zinc-900">
                  <PhoneIcon />
                </a>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                <span className="text-zinc-400">
                  <MenuIcon />
                </span>
                <span className="text-sm font-medium text-zinc-800">
                  대표 메뉴:
                  <span className="text-zinc-500"> {restaurant.representativeMenu.join(" · ")}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6 rounded-[2rem] border border-zinc-200/70 bg-zinc-50 p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-teal-800">
              <SparkleIcon />
            </span>
            <h3 className="text-lg font-bold tracking-tight">노포 지수</h3>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="text-[3rem] leading-none font-black text-emerald-900">
              {restaurant.nopoScore.toFixed(1)}
              <span className="ml-1 text-lg font-medium text-zinc-400">/ 10</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full bg-teal-800 shadow-[0_0_12px_rgba(0,76,72,0.3)]"
                style={{ width: `${restaurant.nopoScore * 10}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1 text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">역사성</div>
              <div className="text-lg font-bold">{restaurant.subScores.history.toFixed(1)}</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">단골 충성도</div>
              <div className="text-lg font-bold">{restaurant.subScores.loyalty.toFixed(1)}</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">음식 일관성</div>
              <div className="text-lg font-bold">{restaurant.subScores.consistency.toFixed(1)}</div>
            </div>
          </div>

          <div className="space-y-6 px-2">
            <p className="text-center text-base font-bold text-zinc-900">{restaurant.oneLiner}</p>

            <div className="flex justify-center gap-4 text-xs font-medium text-zinc-500">
              {restaurant.amenities.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1">
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap justify-center gap-2">
                {restaurant.good.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {restaurant.bad.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[2rem] border border-teal-100 bg-teal-50/60 p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-teal-800">
              <SparkleIcon />
            </span>
            <h3 className="text-lg font-bold tracking-tight">AI 리뷰 요약</h3>
          </div>

          <p className="leading-8 font-medium text-zinc-600">
            &quot;{restaurant.aiSummary}&quot;
            <span className="ml-1 inline-block h-5 w-0.5 animate-pulse bg-teal-800 align-middle" />
          </p>

          <div className="mt-4 flex items-center gap-1 text-[11px] font-medium text-zinc-400">
            <InfoIcon />
            {restaurant.aiSourceLabel}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold tracking-tight">방문자 리뷰 ({restaurant.reviews})</h3>
            <Link
              href={`/restaurant/${restaurant.slug}/review`}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-bold transition hover:bg-zinc-100 active:scale-95"
            >
              리뷰 작성하기
            </Link>
          </div>

          <div className="space-y-4">
            {restaurant.visitorReviews.map((review) => (
              <article key={`${review.author}-${review.date}`} className="space-y-3 rounded-[2rem] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-zinc-200 text-zinc-500">
                      <ProfileIcon />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{review.author}</div>
                      <div className="text-[11px] text-zinc-400">{review.date}</div>
                    </div>
                  </div>
                  <div className="flex text-teal-800">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <StarIcon key={value} filled={value <= review.rating} className="size-4" />
                    ))}
                  </div>
                </div>
                <p className="line-clamp-3 text-sm leading-7 text-zinc-600">{review.content}</p>
                <button type="button" className="text-xs font-bold uppercase tracking-[0.2em] text-teal-800">
                  더보기
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="px-2 text-xl font-bold tracking-tight">비슷한 노포</h3>
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-4">
            {restaurant.nearby.map((nearby, index) => (
              <article key={`${nearby.name}-${index}`} className={`w-48 flex-none ${index === 0 ? "ml-2" : ""}`}>
                <div className="mb-2 h-32 overflow-hidden rounded-[2rem]">
                  <div
                    className="h-full w-full bg-cover bg-center transition duration-300 hover:scale-105"
                    style={{ backgroundImage: `url(${nearby.image})` }}
                  />
                </div>
                <div className="text-sm font-bold text-zinc-950">{nearby.name}</div>
                <div className="text-[11px] text-zinc-400">{nearby.description}</div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <MobileBottomNav active="discover" className="mx-auto max-w-[45rem] bg-white/85 px-8 backdrop-blur-md" />
    </main>
  );
}
