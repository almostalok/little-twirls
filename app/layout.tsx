import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/shrikhand/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "./style.css";
export const metadata = {
  title: "Little Twirls — Handmade bouquets",
  description:
    "A little bunch of love. Design a handmade bouquet of chenille and ribbon flowers.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
