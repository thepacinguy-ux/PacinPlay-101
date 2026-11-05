type WireframeFaceProps = { expression: string; pulse?: boolean };
export function WireframeFace({ expression, pulse = false }: WireframeFaceProps) { return <span className={`wireframe-face ${pulse ? "tell-pulse" : ""}`} aria-label={`Expression: ${expression}`}><span className="face-eyes">◡‿◡</span><span className="face-mouth">⌣</span></span>; }
