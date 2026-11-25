export type SvgBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function centerDelta(ghostBox: SvgBox, traceBox: SvgBox) {
  return {
    x: Math.abs((ghostBox.x + ghostBox.width / 2) - (traceBox.x + traceBox.width / 2)),
    y: Math.abs((ghostBox.y + ghostBox.height / 2) - (traceBox.y + traceBox.height / 2)),
  };
}

export function isCenteredWithin(ghostBox: SvgBox, traceBox: SvgBox, threshold = 4) {
  const delta = centerDelta(ghostBox, traceBox);
  return delta.x < threshold && delta.y < threshold;
}

export function centerCorrection(ghostBox: SvgBox, traceBox: SvgBox) {
  const dx = (ghostBox.x + ghostBox.width / 2) - (traceBox.x + traceBox.width / 2);
  const dy = (ghostBox.y + ghostBox.height / 2) - (traceBox.y + traceBox.height / 2);
  return {
    dx,
    dy,
    residual: {
      x: Math.abs((ghostBox.x + ghostBox.width / 2) - (traceBox.x + traceBox.width / 2 + dx)),
      y: Math.abs((ghostBox.y + ghostBox.height / 2) - (traceBox.y + traceBox.height / 2 + dy)),
    },
  };
}
