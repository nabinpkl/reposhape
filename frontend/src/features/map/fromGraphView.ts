import type { FolderData } from "reposhape-viewer";

import type { GraphView } from "@/generated/contracts";

/**
 * A repo's view as the viewer's data: its files, line counts, import clusters
 * and imports.
 *
 * A file with no imports either way is the backend's trailing "(no imports)"
 * bucket, which is an absence of community rather than a community, so it
 * gets no group. The size floor is seventy lines: below that a short module
 * is a speck beside a three-thousand-line one.
 *
 * `everyFile` adds the files that are not source (docs, configs, assets),
 * for the views that picture what a folder holds rather than what imports
 * what. They are in no cluster, so drawn neutral; a binary has no line count
 * and is drawn at the floor.
 */
export function fromGraphView(view: GraphView, { everyFile }: { everyFile: boolean }): FolderData {
  const source = view.nodes.map((node) => ({
    path: node.path,
    size: node.lines,
    group: node.in_degree + node.out_degree === 0 ? null : String(node.cluster),
  }));
  const others = everyFile
    ? view.other_files.map((other) => ({
        path: other.path,
        size: other.lines ?? undefined,
        group: null,
      }))
    : [];
  return {
    files: [...source, ...others],
    groups: view.clusters.map((cluster) => ({
      id: String(cluster.id),
      label: cluster.label,
      color: cluster.color,
    })),
    links: view.edges,
    sizeLabel: "lines",
    sizeFloor: 70,
  };
}
