import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
})

export async function sendOTPEmail(email: string, otp: string){
    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: "CAMA - Code de vérification",
        html: `
            <div style="font-family:sans-serif;max-width:480px;margin:auto;background:#00171f;padding:32px;border-radius:12px;border:1px solid #007ea7;">
                <div style="text-align:center;margin-bottom:24px;">
                    <h1 style="color:#00a8e8;font-size:28px;margin:0;">CAMA</h1>
                    <p style="color:#a0b4bf;font-size:14px;">Plateforme Académique JFN HUI</p>
                </div>
                <div style="background:#003459;border-radius:8px;padding:24px;text-align:center;">
                    <p style="color:#ffffff;font-size:14px;margin-bottom:16px;">Votre code de vérification 2FA</p>
                    <div style="font-size:36px;font-weight:bold;letter-spacing:12px;color:#00a8e8;">
                        ${otp}
                    </div>
                    <p style="color:#a0b4bf;font-size:12px;margin-top:16px;">
                        Ce code expire dans <strong style="color:#f59e0b;">2 minutes</strong>
                    </p>
                </div>
                <p style="color:#a0b4bf;font-size:12px;text-align:center;margin-top:16px;">
                    Si vous n'avez pas demandé ce code, ignorez cet email.
                </p>
            </div>
        `,
    })
}