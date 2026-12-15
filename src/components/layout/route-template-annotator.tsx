"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function templateFor(pathname: string): `T${1 | 2 | 3 | 4 | 5 | 6 | 7}` {
  const path = pathname.split("?")[0] ?? pathname;
  if (path === "/biz/new") return "T7";
  if (path === "/home" || path === "/dev/home-directions" || path === "/dev/home-preview" || /^\/biz\/[^/]+$/.test(path)) return "T1";
  if (path === "/dev/transactions-preview" || path === "/transactions-preview") return "T2";
  if (path === "/dev/expenses-preview") return "T3";
  if (path === "/assistant" || /^\/biz\/[^/]+\/ai(?:\/|$)/.test(path)) return "T5";
  if (/^\/(add|accounts\/new)$/.test(path) || /^\/biz\/[^/]+\/(sales\/(new|quick)|purchases\/new|expenses\/new|owner-flow|move|accounting\/journal\/new)$/.test(path)) return "T4";
  if (/^\/(budget|reports|bills|targets)(\/|$)/.test(path) || /^\/(transactions|accounts)\/[^/]+$/.test(path) || /^\/biz\/[^/]+\/(reports(?:\/.*)?|sales\/[^/]+|purchases\/[^/]+|contacts\/[^/]+|tax)$/.test(path)) return "T3";
  if (/^\/(transactions|accounts|expenses)$/.test(path) || /^\/biz\/[^/]+\/(sales|purchases|contacts|items|cash|accounting\/journal|accounting\/coa|accounting\/periods)$/.test(path)) return "T2";
  if (/^\/(settings|premium|help|recap|shared)(\/|$)/.test(path) || /^\/biz\/[^/]+\/(settings|team|more)$/.test(path)) return "T6";
  return "T7";
}

export function RouteTemplateAnnotator() {
  const pathname = usePathname();
  useEffect(() => {
    const template = templateFor(pathname);
    const apply = () => document.querySelectorAll<HTMLElement>("main, #biz-main").forEach((element) => { element.dataset.template = template; });
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
