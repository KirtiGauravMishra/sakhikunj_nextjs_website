import { notFound } from "next/navigation";
import { RenderStill } from "./still";
/** Development only: shows the walk through the kunjs stopped at one moment, such as /render/kunj-0.5. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  return <RenderStill at={Number((await params).id.replace("kunj-", "")) || 0} />;
}
