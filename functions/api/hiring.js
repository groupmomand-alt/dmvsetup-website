import { clip, json, phoneDigits, postZoho, splitName } from "../_lib/zoho.js";

const HIRING_URL =
  "https://forms.zohopublic.com/infodmvs1/form/DMVSetupSquadJoinOurSquad/formperma/V0qmg3ZcwbD-pKRWU1ALrAgLvDxL4HBPlfw4HvtoQAs/records";

const AVAILABILITY = ["Mornings", "Evenings", "Weekends", "Any time"];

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
  const location = clip(data && data.location, 255);
  const availability = clip(data && data.availability, 40);
  const about = clip(data && data.about, 2000);

  if (!name.first || phone.length < 5 || !email || !location || !about || AVAILABILITY.indexOf(availability) === -1) {
    return json({ error: "Please complete every field." }, 400);
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return json({ error: "Please check your email address." }, 400);
  }

  return postZoho(HIRING_URL, {
    Name: { Name_First: name.first, Name_Last: name.last },
    PhoneNumber: phone,
    Email: email,
    SingleLine: location,
    Dropdown: availability,
    MultiLine: about,
  });
}
