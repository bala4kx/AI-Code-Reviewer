const SEVERITY_ORDER = ["critical", "high", "medium", "low"];

export function buildReviewPrompt({ code, language, filename }) {
  return `You are a careful senior software engineer. Review the supplied ${language || "source"} code.\n\nReturn ONLY a JSON object with this exact shape:\n{"summary":"string","findings":[{"severity":"critical|high|medium|low","line":number,"title":"string","explanation":"string","suggestion":"string"}]}\n\nRules: Report concrete defects, security concerns, correctness issues, and maintainability problems. Do not invent line numbers. Keep suggestions concise. If there are no findings, return an empty array.\n\nFilename: ${filename || "untitled"}\nCode:\n---\n${code}\n---`;
}

export function parseReviewResponse(content, lineCount) {
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("The model returned invalid JSON. Please try again.");
  }
  if (!parsed || typeof parsed.summary !== "string" || !Array.isArray(parsed.findings)) {
    throw new Error("The model response did not match the review format.");
  }
  const findings = parsed.findings.map((finding) => {
    if (!finding || !SEVERITY_ORDER.includes(finding.severity) ||
        !Number.isInteger(finding.line) || finding.line < 1 || finding.line > lineCount ||
        typeof finding.title !== "string" || typeof finding.explanation !== "string" ||
        typeof finding.suggestion !== "string") {
      throw new Error("The model response included an invalid finding.");
    }
    return finding;
  }).sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) || a.line - b.line);
  return { summary: parsed.summary, findings };
}
