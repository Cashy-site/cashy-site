import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/coming-soon";
import nav from "@/content/nav.json";
import pages from "@/content/pages.json";
import { asset } from "@/lib/utils";

const { title, description, heading, line, read, mascot, baseCity, roadmap } = pages.whitepaper;
// the one place the whitepaper URL lives is the nav
const whitepaperUrl = nav.find((item) => item.label === "Whitepaper")!.href;

export const metadata: Metadata = { title, description };

const pill = "btn-outline h-12 px-6 text-lg";

export default function WhitepaperPage() {
  return (
    <ComingSoon
      title={title}
      heading={heading}
      line={line}
      mascot={mascot}
      actions={
        <>
          <a href={whitepaperUrl} target="_blank" rel="noopener noreferrer" className="btn-primary h-12 px-6 text-lg">
            {read}
          </a>
          {/* Based City is its own full-screen page, so a plain link rather than the in-app router. */}
          <a href={asset(baseCity.href)} className={pill}>
            {baseCity.label}
          </a>
          <Link href={roadmap.href} className={pill}>
            {roadmap.label}
          </Link>
        </>
      }
    />
  );
}
