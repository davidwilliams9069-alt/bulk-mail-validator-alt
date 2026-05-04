import dns from "dns/promises";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const mxCache = new Map();

function validateSyntax(email) {
  if (!email || email.length === 0) return { valid: false, reason: "Empty email" };
  if (email.length > 254) return { valid: false, reason: "Email too long" };
  if (!EMAIL_REGEX.test(email)) return { valid: false, reason: "Invalid syntax" };
  const parts = email.split("@");
  if (parts.length !== 2) return { valid: false, reason: "Invalid format" };
  const [local, domain] = parts;
  if (local.length > 64) return { valid: false, reason: "Local part too long" };
  if (domain.includes("..")) return { valid: false, reason: "Invalid domain" };
  return { valid: true };
}

async function checkMx(domain) {
  if (mxCache.has(domain)) return mxCache.get(domain);
  try {
    const records = await dns.resolveMx(domain);
    const valid = records.length > 0;
    mxCache.set(domain, valid);
    return valid;
  } catch {
    mxCache.set(domain, false);
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { emails } = req.body || {};
  if (!emails || typeof emails !== "string") {
    return res.status(400).json({ error: "Missing emails field" });
  }

  const allEmails = emails
    .split(/[\n,]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0);

  const uniqueEmails = [...new Set(allEmails)];
  const duplicatesRemoved = allEmails.length - uniqueEmails.length;

  const BATCH = 20;
  const validEmails = [];
  const invalidEmails = [];

  for (let i = 0; i < uniqueEmails.length; i += BATCH) {
    const batch = uniqueEmails.slice(i, i + BATCH);
    const results = await Promise.all(
      batch.map(async (email) => {
        const domain = email.includes("@") ? email.split("@")[1] : "";
        const syntaxCheck = validateSyntax(email);
        if (!syntaxCheck.valid) {
          return { email, valid: false, reason: syntaxCheck.reason, mxChecked: false, domain };
        }
        const mxValid = await checkMx(domain);
        return {
          email,
          valid: mxValid,
          reason: mxValid ? undefined : "No MX record found",
          mxChecked: true,
          domain,
        };
      })
    );
    for (const r of results) {
      if (r.valid) validEmails.push(r);
      else invalidEmails.push(r);
    }
  }

  return res.status(200).json({
    validEmails,
    invalidEmails,
    totalProcessed: uniqueEmails.length,
    duplicatesRemoved,
  });
}
