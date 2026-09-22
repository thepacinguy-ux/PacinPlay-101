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

  it("keeps local PIN security and operator unlock states", () => {
    expect(car).toContain('PACINCAR_PIN_KEY = "pacincar_pin"');
    expect(car).toContain("localStorage.setItem(PACINCAR_PIN_KEY");
    expect(car).toContain("handleUnlock");
    expect(car).toContain('setView("locked")');
    expect(car).toContain('setView("dashboard")');
  });

  it("supports keyboard/touch drive controls with bounded 60fps pursuit movement", () => {
    expect(car).toContain("requestAnimationFrame(loop)");
    expect(car).toContain("cancelAnimationFrame(frame)");
    expect(car).toContain("ArrowUp");
    expect(car).toContain("ArrowLeft");
    expect(car).toContain("onPointerDown");
    expect(car).toContain('vibrate("wallHit")');
    expect(car).toContain("Math.min(r.speed + 1.5, 200)");
  });
});
