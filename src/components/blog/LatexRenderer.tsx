"use client";

import renderMathInElement, {
  type RenderMathInElementOptions,
} from "katex/contrib/auto-render";
import { useEffect, useMemo, useRef } from "react";
import "katex/dist/katex.min.css";

const SENTINEL_SCRIPT =
  '<span data-script-sentinel hidden></span><script data-script-sentinel>if(document.currentScript&&document.currentScript.previousElementSibling)document.currentScript.previousElementSibling.setAttribute("data-ran","1");</script>';

const EXECUTABLE_SCRIPT_TYPES = new Set([
  "application/ecmascript",
  "text/javascript",
  "application/javascript",
  "application/x-ecmascript",
  "application/x-javascript",
  "text/ecmascript",
  "text/javascript1.0",
  "text/javascript1.1",
  "text/javascript1.2",
  "text/javascript1.3",
  "text/javascript1.4",
  "text/javascript1.5",
  "text/jscript",
  "text/livescript",
  "text/x-ecmascript",
  "text/x-javascript",
  "",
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

async function runPendingScripts(container: HTMLElement) {
  const sentinel = container.querySelector<HTMLElement>(
    "span[data-script-sentinel]",
  );
  if (!sentinel || sentinel.getAttribute("data-ran") === "1") return;

  sentinel.setAttribute("data-ran", "1");

  const scripts = container.querySelectorAll("script");
  for (const oldScript of scripts) {
    if (oldScript.hasAttribute("data-script-sentinel")) continue;
    const type = (oldScript.getAttribute("type") || "")
      .split(";", 1)[0]
      .trim()
      .toLowerCase();
    if (!EXECUTABLE_SCRIPT_TYPES.has(type)) continue;

    const newScript = document.createElement("script");
    for (const attr of oldScript.attributes) {
      newScript.setAttribute(attr.name, attr.value);
    }
    if (oldScript.src) {
      newScript.async = false;
      const scriptLoaded = new Promise<void>((resolve) => {
        newScript.addEventListener("load", () => resolve(), { once: true });
        newScript.addEventListener("error", () => resolve(), { once: true });
      });
      oldScript.replaceWith(newScript);
      await scriptLoaded;
    } else {
      newScript.textContent = oldScript.textContent;
      oldScript.replaceWith(newScript);
    }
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
