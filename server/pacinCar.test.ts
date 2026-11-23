import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const car = readFileSync(new URL("../client/src/pages/PacinCar.tsx", import.meta.url), "utf8");
const hub = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

describe("PacinCar 6ix Hustle Driving", () => {
  it("registers the PacinCar page and Arcade route", () => {
    expect(app).toContain('const PacinCar = lazy(() => import("./pages/PacinCar"))');
    expect(app).toContain('<Route path={"/car"} component={PacinCar} />');
    expect(hub).toContain('name: "PacinCar"');
    expect(hub).toContain('route: "/car"');
    expect(hub).toContain('number: 42');
  });

  it("provides the supplied 6ix Hustle launch screen, driver picker, and driving HUD", () => {
    expect(car).toContain("PACIN_CAR_DRIVERS");
    expect(car).toContain("Alpha Unit");
    expect(car).toContain("Bravo Unit");
    expect(car).toContain("Charlie Unit");
    expect(car).toContain("Delta Unit");
    expect(car).toContain("Echo Unit");
    expect(car).toContain("PICK YOUR DRIVER");
    expect(car).toContain("PACINGUY PRODUCTIONS");
    expect(car).toContain("ORANGE SPIRIT EDITION");
    expect(car).toContain("6IX HUSTLE DRIVING");
    expect(car).toContain("6IX HUSTLE // CITY RUN");
    expect(car).toContain("grassy-drive treatment");
    expect(car).toContain("#1B2A4A");
    expect(car).toContain("#e8e8e8");
    expect(car).toContain("Stable no-flash terrain treatment");
    expect(car).toContain("#FFD54F");
    expect(car).toContain("PROFIT");
    expect(car).toContain("TURBO");
    expect(car).toContain("MIND");
    expect(car).toContain("profitMult");
    expect(car).toContain("selectedDriver.max");
    expect(car).toContain('navigate("/ark")');
    expect(car).toContain('selectedDriver.id === "charlie" ? 100 : 0');
    expect(car).toContain('event.code === "KeyP"');
    expect(car).toContain('navigate("/ark")');
  });

  it("supports keyboard/touch driving controls with turbo, collectibles, and collision feedback", () => {
    expect(car).toContain("requestAnimationFrame(loop)");
    expect(car).toContain("cancelAnimationFrame(raf)");
    expect(car).toContain("ArrowUp");
    expect(car).toContain("ArrowLeft");
    expect(car).toContain("onPointerDown");
    expect(car).toContain('pulse("complete")');
    expect(car).toContain('pulse("error")');
    expect(car).toContain('aria-label="PacinCar 6ix Hustle driving game"');
    expect(car).toContain('className="pacin-car-joystick"');
    expect(car).toContain('aria-label="Steer left or right"');
    expect(car).toContain('pacin-car-gb-orange');
    expect(car).toContain('pacin-car-gb-teal');
    expect(car).toContain('inputRef.current.joyX');
    expect(car).toContain('hold("turbo")');
    expect(car).toContain("QUIT");
    expect(car).toContain("intentionally omitted from the gameplay surface");
  });
  it("adds the supplied dashboard view with steering, speed, gear, and RPM readouts", () => {
    expect(car).toContain("dashboardView");
    expect(car).toContain("DASHBOARD");
    expect(car).toContain("ROAD VIEW");
    expect(car).toContain("GEAR {Math.min(5");
    expect(car).toContain("RPM {hud.speed * 30}");
  });
});
