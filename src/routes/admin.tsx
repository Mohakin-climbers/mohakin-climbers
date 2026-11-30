import { createFileRoute } from "@tanstack/react-router";
import Admin from "@/pages/Admin.jsx";
import { meta } from "@/components/site";

export const Route = createFileRoute("/admin")({
  head: () => {
    const metadata = meta(
      "Website Management — Mohakin Climbers",
      "Secure content management for the Mohakin Climbers website.",
      "/admin",
    );
    return {
      ...metadata,
      meta: [...metadata.meta, { name: "robots", content: "noindex, nofollow" }],
    };
  },
  component: Admin,
});
