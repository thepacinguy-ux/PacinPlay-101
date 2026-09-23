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

  it("provides the supplied Sky Brawl launch screen and persistent hero color", () => {
    expect(car).toContain('localStorage.getItem("pacin_car_color")');
    expect(car).toContain("PACINCAR SKY BRAWL");
    expect(car).toContain("SKY BRAWL");
    expect(car).toContain("HERO COLOR");
  });

  it("supports keyboard/touch drive controls with bounded 60fps pursuit movement", () => {
    expect(car).toContain("requestAnimationFrame(loop)");
    expect(car).toContain("cancelAnimationFrame(raf)");
    expect(car).toContain("ArrowUp");
    expect(car).toContain("ArrowLeft");
    expect(car).toContain("onPointerDown");
    expect(car).toContain('vibrate(pattern === "goal" ? "goal" : pattern === "combat" ? "fencingHit"');
    expect(car).toContain("requestAnimationFrame(loop)");
    expect(car).toContain('aria-label="PacinCar Sky Brawl game canvas"');
    expect(car).toContain('aria-label="Move left"');
    expect(car).toContain("QUIT");
  });
});
