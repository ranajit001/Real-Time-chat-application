// Sends one email through Brevo's web API.
// Render's free plan blocks the normal email (SMTP) ports, but it allows web requests like this one.
async function sendEmail(to, subject, html) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": process.env.BREVO_API_KEY,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            sender: { name: "ChitChat", email: process.env.BREVO_SENDER_EMAIL },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
        signal: AbortSignal.timeout(15000), // give up after 15 seconds
    });

    if (!response.ok) {
        throw new Error(`Brevo could not send the email: ${await response.text()}`);
    }
}

export default sendEmail;
