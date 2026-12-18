import Image from "next/image";
import Link from "next/link";
import type { RunMeta } from "@/lib/runs";

export type MastheadProps = {
  meta: RunMeta;
};

export const Masthead = ({ meta }: MastheadProps) => {
  const range = `${meta.startDate}${meta.endDate ? ` – ${meta.endDate}` : " →"}`;

  return (
    <header className="w-full border-b border-gray-200 dark:border-gray-800">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-16 py-4">
        <Link href="/" className="flex items-center gap-3 text-gray-900 dark:text-gray-100">
          <Image
            src="https://cdn.7tv.app/emote/01KWAE1BDXHM5Y2ZMCF32GXVEF/4x.avif"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 object-contain"
          />
          <span className="font-mono text-sm font-semibold uppercase tracking-[0.15em]">
            farmer // zero to zero
          </span>
        </Link>

        <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500">
          <span className="hidden sm:inline">
            {meta.league} · {range}
          </span>
          <Link
            href="/history"
            className="text-gray-900 underline decoration-gray-300 underline-offset-4 dark:text-gray-100 dark:decoration-gray-700"
          >
            all runs
          </Link>
        </div>
      </div>
    </header>
  );
};
