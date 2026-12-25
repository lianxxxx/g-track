"use client";

import { useEffect } from "react";

/** Scrolls to the section named in the URL once it's on the page. The board streams in after the
 *  browser and the router have already looked for `#section`, so neither finds it on its own. */
export function ScrollToHash() {
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
  return null;
}
