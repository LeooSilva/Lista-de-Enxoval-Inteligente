import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/server-auth";
import { getFinanceSnapshot } from "@/lib/finance/snapshot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isFinanceDashboardEnabled(): boolean {
  // Só desativa se explicitamente "false" — ausente ou qualquer outro valor
  // mantém a feature ligada. Serve como interruptor de emergência (ver
  // docs/GUIA-TECNICO.md, seção Rollback), não como opt-in.
  return process.env.FINANCE_DASHBOARD_ENABLED !== "false";
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  if (!isFinanceDashboardEnabled()) {
    return NextResponse.json(
      { message: "O painel Financeiro está temporariamente desativado." },
      { status: 403 },
    );
  }

  const forceRefresh = request.nextUrl.searchParams.get("refresh") === "true";

  try {
    const snapshot = await getFinanceSnapshot({ forceRefresh });
    return NextResponse.json(snapshot);
  } catch (err) {
    console.error("[api/admin/finance] falha inesperada:", err);
    return NextResponse.json(
      { message: "Não foi possível carregar os dados financeiros agora." },
      { status: 500 },
    );
  }
}
