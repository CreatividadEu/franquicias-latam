import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  BEIKED_QUIZ_SOURCE,
  QUIZ_LINE_KEYS,
  labelFor,
  parseQuizMessage,
} from "@/lib/beiked-quiz";

export const dynamic = "force-dynamic";

// ── Quiz Beiked — candidatos que pasaron el quiz y verificaron su celular ────
// Cada lead guarda el resumen en `message` ("Clave: valor"); aquí se vuelve a
// abrir en columnas. El perfil A/B/C es solo interno (capital + plazo + rol).

const TIER_STYLES: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  B: "bg-amber-100 text-amber-800 ring-amber-200",
  C: "bg-slate-100 text-slate-700 ring-slate-200",
};

export default async function QuizBeikedPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");

  const { tier: tierFilter } = await searchParams;

  const leads = await prisma.formLead.findMany({
    where: { sourceType: BEIKED_QUIZ_SOURCE },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const rows = leads.map((lead) => {
    const m = parseQuizMessage(lead.message);
    const tierRaw = m[QUIZ_LINE_KEYS.tier] ?? "";
    const tier = tierRaw.charAt(0) || "—";
    return {
      lead,
      tier,
      tierRaw,
      city: m[QUIZ_LINE_KEYS.city] ?? lead.cityInterest ?? lead.city ?? "—",
      age: m[QUIZ_LINE_KEYS.age] ?? "—",
      capital: labelFor("capital", lead.investmentRange),
      timeline: m[QUIZ_LINE_KEYS.timeline] ?? "—",
      role: lead.experience ? labelFor("role", lead.experience) : (m[QUIZ_LINE_KEYS.role] ?? "—"),
      verified: (m[QUIZ_LINE_KEYS.verified] ?? "") === "sí",
    };
  });

  const counts = { A: 0, B: 0, C: 0 } as Record<string, number>;
  for (const r of rows) if (r.tier in counts) counts[r.tier] += 1;
  const shown = tierFilter ? rows.filter((r) => r.tier === tierFilter) : rows;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Quiz Beiked 🍪</h1>
        <p className="mt-1 text-sm text-gray-500">
          Candidatos que respondieron el quiz de la landing de Beiked y verificaron su celular por SMS.{" "}
          <span className="font-medium text-gray-700">{rows.length} registros</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href="/admin/quiz-beiked"
          className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${!tierFilter ? "bg-gray-900 text-white ring-gray-900" : "bg-white text-gray-700 ring-gray-200"}`}
        >
          Todos · {rows.length}
        </a>
        {(["A", "B", "C"] as const).map((t) => (
          <a
            key={t}
            href={`/admin/quiz-beiked?tier=${t}`}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${tierFilter === t ? "bg-gray-900 text-white ring-gray-900" : `${TIER_STYLES[t]}`}`}
          >
            Perfil {t} · {counts[t]}
          </a>
        ))}
        <span className="self-center text-xs text-gray-400">
          Perfil = capital + plazo de apertura + rol (A ≥ 8 de 9, B 6–7, C ≤ 5)
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="text-sm text-gray-500">Todavía no hay candidatos en esta vista.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Celular</th>
                  <th className="px-4 py-3">Ciudad</th>
                  <th className="px-4 py-3">Edad</th>
                  <th className="px-4 py-3">Capital líquido</th>
                  <th className="px-4 py-3">Apertura</th>
                  <th className="px-4 py-3">Rol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {shown.map((r) => (
                  <tr key={r.lead.id} className="transition hover:bg-gray-50/60">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                      {r.lead.createdAt.toLocaleString("es-CO", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "America/Bogota",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        title={r.tierRaw}
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${TIER_STYLES[r.tier] ?? TIER_STYLES.C}`}
                      >
                        {r.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{r.lead.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      <a
                        href={`https://wa.me/${r.lead.phone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {r.lead.phone}
                      </a>
                      {r.verified && (
                        <span className="ml-1.5 inline-flex rounded-full bg-emerald-50 px-1.5 text-[10px] font-semibold text-emerald-700">
                          ✓ SMS
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.city}</td>
                    <td className="px-4 py-3 text-gray-700">{r.age}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        {r.capital}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.timeline}</td>
                    <td className="px-4 py-3 text-gray-700">{r.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
