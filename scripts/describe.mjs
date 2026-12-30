/** One product's description as HTML, the same in the dashboard and in practice mode. */
const html = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
export function describe(p) {
  return [
    `<p>${html(p.about)}</p>`,
    `<ul>${p.details.map((d) => `<li>${html(d)}</li>`).join("")}</ul>`,
    `<p><strong>Material:</strong> ${html(p.material)}<br><strong>Colour:</strong> ${html(p.colour)}</p>`,
    p.usage && `<h3>Using it</h3><p>${html(p.usage)}</p>`,
    p.care && `<h3>Care</h3><p>${html(p.care)}</p>`,
  ].filter(Boolean).join("");
}
