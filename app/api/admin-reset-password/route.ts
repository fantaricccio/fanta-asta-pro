import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { emailUtente, nomeLega } = await req.json();

    if (!emailUtente) {
      return NextResponse.json({ ok: false, error: "Email mancante" }, { status: 400 });
    }

    // Genera password temporanea sicura (es. Fanta2026!842)
    const numCasuale = Math.floor(100 + Math.random() * 900);
    const tempPassword = `Fanta${new Date().getFullYear()}!${numCasuale}`;

    const resendKey = process.env.RESEND_API_KEY;
    let emailInviata = false;

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Fantaricccio FantaAsta Pro <noreply@fantaricccio.it>",
          reply_to: "info@fantaricccio.it",
          to: [emailUtente],
          subject: "🔐 Password Temporanea - Fantaricccio FantaAsta Pro",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 12px;">
              <h2 style="color: #fbbf24; margin-top: 0;">🔐 Reset Password Fantaricccio FantaAsta Pro</h2>
              <p style="color: #e2e8f0;">Ciao,</p>
              <p style="color: #e2e8f0;">L'amministratore ha reimpostato le tue credenziali di accesso${nomeLega ? ` per la lega <strong>${nomeLega}</strong>` : ""}.</p>
              <div style="background: #020617; border: 1px solid #f59e0b; padding: 14px; border-radius: 8px; margin: 16px 0; font-family: monospace; font-size: 16px; color: #fbbf24;">
                <strong>Password temporanea:</strong> ${tempPassword}
              </div>
              <p style="font-size: 13px; color: #cbd5e1;">Accedi su <a href="https://asta.fantaricccio.it" style="color: #fbbf24; font-weight: bold;">asta.fantaricccio.it</a>. Al primo accesso ti verrà chiesto obbligatoriamente di scegliere una nuova password personale.</p>
            </div>
          `,
        }),
      });
      if (res.ok) emailInviata = true;
    }

    return NextResponse.json({
      ok: true,
      tempPassword,
      emailInviata,
    });
  } catch (error) {
    console.error("Errore API reset password:", error);
    return NextResponse.json({ ok: false, error: "Errore interno" }, { status: 500 });
  }
}