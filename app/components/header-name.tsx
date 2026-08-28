"use client";

import { useIsJapanese } from "./use-is-japanese";

export default function HeaderName({
  jaName,
  enName,
}: {
  jaName: string;
  enName: string;
}) {
  const isJapanese = useIsJapanese();
  const name = isJapanese ? jaName : (enName || jaName);

  if (!name) return null;
  return (
    <span className="font-mono text-[9px] tracking-[0.3em] text-zinc-500 dark:text-zinc-500">
      {name}
    </span>
  );
}
