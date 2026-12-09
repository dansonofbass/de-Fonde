export const metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
