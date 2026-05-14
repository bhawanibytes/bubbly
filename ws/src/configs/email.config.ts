import { env } from "./env.config"

interface Email {
    to: string
    subject: string
    lines: string[]
    link?: { label: string; url: string }
}

const BUTTON =
    "display:inline-block;padding:12px 20px;border-radius:12px;background:#1c1c1e;color:#ffffff;text-decoration:none;font-weight:600"

/** The lines and the link must not contain anything a user typed. */
function toHtml({ lines, link }: Email) {
    const paragraphs = lines.map((line) => `<p>${line}</p>`).join("")
    const button = link
        ? `<p><a href="${link.url}" style="${BUTTON}">${link.label}</a></p>`
        : ""
    return `<div style="font:16px/1.5 system-ui,sans-serif;color:#1c1c1e;max-width:480px">${paragraphs}${button}</div>`
}

// Emails are only sent in production.
// In development the text is printed in the terminal instead.
async function sendEmail(email: Email) {
    const { to, subject, lines, link } = email
    const text = [...lines, ...(link ? [link.url] : [])].join("\n\n")
    if (env.NODE_ENV !== "production") {
        console.log(`[dev] Email to ${to}: ${text.replace(/\s+/g, " ")}`)
        return
    }
    const answer = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: env.EMAIL_FROM,
            to,
            subject,
            text,
            html: toHtml(email),
        }),
        signal: AbortSignal.timeout(10_000),
    })
    if (!answer.ok) {
        const { name } = await answer.json().catch(() => ({ name: "unknown" }))
        throw new Error(`Resend answered ${answer.status} (${name})`)
    }
}

const IGNORE = "If you didn’t ask for this, you can ignore this email."

export const sendCode = (to: string, code: string) =>
    sendEmail({
        to,
        subject: `${code} is your Bubbly code`,
        lines: [`Your code is ${code}. It works for 10 minutes.`, IGNORE],
    })

export const sendLoginLink = (to: string, url: string) =>
    sendEmail({
        to,
        subject: "Your link to log in to Bubbly",
        lines: [
            `Use this link to log in. It works once, for 10 minutes. ${IGNORE}`,
        ],
        link: { label: "Log in to Bubbly", url },
    })
