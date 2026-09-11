async function loadPublications() {
  const container = document.getElementById("publications");
  if (!container) return;

  try {
    const response = await fetch("data/publications.bib");
    if (!response.ok) throw new Error("Could not load publications.bib");
    const bibtex = await response.text();
    const publications = parseBibTeX(bibtex)
      .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));

    container.innerHTML = publications.map(renderPublication).join("");
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Publications could not be loaded. Please check <code>data/publications.bib</code>.</p>";
  }
}

function parseBibTeX(input) {
  const entries = [];
  const entryStart = /@([^{]+)\{([^,]+),/g;
  let match;

  while ((match = entryStart.exec(input)) !== null) {
    const type = match[1].trim().toLowerCase();
    const key = match[2].trim();
    const start = match.index + match[0].length;
    let depth = 1, i = start, inQuote = false;

    for (; i < input.length; i++) {
      const c = input[i];
      if (c === '"' && input[i - 1] !== "\\") inQuote = !inQuote;
      if (!inQuote) {
        if (c === "{") depth++;
        if (c === "}") {
          depth--;
          if (depth === 0) break;
        }
      }
    }

    const body = input.slice(start, i);
    const fields = {};
    const fieldRe = /([a-zA-Z][a-zA-Z0-9_-]*)\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*"|[^,\n]+)\s*,?/g;
    let fm;
    while ((fm = fieldRe.exec(body)) !== null) {
      fields[fm[1].toLowerCase()] = cleanBibValue(fm[2]);
    }

    entries.push({ type, key, ...fields });
    entryStart.lastIndex = i + 1;
  }
  return entries;
}

function cleanBibValue(value) {
  return value.trim()
    .replace(/^\{|\}$/g, "")
    .replace(/\{|\}/g, "")
    .replace(/\\&/g, "&")
    .replace(/\\ss/g, "ß")
    .replace(/~/g, " ")
    .replace(/\s+/g, " ");
}

function renderPublication(p) {
  const authors = formatAuthors(p.author || "");
  const venue = p.journal || p.booktitle || p.publisher || p.school || "";
  const meta = [venue, p.year].filter(Boolean).join(" · ");
  const url = p.url || (p.doi ? `https://doi.org/${p.doi.replace(/^https?:\/\/doi.org\//, "")}` : "");

  return `
    <article class="publication">
      <div class="title">${escapeHtml(p.title || "Untitled publication")}</div>
      <div class="authors">${escapeHtml(authors)}</div>
      <div class="meta">${escapeHtml(meta)}</div>
      ${url ? `<p><a href="${escapeAttr(url)}" target="_blank" rel="noopener">Publication →</a></p>` : ""}
    </article>
  `;
}

function formatAuthors(authorString) {
  return authorString.split(/\s+and\s+/i).map(a => a.trim()).filter(Boolean).join(", ");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[c]));
}

function escapeAttr(value) {
  return String(value).replace(/["<>]/g, c => ({
    '"': "&quot;", "<": "&lt;", ">": "&gt;"
  }[c]);
}

loadPublications();
