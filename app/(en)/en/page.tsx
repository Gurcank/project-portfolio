import { HomePage } from "@/components/home/HomePage";

// v5b: regenerate at most once a week, so the GitHub grid and repositories stay current without a deploy.
// A literal: Next reads route segment config statically (lib/github.ts GITHUB_REVALIDATE is the same week)
export const revalidate = 604800;

export default function EnglishHomePage() {
  return <HomePage locale="en" />;
}
