const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function splitName(raw) {
  const name = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 255);
  if (!name) return { first: "", last: "" };
  const space = name.indexOf(" ");
  if (space === -1) return { first: name, last: name };
  return { first: name.slice(0, space), last: name.slice(space + 1) };
}

export function phoneDigits(raw) {
  return String(raw || "").replace(/\D/g, "").slice(0, 15);
}

export function zohoDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!match) return "";
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return "";
  return match[3] + "-" + month + "-" + match[1];
}

export function clip(raw, max) {
  return String(raw || "").trim().slice(0, max);
}

export async function postZoho(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/zoho.forms-v1+json",
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  return new Response(text || "{}", {
    status: res.status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
