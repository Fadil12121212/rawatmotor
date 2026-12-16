import { notFound } from "next/navigation";
import { DevSharePreviewClient } from "./DevSharePreviewClient";

export default function DevSharePreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <DevSharePreviewClient />;
}
