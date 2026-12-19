import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Jitendra Barik — Student Developer",
  description: "Jitendra Barik is a Computer Science and Engineering student at Trident Academy of Technology, building thoughtful web experiences.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
