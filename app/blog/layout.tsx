import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Reinhardt Lagat",
  description:
    "Practical writing on frontend, backend, databases, and building software that holds up in production.",
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
