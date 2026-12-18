import { permanentRedirect } from "next/navigation";

// The app has a single practice mode; send the root URL straight to it. A
// permanent (308) redirect tells search engines /speaking is the real page.
export default function Home() {
  permanentRedirect("/speaking");
}
