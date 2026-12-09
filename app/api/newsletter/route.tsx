import { NextResponse } from "next/server"; 

export async function POST(req: Request) {
  try {
    const { email, consent, consentDate } = await req.json();
    if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });
    if (!consent) return NextResponse.json({ error: "GDPR consent is required" }, { status: 400 });

    const 【entity-MAILCHIMP_API_KEY¦canonical_name=Mailchimp】 = process.env.【entity-MAILCHIMP_API_KEY¦canonical_name=Mailchimp】;
    const MAILCHIMP_AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID;
    const MAILCHIMP_SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX;

    const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const url = `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_AUDIENCE_ID}/members`;

    const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `apikey ${MAILCHIMP_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
        email_address: email,
        status: "subscribed",
        ip_signup: ip,
        timestamp_signup: consentDate || new Date().toISOString(),
        tags: ["gdpr-consent", "customizablethemes"], 
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      if (data.title === "Member Exists") return NextResponse.json({ message: "Already subscribed" });
      return NextResponse.json({ error: data.detail || "Subscription failed" }, { status: 400 });
    }
    return NextResponse.json({ message: "Subscribed successfully" });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
