"use client";

import { useMemo } from "react";

import { TriCheckbox } from "@/components/ui/checkbox";
import { useFilters } from "@/features/filters/filterStore";

/**
 * Every extension in the repo, commonest first. One checkbox each, checked
 * means shown.
 *
 * Shape, not view: unchecking a source extension drops those files before
 * Louvain runs, so the cluster count moves exactly the way a path exclusion
 * moves it. Unchecking any other (md, json, png) takes those files out of the
 * folder views and leaves the import graph as it was, since they were never
 * nodes in it. A file with no extension (LICENSE, Makefile) has no row here;
 * the path filter reaches it.
 */
function extensionOf(path: string): string {
  const leaf = path.split("/").pop() ?? path;
  const dot = leaf.lastIndexOf(".");
  return dot >= 0 ? leaf.slice(dot + 1).toLowerCase() : "";
}

export function ExtensionFilter({ paths }: { paths: readonly string[] }) {
  const excludedExtensions = useFilters((state) => state.excludedExtensions);
  const setExcludedExtension = useFilters((state) => state.setExcludedExtension);

  const counts = useMemo(() => {
    const found = new Map<string, number>();
    for (const path of paths) {
      const ext = extensionOf(path);
      if (ext) found.set(ext, (found.get(ext) ?? 0) + 1);
    }
    return [...found.entries()].sort(([a, left], [b, right]) => right - left || a.localeCompare(b));
  }, [paths]);

  return (
    <div className="grid shrink-0 grid-cols-2 gap-x-3 gap-y-1.5 px-3 pb-1">
      {counts.map(([ext, count]) => (
        <label
          key={ext}
          className="flex cursor-pointer items-center gap-2 text-[12px] text-fg/85"
        >
          <TriCheckbox
            state={excludedExtensions.has(ext) ? "off" : "on"}
            onChange={(checked) => setExcludedExtension(ext, !checked)}
            label={`Include .${ext} files`}
          />
          <span className="font-mono">.{ext}</span>
          <span className="ml-auto text-[10.5px] tabular-nums text-faint">
            {count.toLocaleString()}
          </span>
        </label>
      ))}
    </div>
  );
}
