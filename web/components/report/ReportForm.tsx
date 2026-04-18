import { CameraIcon, ChevronDownIcon, PinIcon } from "@/components/Icons";

export function ReportForm() {
  return (
    <form className="space-y-8">
      <div className="space-y-3">
        <label className="flex items-center gap-1 text-sm font-bold text-zinc-600">
          식당 이름 <span className="text-red-600">*</span>
        </label>
        <input
          type="text"
          required
          placeholder="상호명을 입력해주세요"
          className="w-full rounded-2xl border-none bg-white px-5 py-4 outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900"
        />
      </div>

      <div className="space-y-3">
        <label className="flex items-center gap-1 text-sm font-bold text-zinc-600">
          주소 <span className="text-red-600">*</span>
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            readOnly
            placeholder="도로명 또는 지번 주소"
            className="flex-1 cursor-default rounded-2xl border-none bg-white px-5 py-4 placeholder:text-zinc-400 focus:ring-0"
          />
          <button
            type="button"
            className="whitespace-nowrap rounded-2xl bg-teal-900 px-6 py-4 font-bold text-white transition active:scale-95"
          >
            주소 검색
          </button>
        </div>
        <div className="rounded-2xl bg-zinc-100 p-4 text-sm italic text-zinc-500">
          <span className="mr-1 inline-flex align-middle text-zinc-400">
            <PinIcon className="size-4" />
          </span>
          검색된 주소가 이곳에 표시됩니다.
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-zinc-600">전화번호 (선택)</label>
        <input
          type="tel"
          placeholder="02-123-4567"
          className="w-full rounded-2xl border-none bg-white px-5 py-4 outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900"
        />
      </div>

      <div className="space-y-3">
        <label className="flex items-center gap-1 text-sm font-bold text-zinc-600">
          카테고리 <span className="text-red-600">*</span>
        </label>
        <div className="relative">
          <select
            required
            defaultValue=""
            className="w-full appearance-none rounded-2xl border-none bg-white px-5 py-4 outline-none transition focus:ring-2 focus:ring-teal-900"
          >
            <option disabled value="">
              식당 종류를 선택해주세요
            </option>
            <option value="korean">한식</option>
            <option value="chinese">중식</option>
            <option value="japanese">일식</option>
            <option value="western">양식</option>
            <option value="snack">분식</option>
            <option value="bar">술집</option>
            <option value="others">기타</option>
          </select>
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-zinc-400">
            <ChevronDownIcon />
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <label className="flex items-center gap-1 text-sm font-bold text-zinc-600">
          예상 영업 연수 <span className="text-red-600">*</span>
        </label>
        <div className="px-2 py-6">
          <div className="mb-6 text-center">
            <span className="text-2xl font-extrabold text-[#004C48]">10년 이상</span>
          </div>
          <div className="relative mb-4 flex items-center">
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200">
              <div className="h-full w-1/3 bg-[#004C48]" />
            </div>
            <div className="absolute left-1/3 size-7 -translate-x-1/2 rounded-full border-2 border-zinc-200 bg-white shadow-md" />
          </div>
          <div className="flex justify-between px-1 text-xs font-bold text-zinc-400">
            <span>10년 미만</span>
            <span>30년 이상</span>
          </div>
        </div>
        <input
          type="text"
          placeholder="직접 입력 (예: 25년)"
          className="w-full rounded-2xl border-none bg-white px-5 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900"
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-zinc-600">제보 이유 (선택)</label>
        <div className="relative">
          <textarea
            maxLength={300}
            placeholder="이 식당이 노포라고 생각하는 이유를 적어주세요 (분위기, 대표 메뉴, 역사 등)"
            className="min-h-[8.75rem] w-full resize-none rounded-2xl border-none bg-white px-5 py-4 outline-none transition placeholder:text-zinc-400 focus:ring-2 focus:ring-teal-900"
          />
          <div className="absolute right-4 bottom-4 text-[10px] font-medium text-zinc-400">0 / 300</div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-zinc-600">사진 첨부 (선택)</label>
        <div className="group relative">
          <div className="flex h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-zinc-300/70 bg-white transition group-hover:bg-zinc-50">
            <span className="text-zinc-400">
              <CameraIcon className="size-8" />
            </span>
            <p className="text-xs font-medium text-zinc-500">식당 외관이나 메뉴판 사진을 첨부해주세요</p>
          </div>
          <input type="file" className="absolute inset-0 cursor-pointer opacity-0" />
        </div>
      </div>

      <div className="pt-6">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-teal-900 py-5 text-lg font-extrabold text-white shadow-[0_10px_30px_rgba(0,76,72,0.2)] transition active:scale-[0.98]"
        >
          제보 접수하기
        </button>
      </div>
    </form>
  );
}
