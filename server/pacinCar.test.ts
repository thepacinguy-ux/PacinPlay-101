import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const car = readFileSync(new URL("../client/src/pages/PacinCar.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinCar pursuit simulator", () => {
  it("registers the PacinCar page and Arcade route", () => {
    expect(app).toContain('import PacinCar from "./pages/PacinCar"');
    expect(app).toContain('<Route path={"/car"} component={PacinCar} />');
    expect(hub).toContain('name: "PacinCar"');
    expect(hub).toContain('route: "/car"');
    expect(hub).toContain('number: 42');
  });

  it("starts directly in the supplied active-drive view", () => {
    expect(car).toContain('useState({ speed: 0, dist: 2.35 })');
    expect(car).toContain('PacinCar</h1>');
    expect(car).toContain('PURSUIT SIMULATOR');
    expect(car).toContain('window.history.back()');
  });

  it("supports keyboard/touch drive controls with bounded 60fps pursuit movement", () => {
    expect(car).toContain("requestAnimationFrame(loop)");
    expect(car).toContain("cancelAnimationFrame(anim)");
    expect(car).toContain("ArrowUp");
    expect(car).toContain("ArrowLeft");
    expect(car).toContain("onPointerDown");
    expect(car).toContain('vibrate("wallHit")');
    expect(car).toContain("Math.min(r.speed + 1.8, 200)");
    expect(car).toContain('clipPath: "polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)"');
  });
});
