import Link from "next/link";
import Image from "next/image";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";

const socialLinks = [
  { label: "B站", href: "https://space.bilibili.com/3691000560093309?spm_id_from=333.1007.0.0" },
  { label: "小红书", href: "https://www.xiaohongshu.com/user/profile/67adf72c000000000d008dcf" },
  { label: "抖音", href: "https://www.douyin.com/user/MS4wLjABAAAAsfz1YjF8Ft3Vdj2KWe82WwY9WknteaJj2bxa3x86p9c" },
  { label: "YouTube", href: "https://www.youtube.com/@HalfAIcool/videos" }
];

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen text-black">
      <header className="app-shell sticky top-0 z-30 border-b border-neutral-200 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-3 text-sm font-semibold tracking-[-0.01em] text-black">
            <span className="grid size-8 place-items-center overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <Image src="/offerfit-logo-96.png" alt="OfferFit" width={28} height={28} className="object-contain" priority />
            </span>
            OfferFit
          </Link>
          <nav className="hidden items-center gap-1 text-sm text-neutral-500 md:flex">
            {socialLinks.map((item) => (
              <a
                key={item.label}
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 transition hover:bg-neutral-100 hover:text-black"
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                {item.label}
                <ExternalLink className="size-3" />
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("panel rounded-xl p-5", className)}>{children}</div>;
}

export function Button({ children, variant = "primary", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      className={clsx(
        "focus-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-black text-white hover:bg-neutral-800",
        variant === "secondary" && "border border-neutral-200 bg-white text-black hover:border-neutral-300 hover:bg-neutral-50",
        variant === "ghost" && "text-neutral-500 hover:bg-neutral-100 hover:text-black",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="mb-2 block text-xs font-medium text-neutral-500">{children}</label>;
}

export function TextArea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx("focus-ring min-h-44 w-full resize-y rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm leading-6 text-black outline-none placeholder:text-neutral-400", className)}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx("focus-ring w-full rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-black outline-none placeholder:text-neutral-400", className)}
      {...props}
    />
  );
}

export function StatusPill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warn" }) {
  return (
    <span className={clsx(
      "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
      tone === "neutral" && "border-neutral-200 bg-white text-neutral-600",
      tone === "success" && "border-neutral-200 bg-white text-black",
      tone === "warn" && "border-amber-200 bg-amber-50 text-amber-700"
    )}>
      {children}
    </span>
  );
}
