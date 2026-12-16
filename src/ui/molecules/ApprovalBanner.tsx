import Link from "next/link";
import type { ReactNode } from "react";
import { IconChevronRight } from "@/ui/atoms/icons";
import { Text } from "@/ui/atoms/Text";

/** ApprovalBanner — "Atlas needs your approval" at the top of a list: the avatar with a red dot, what it wants, and the way to it. */
export function ApprovalBanner({ href, avatar, title, sub }: { href: string; avatar: ReactNode; title: ReactNode; sub: ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-card bg-primary-tint px-4 py-3 active:opacity-80">
      <span className="relative">
        {avatar}
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-primary ring-2 ring-white" />
      </span>
      <span className="flex-1">
        <Text as="span" variant="body" tone="strong" className="block">{title}</Text>
        <Text as="span" variant="caption" tone="default" className="block">{sub}</Text>
      </span>
      <IconChevronRight size={18} className="text-primary" />
    </Link>
  );
}
