import { buildNextProject, type ExportOptions } from "./nextProject";
import { createZip } from "./zip";
import type { Files } from "@/worlds";

/** Build the project zip for the learner's files. Pure and offline: nothing is fetched. */
export function exportNextZip(files: Files, options: ExportOptions): { fileName: string; bytes: Uint8Array } {
  return { fileName: `${options.name}.zip`, bytes: createZip(buildNextProject(files, options)) };
}

/** Save bytes as a file through a temporary link (a browser download). */
export function downloadBytes(fileName: string, bytes: Uint8Array): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/zip" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
