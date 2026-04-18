import Link from "next/link";
import { notFound } from "next/navigation";

import {
  CameraIcon,
  ChevronDownIcon,
  CloseIcon,
  StarIcon,
} from "@/components/Icons";
import { getRestaurantBySlug } from "@/lib/mock-restaurants";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ReviewWritePage({ params }: PageProps) {
  const { slug } = await params;
  const restaurant = getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-zinc-950 md:flex md:items-center md:justify-center md:p-8">
      <div className="pointer-events-none fixed inset-0 z-0 hidden md:block">
        <div className="grid h-full grid-cols-2 opacity-20 blur-sm">
          <div className="bg-zinc-100 p-12">
            <div className="mb-8 h-64 w-full rounded-3xl bg-white" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 rounded bg-zinc-300" />
              <div className="h-4 w-1/2 rounded bg-zinc-200" />
            </div>
          </div>
          <div className="bg-[#f7f7f5] p-12">
            <div className="grid grid-cols-2 gap-4">
              <div className="h-40 rounded-3xl bg-zinc-100" />
              <div className="h-40 rounded-3xl bg-zinc-100" />
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-0 z-10 flex flex-col items-center justify-end bg-black/40 px-0 backdrop-blur-sm md:justify-center md:px-4">
        <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-[0_-20px_40px_rgba(0,0,0,0.08)] md:max-h-[46.9rem] md:rounded-[1.5rem]">
          <div className="flex justify-center py-3 md:hidden">
            <div className="h-1.5 w-12 rounded-full bg-zinc-200" />
          </div>

          <header className="flex items-center justify-between px-6 pb-4 md:pt-6">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950">리뷰 작성</h1>
              <p className="mt-0.5 text-sm font-medium text-zinc-500">{restaurant.name}</p>
            </div>
            <Link
              href={`/restaurant/${restaurant.slug}`}
              className="flex size-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 active:scale-95"
            >
              <CloseIcon />
            </Link>
          </header>

          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-4 pb-10">
            <section className="space-y-4">
              <div className="flex flex-col items-center text-center">
                <span className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-zinc-400">별점</span>
                <div className="flex gap-2 text-[#FFB800]">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`transition active:scale-90 ${value === 5 ? "text-zinc-200" : ""}`}
                    >
                      <StarIcon filled={value < 5} className="size-12" />
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-lg font-semibold text-teal-900">맛있어요</p>
              </div>
            </section>

            <section className="space-y-2">
              <div className="mb-1 flex items-end justify-between">
                <label htmlFor="review-content" className="text-sm font-bold text-zinc-950">
                  방문 후기
                </label>
                <span className="text-[10px] font-medium text-zinc-400">0/500</span>
              </div>
              <textarea
                id="review-content"
                className="h-40 w-full resize-none rounded-2xl border-none bg-zinc-100 p-4 text-sm outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900/20"
                placeholder="이 노포의 분위기, 음식, 사장님에 대해 자유롭게 적어주세요"
              />
            </section>

            <section className="space-y-3">
              <label className="text-sm font-bold text-zinc-950">방문 날짜</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="flex items-center justify-between rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-medium transition hover:bg-zinc-200"
                >
                  <span>2023년</span>
                  <ChevronDownIcon />
                </button>
                <button
                  type="button"
                  className="flex items-center justify-between rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-medium transition hover:bg-zinc-200"
                >
                  <span>10월</span>
                  <ChevronDownIcon />
                </button>
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex size-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-zinc-200 text-zinc-400 transition hover:border-teal-900 hover:text-teal-900"
                >
                  <CameraIcon />
                  <span className="text-[10px] font-bold">0/5</span>
                </button>
                <div className="group relative size-20 overflow-hidden rounded-2xl">
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${restaurant.image})` }}
                  />
                  <button
                    type="button"
                    className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100"
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            </section>
          </div>

          <footer className="border-t border-zinc-100 bg-white p-6">
            <button
              type="button"
              className="w-full rounded-full bg-teal-900 py-4 font-bold text-white shadow-lg shadow-teal-900/10 transition hover:opacity-95 active:scale-[0.98]"
            >
              리뷰 등록하기
            </button>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-zinc-400">
              허위 리뷰 작성 시 서비스 이용이 제한될 수 있어요
            </p>
          </footer>
        </div>

        <div className="h-6 w-full bg-white md:hidden" />
      </div>
    </main>
  );
}
