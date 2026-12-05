import { BellIcon, DashboardIcon, ReceiptIcon, SettingsIcon, WalletIcon } from "./ui/Icons";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/dashboard/categories", label: "Categories", Icon: WalletIcon },
  { href: "/dashboard/expenses", label: "Expenses", Icon: ReceiptIcon },
  { href: "/dashboard/reminders", label: "Reminders", Icon: BellIcon },
  { href: "/dashboard/settings", label: "Settings", Icon: SettingsIcon },
];
