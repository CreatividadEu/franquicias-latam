import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendFormLeadNotification } from "@/lib/resend";
import {
  BEIKED_QUIZ_SOURCE,
  buildQuizMessage,
  parseAnswers,
  scoreAnswers,
} from "@/lib/beiked-quiz";

export const runtime = "nodejs";

const PHONE_RE = /^\+?\d{7,15}$/;

/**
 * Beiked quiz lead. Accepted only after the phone was verified through
 * /api/sms/verify (same stamp the home quiz relies on), so every lead in this
 * category has a confirmed mobile number.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 80) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const country = typeof body.country === "string" ? body.country.trim().slice(0, 4) : "";
    const consent = body.consent === true;
    const consentText = typeof body.consentText === "string" ? body.consentText.slice(0, 600) : "";
    const answers = parseAnswers(body.answers);

    if (name.length < 2 || !PHONE_RE.test(phone)) {
      return NextResponse.json({ error: "Nombre y celular son requeridos" }, { status: 400 });
    }
    if (!answers) {
      return NextResponse.json({ error: "Faltan respuestas del quiz" }, { status: 400 });
    }
    if (!consent) {
      return NextResponse.json({ error: "Debes aceptar los términos y el tratamiento de datos" }, { status: 400 });
    }

    const verified = await prisma.smsVerification.findFirst({
      where: { phone, verified: true, expiresAt: { gte: new Date() } },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    if (!verified) {
      return NextResponse.json({ error: "Primero verifica tu número con el código SMS" }, { status: 403 });
    }

    const message = buildQuizMessage(answers, consentText);
    const { tier } = scoreAnswers(answers);

    const lead = await prisma.formLead.create({
      data: {
        name,
        email: "",
        phone,
        investmentRange: answers.capital,
        city: answers.city,
        cityInterest: answers.city,
        experience: answers.role,
        country: country || null,
        franchiseSlug: "beiked",
        listingSlug: "beiked",
        sourceType: BEIKED_QUIZ_SOURCE,
        landingSource: "beiked-quiz",
        type: "quiz",
        message,
      },
      select: { id: true },
    });

    console.log("[leads/beiked-quiz] created", { id: lead.id, tier });

    sendFormLeadNotification({
      name,
      email: "—",
      phone,
      sourceType: `${BEIKED_QUIZ_SOURCE} · perfil ${tier}`,
      franchiseSlug: "beiked",
      investmentRange: answers.capital,
      city: answers.city,
      country: country || null,
      message,
    }).catch(console.error);

    return NextResponse.json({ id: lead.id }, { status: 201 });
  } catch (error) {
    console.error("[leads/beiked-quiz] error:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
