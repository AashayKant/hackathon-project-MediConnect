import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: 'MediConnect AI - Digital Healthcare Hub',
  description: 'An AI-powered central healthcare platform connecting Patients, Doctors, and Hospital Admins.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
