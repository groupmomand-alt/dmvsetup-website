import { clip, json, phoneDigits, postZoho, splitName, zohoDate } from "../_lib/zoho.js";

const QUOTE_URL =
  "https://forms.zohopublic.com/infodmvs1/form/DMVSetupSquadGetaQuote/formperma/EZPFlPQGMcsMQsDEh8yDHvvDyrJ3NYT4ZE3KtCL6-C4/records";

const SERVICE = {
  "Moving help": "Moving help",
  Packing: "Other",
  "Furniture assembly": "Furniture assembly",
  "Backyard & outdoor assembly": "Other",
  "TV mounting": "TV mounting",
  "Office or event setup": "Event setup / teardown",
  "More than one service": "Other",
};

export async function onRequestPost(context) {
  let data;
  try {
    data = await context.request.json();
  } catch {
    return json({ error: "Please check the form and try again." }, 400);
  }

  const name = splitName(data && data.name);
  const phone = phoneDigits(data && data.phone);
  const email = clip(data && data.email, 255);
  const serviceLabel = clip(data && data.service, 80);
  const location = clip(data && data.location, 255);
  const note = clip(data && data.note, 2000);
  const date = zohoDate(data && data.date);

  if (!name.first || phone.length < 5) {
    return json({ error: "Please add your name and phone number." }, 400);
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return json({ error: "Please check your email address." }, 400);
  }

  const dropdown = SERVICE[serviceLabel] || "Other";
  const asked = [];
  if (!serviceLabel) asked.push("Asked for: not chosen");
  else if (dropdown !== serviceLabel) asked.push("Asked for: " + serviceLabel);
  if (note) asked.push(note);

  const payload = {
    Name: { Name_First: name.first, Name_Last: name.last },
    PhoneNumber: phone,
    Dropdown: dropdown,
  };
  if (email) payload.Email = email;
  if (location) payload.SingleLine = location;
  if (date) payload.Date = date;
  if (asked.length) payload.MultiLine = asked.join("\n");

  return postZoho(QUOTE_URL, payload);
}
