import { Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "./context/AuthContext";
import { BackendProvider } from "./context/BackendContext";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "Budget Tracker: monthly budgets, expenses and bill reminders",
    template: "%s · Budget Tracker",
  },
  description:
    "Set a budget for each spending category, log expenses in seconds and never miss a bill. Free personal budget tracker.",
};

export const viewport = {
  themeColor: "#121314",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body className={`${poppins.variable} font-sans antialiased`}>
        <BackendProvider>
          <AuthProvider>{children}</AuthProvider>
        </BackendProvider>
        <Analytics />
      </body>
    </html>
  );
}
