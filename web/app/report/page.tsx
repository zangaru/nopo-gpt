import Link from "next/link";

import { ArrowLeftIcon, CheckCircleIcon } from "@/components/Icons";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TopNav } from "@/components/layout/TopNav";
import { ReportForm } from "@/components/report/ReportForm";

export default function ReportPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] pb-32 text-zinc-950">
      <div className="md:hidden">
        <header className="fixed top-0 inset-x-0 z-50 bg-white/80 shadow-[0_20px_40px_rgba(0,0,0,0.04)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-none items-center px-6 py-4">
            <Link
              href="/"
              className="mr-4 rounded-full p-2 text-zinc-900 transition hover:bg-zinc-100 active:scale-95"
            >
              <ArrowLeftIcon />
            </Link>
            <h1 className="text-lg font-bold tracking-tight text-zinc-900">노포 제보하기</h1>
          </div>
          <div className="h-px bg-zinc-100" />
        </header>
      </div>
      <div className="hidden md:block">
        <TopNav active="report" />
      </div>

      <div className="mx-auto w-full max-w-2xl px-6 pt-24">
        <section className="relative mb-10 overflow-hidden rounded-[2rem] border border-amber-100/50 bg-amber-50 p-8">
          <div className="relative z-10">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">🏮</span>
              <h2 className="text-lg font-bold tracking-tight text-amber-900">
                아직 등록되지 않은 노포를 알고 계신가요?
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-amber-800/80">
              제보해주시면 검토 후 서비스에 반영할게요. 소중한 당신만의 단골집을 NoPo-GPT와 나누어보세요.
            </p>
          </div>
          <div className="absolute -right-4 -bottom-4 size-24 rounded-full bg-amber-200/20 blur-2xl" />
        </section>

        <ReportForm />
      </div>

      <div className="fixed inset-0 z-[100] hidden flex-col items-center justify-center bg-white p-10 text-center">
        <div className="mb-8 flex size-24 items-center justify-center rounded-full bg-teal-900/10 text-teal-900">
          <CheckCircleIcon />
        </div>
        <h2 className="mb-3 text-2xl font-black text-zinc-950">제보가 접수되었어요!</h2>
        <p className="mb-12 leading-relaxed text-zinc-500">
          검토 후 7일 이내에 반영 여부를 알려드릴게요.
          <br />
          당신의 소중한 정보에 감사드립니다.
        </p>
        <Link
          href="/"
          className="w-full max-w-xs rounded-full bg-zinc-950 py-5 font-bold text-white transition active:scale-95"
        >
          홈으로 돌아가기
        </Link>
      </div>

      <MobileBottomNav active="report" className="pb-6" />
    </main>
  );
}
