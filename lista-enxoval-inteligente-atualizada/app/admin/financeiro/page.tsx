import type { Metadata } from "next";
import FinanceExperience from "@/components/admin/FinanceExperience";

export const metadata: Metadata = {
  title: "Financeiro | Leonardo & Jennifer",
  robots: { index: false, follow: false },
};

export default function AdminFinancePage() {
  return <FinanceExperience />;
}
