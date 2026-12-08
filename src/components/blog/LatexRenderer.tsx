"use client";

import renderMathInElement, {
  type RenderMathInElementOptions,
} from "katex/contrib/auto-render";
import { useEffect, useMemo, useRef } from "react";
import "katex/dist/katex.min.css";

const SENTINEL_SCRIPT =
  '<span data-script-sentinel hidden></span><script data-script-sentinel>if(document.currentScript&&document.currentScript.previousElementSibling)document.currentScript.previousElementSibling.setAttribute("data-ran","1");</script>';

const EXECUTABLE_SCRIPT_TYPES = new Set([
  "",
  "text/javascript",
  "application/javascript",
  "module",
]);

const KATEX_OPTIONS: RenderMathInElementOptions = {
  delimiters: [
    { left: "$$", right: "$$", display: true },
    { left: "\\[", right: "\\]", display: true },
    { left: "$", right: "$", display: false },
    { left: "\\(", right: "\\)", display: false },
  ],
  throwOnError: false,
  errorColor: "#cc0000",
  ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
  strict: "warn",
  macros: { "\\E": "\\mathbb{E}" },
};

function runPendingScripts(container: HTMLElement) {
  const sentinel = container.querySelector<HTMLElement>(
    "span[data-script-sentinel]",
  );
  if (!sentinel || sentinel.getAttribute("data-ran") === "1") return;

  sentinel.setAttribute("data-ran", "1");

  const scripts = container.querySelectorAll("script");
  for (const oldScript of scripts) {
    if (oldScript.hasAttribute("data-script-sentinel")) continue;
    const type = (oldScript.getAttribute("type") || "").trim().toLowerCase();
    if (!EXECUTABLE_SCRIPT_TYPES.has(type)) continue;

    const newScript = document.createElement("script");
    for (const attr of oldScript.attributes) {
      newScript.setAttribute(attr.name, attr.value);
    }
    if (oldScript.src) {
      newScript.async = false;
    } else {
      newScript.textContent = oldScript.textContent;
    }
    oldScript.replaceWith(newScript);
  }
}

export default function LatexRenderer({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const hasScripts = /<script[\s>]/i.test(html);
  const renderedHtml = useMemo(
    () => (hasScripts ? `${html}${SENTINEL_SCRIPT}` : html),
    [hasScripts, html],
  );

  useEffect(() => {
    const container = ref.current;
    if (!container || !renderedHtml) return;

    if (hasScripts) {
      runPendingScripts(container);
    }
    renderMathInElement(container, KATEX_OPTIONS);
  }, [hasScripts, renderedHtml]);

  // biome-ignore lint/security/noDangerouslySetInnerHtml: Ghost CMS article HTML rendered intentionally
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: renderedHtml }} />;
}
