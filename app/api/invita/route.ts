import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { emailDestinatario, nomeLega, linkInvito, mittente } = await req.json();

    if (!emailDestinatario || !linkInvito) {
      return NextResponse.json(
        { sentViaServer: false, error: "Dati invito mancanti." },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { sentViaServer: false, error: "RESEND_API_KEY non configurata su Vercel." },
        { status: 500 }
      );
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Fantaricccio FantaAsta Pro <noreply@fantaricccio.it>",
        reply_to: "info@fantaricccio.it",
        subject: `Invito nella lega "${nomeLega || "Fantacalcio"}" - Fantaricccio FantaAsta Pro`,
        html: `
          <div style="font-family: Arial, sans-serif; background:#0f172a; color:#f8fafc; padding:24px; border-radius:12px;">
            <h2 style="color:#f59e0b; margin-top:0;">Sei stato invitato su FantaAsta Pro!</h2>
            <p><strong>${mittente || "Un Presidente"}</strong> ti ha invitato a partecipare alla lega <strong>${nomeLega || "Fantacalcio"}</strong>.</p>
            <p style="margin:24px 0;">
              <a href="${linkInvito}" style="background:#10b981; color:#052e16; font-weight:bold; text-decoration:none; padding:12px 24px; border-radius:8px; display:inline-block;">
                Entra nella Lega →
              </a>
            </p>
            <p style="font-size:12px; color:#94a3b8;">Oppure copia questo link nel browser:<br/>${linkInvito}</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      return NextResponse.json(
        { sentViaServer: false, error: errData?.message || "Errore Resend" },
        { status: 500 }
      );
    }

    return NextResponse.json({ sentViaServer: true });
  } catch (err: any) {
    return NextResponse.json(
      { sentViaServer: false, error: err?.message || "Errore interno server" },
      { status: 500 }
    );
  }
}