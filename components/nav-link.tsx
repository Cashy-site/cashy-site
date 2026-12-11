import Link from "next/link";
import { asset } from "@/lib/utils";

export type NavItem = { label: string; href: string; standalone?: boolean };

export function isActive(item: NavItem, pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  return path === item.href.replace(/\/$/, "");
}

type NavLinkProps = React.ComponentProps<"a"> & { href: string; standalone?: boolean };

/** Based City is its own full-screen page outside the app, so it needs a plain link and a full page load. Full URLs (the whitepaper) open in a new tab. */
export function NavLink({ href, standalone, ...rest }: NavLinkProps) {
  if (/^https?:\/\//.test(href)) return <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />;
  return standalone ? <a href={asset(href)} {...rest} /> : <Link href={href} {...rest} />;
}
