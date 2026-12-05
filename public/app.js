const form = document.querySelector("#review-form");
const status = document.querySelector("#status");
const results = document.querySelector("#results");
const findings = document.querySelector("#findings");

form.addEventListener("submit", async (event) => {
  event.preventDefault(); results.hidden = true; findings.replaceChildren(); status.textContent = "Reviewing…";
  const button = form.querySelector("button"); button.disabled = true;
  try {
    const response = await fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: document.querySelector("#code").value, language: document.querySelector("#language").value, filename: document.querySelector("#filename").value }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Review failed.");
    document.querySelector("#summary").textContent = data.summary;
    if (!data.findings.length) findings.textContent = "No concrete issues found.";
    for (const finding of data.findings) { const article = document.createElement("article"); article.className = finding.severity; article.innerHTML = `<h3>${escapeHtml(finding.severity)} · line ${finding.line}: ${escapeHtml(finding.title)}</h3><p>${escapeHtml(finding.explanation)}</p><p><strong>Suggestion:</strong> ${escapeHtml(finding.suggestion)}</p>`; findings.append(article); }
    results.hidden = false; status.textContent = "Review complete.";
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});
function escapeHtml(value) { const element = document.createElement("span"); element.textContent = value; return element.innerHTML; }
