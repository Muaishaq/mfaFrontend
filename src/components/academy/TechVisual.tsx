import { useEffect, useState } from "react";

const SNIPPETS = [
  [
    "const model = await loadModel('mfa-v2');",
    "for (const batch of stream) {",
    "  const out = await model.infer(batch);",
    "  emit(out);",
    "}",
  ],
  [
    "export async function build(input: Spec) {",
    "  const ast = parse(input.source);",
    "  const ir  = lower(ast);",
    "  return compile(ir, { target: 'edge' });",
    "}",
  ],
  [
    "function train(net, data) {",
    "  return data.reduce((loss, sample) => {",
    "    const y = net.forward(sample.x);",
    "    return loss + net.backward(y, sample.y);",
    "  }, 0);",
    "}",
  ],
];

export function TechVisual() {
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const lines = SNIPPETS[snippetIdx];

  useEffect(() => {
    const current = lines[lineIdx] ?? "";
    if (charIdx < current.length) {
      const t = setTimeout(() => setCharIdx((c) => c + 1), 38);
      return () => clearTimeout(t);
    }
    if (lineIdx < lines.length - 1) {
      const t = setTimeout(() => {
        setLineIdx((l) => l + 1);
        setCharIdx(0);
      }, 320);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setSnippetIdx((s) => (s + 1) % SNIPPETS.length);
      setLineIdx(0);
      setCharIdx(0);
    }, 2200);
    return () => clearTimeout(t);
  }, [charIdx, lineIdx, lines, snippetIdx]);

  const symbols = ["</>", "{ }", "=>", "const", "function", "( )", "[ ]", "async"];

  return (
    <div className="absolute inset-0">
      {symbols.map((s, i) => (
        <span
          key={i}
          className="absolute font-mono text-sm"
          style={{
            left: `${5 + ((i * 17) % 85)}%`,
            bottom: "-2rem",
            color: "rgba(0,207,255,0.35)",
            animation: `floatSymbol ${12 + (i % 5) * 2}s linear ${i * 1.3}s infinite`,
          }}
        >
          {s}
        </span>
      ))}
      <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 sm:inset-x-12">
        <div
          className="relative overflow-hidden rounded-xl"
          style={{
            background: "rgba(8, 12, 32, 0.85)",
            border: "1px solid rgba(0,207,255,0.25)",
            boxShadow: "0 0 40px -10px rgba(0,207,255,0.3)",
          }}
        >
          <div className="flex items-center gap-1.5 border-b px-4 py-2.5" style={{ borderColor: "rgba(0,207,255,0.15)" }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "rgba(231,76,60,0.7)" }} />
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "rgba(201,168,76,0.7)" }} />
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "rgba(46,204,113,0.7)" }} />
            <span className="ml-3 font-mono text-[10px] uppercase tracking-widest" style={{ color: "rgba(0,207,255,0.6)" }}>
              ~ /mfa/tech-academy
            </span>
          </div>
          <div className="relative h-72 overflow-hidden p-5 font-mono text-[13px] leading-relaxed">
            {lines.slice(0, lineIdx).map((l, i) => (
              <div key={i} style={{ color: "rgba(0,207,255,0.85)" }}>
                <span style={{ color: "rgba(255,255,255,0.25)" }} className="mr-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l}
              </div>
            ))}
            <div style={{ color: "rgba(0,207,255,0.85)" }}>
              <span style={{ color: "rgba(255,255,255,0.25)" }} className="mr-3">
                {String(lineIdx + 1).padStart(2, "0")}
              </span>
              {(lines[lineIdx] ?? "").slice(0, charIdx)}
              <span
                className="ml-0.5 inline-block"
                style={{
                  width: "8px",
                  height: "1.05em",
                  verticalAlign: "-2px",
                  background: "#00CFFF",
                  animation: "caretBlink 1s steps(2) infinite",
                  boxShadow: "0 0 8px #00CFFF",
                }}
              />
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 h-12"
              style={{
                background: "linear-gradient(180deg, transparent, rgba(0,207,255,0.08), transparent)",
                animation: "scanSweep 5s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-8 right-8">
        <p className="text-xs uppercase tracking-[0.25em]" style={{ color: "rgba(0,207,255,0.7)" }}>
          Tech Academy
        </p>
        <p className="mt-2 font-display text-2xl text-foreground">
          Build. Ship. Learn. Repeat.
        </p>
      </div>
    </div>
  );
}