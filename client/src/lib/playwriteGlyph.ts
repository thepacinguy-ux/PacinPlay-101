import { useEffect, useState } from "react";
import { parse, Font } from "opentype.js";

const PLAYWRITE_FONT_URL = "/fonts/PlaywriteUSTrad.ttf";
let fontPromise: Promise<Font> | null = null;

function loadPlaywriteFont(): Promise<Font> {
  if (!fontPromise) {
    fontPromise = fetch(PLAYWRITE_FONT_URL)
      .then(response => {
        if (!response.ok) throw new Error(`Unable to load Playwrite US Traditional (${response.status})`);
        return response.arrayBuffer();
      })
      .then(buffer => parse(buffer));
  }
  return fontPromise;
}

export function usePlaywriteGlyph(letter: string, fontSize = 128) {
	const [d, setD] = useState("");
	const [transform, setTransform] = useState("translate(0 0)");
	const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setD("");
    setError(null);
    loadPlaywriteFont()
      .then(font => {
        if (cancelled) return;
		const path = font.getPath(letter || "", 0, 0, fontSize);
		const bbox = path.getBoundingBox();
		const width = bbox.x2 - bbox.x1;
		const height = bbox.y2 - bbox.y1;
		const cx = (300 - width) / 2 - bbox.x1;
		const cy = (220 - height) / 2 - bbox.y1;
            // Shared canvas calibration for the supplied 300x220 centerline.
            setTransform(`translate(${cx + 10} ${cy - 18})`);
		setD(path.toPathData(2));
      })
      .catch(reason => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : String(reason));
      });
    return () => { cancelled = true; };
  }, [letter, fontSize]);

	return { d, error, ready: Boolean(d), transform };
}

export { PLAYWRITE_FONT_URL };
