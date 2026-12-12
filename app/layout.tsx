import "./style.css";
export const metadata = {
  title: "Folio · Local learning studio",
  description: "Your personal, local AI tutor",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
