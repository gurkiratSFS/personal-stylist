"use client";

import { useEffect } from "react";

const SCRIPT_ID = "dailoom-public-chat-widget";
const SCRIPT_SRC = "https://ai-chat-widget-api-dpok.onrender.com/widget.js";
const SITE_ID = "pR-6F2Z5OvMvoms8";

function teardownPublicChatWidget() {
  document.getElementById(SCRIPT_ID)?.remove();
  document
    .querySelectorAll(`script[src="${SCRIPT_SRC}"]`)
    .forEach((node) => node.remove());

  document
    .querySelectorAll(
      `iframe[src*="ai-chat-widget-api-dpok.onrender.com"]`,
    )
    .forEach((node) => node.remove());

  // Common launcher/root nodes some builds attach with the site id.
  document
    .querySelectorAll(`[data-site-id="${SITE_ID}"]`)
    .forEach((node) => {
      // Don't remove React layout roots that happen to carry data attributes.
      if (node.closest("[data-dailoom-app-root]")) return;
      if (node.tagName === "SCRIPT") {
        node.remove();
        return;
      }
      // Floating widget chrome is usually fixed/absolute outside the app tree.
      const style = window.getComputedStyle(node);
      if (
        style.position === "fixed" ||
        style.position === "absolute" ||
        node.tagName === "IFRAME"
      ) {
        node.remove();
      }
    });
}

/**
 * Marketing-only chat widget. Loads on mount; tears down on unmount so soft
 * navigations into the app do not keep the public widget alive.
 *
 * Intentionally does not observe or rewrite arbitrary body children — that
 * races React reconciliation (insertBefore NotFoundError).
 */
export function PublicChatWidget() {
  useEffect(() => {
    teardownPublicChatWidget();

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.dataset.siteId = SITE_ID;
    document.body.appendChild(script);

    return () => {
      teardownPublicChatWidget();
    };
  }, []);

  return null;
}
