const PROFILE = {
  university: "https://www.isw.uni-stuttgart.de/institut/team/Ellwein/",
  linkedin: "https://www.linkedin.com/in/carsten-ellwein-2840bb249/",
  scholar: "https://scholar.google.com/citations?user=DcHPugwAAAAJ&hl=de",
  researchgate: "https://www.researchgate.net/profile/Carsten-Ellwein",
  orcid: "https://orcid.org/0000-0003-3286-4471"
  webex: "https://unistuttgart.webex.com/meet/carsten.ellwein"
};

// The address is assembled at runtime so the plain email address is not published
// in the HTML source or visible page text.
const emailParts = [
  "carsten", "ellwein", "@", "isw", ".", "uni-stuttgart", ".", "de"
];
PROFILE.email = "mailto:" + emailParts.join("");

document.querySelectorAll("[data-link]").forEach((el) => {
  const key = el.dataset.link;
  if (PROFILE[key]) el.href = PROFILE[key];
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
