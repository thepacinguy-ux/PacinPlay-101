import { Link } from "wouter";
import { PACINGUY_PRODUCTIONS_HEADER_LOGO } from "@/const";

export default function AboutUs() {
  return (
    <main className="pacin-about-shell">
      <div className="pacin-about-marquee">PacinGuy BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS</div>
      <header className="pacin-about-header">
        <Link href="/" className="pacin-about-back">← Universe</Link>
        <div className="pacin-about-mark" aria-hidden="true">✦</div>
        <img src={PACINGUY_PRODUCTIONS_HEADER_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <h1>About <span>Us</span></h1>
      </header>

      <article className="pacin-about-card">
        <div className="pacin-about-card-title">PACINPEOPLE UNIVERSE // OPERATOR MATRIX EDITION v1.0</div>
        <div className="pacin-about-body">
          <section>
            <h2>WHO WE ARE</h2>
            <p><b>PacinGuy Universe</b> is a creative digital doll and avatar universe built by <b>PacinGuy Productions</b>. We design tools for players to create, collect, and play with custom characters: PacinPeople, PacinStyle, PacinGuy operatives, trading cards, and story modules.</p>
          </section>
          <section>
            <h2>WHAT IS PACINSTYLE?</h2>
            <p>PacinStyle is our custom operator avatar generator inspired by life-simulation and open-world character creators. Players can design a movable, poseable 3D model across body proportions, head and face, hair, eyes and brows, clothing, accessories, animation, expression, and posture. The system uses Y-up coordinates, one unit per metre, a feet-centered origin, and plausible limits that reduce mesh intersections. Presets can be saved and reloaded locally.</p>
          </section>
          <section className="pacin-about-advisory">
            <h2>CREATIVE-ASSET DISCLOSURE</h2>
            <p>Graphics, illustrations, avatar bases, textures, patterns, trading-card layouts, background scenes, UI icons, and promotional imagery may be created with assisted generation tools and then curated, edited, and assembled by human artists at PacinGuy Productions.</p>
            <ul>
              <li>Assisted generation is a creative production aid, not a hidden real-time decision-maker inside the app.</li>
              <li>No user personal data, photos, or likeness are used to train asset-generation systems.</li>
              <li>User-created avatars are stored locally on the device and remain under the operator’s control.</li>
              <li>Any future module with a generation workflow will identify that workflow clearly and provide appropriate reporting controls.</li>
            </ul>
            <p className="pacin-about-ack">Acknowledgment: visual assets may include assisted, human-curated content created in partnership with creative tools.</p>
          </section>
          <section>
            <h2>DATA &amp; PRIVACY</h2>
            <p>This app works offline-first. Avatar presets, names, and trading cards are saved locally using <code>pacin_active_character</code> and <code>pacin_avatar_registry</code>. The app does not collect location, contacts, or external storage data. Internet access is used for updates and optional cloud backup only when you enable it.</p>
          </section>
          <section>
            <h2>CONTACT &amp; SUPPORT</h2>
            <p>For product questions, accessibility feedback, or module support, use the in-app feedback and report controls available from the Operator surfaces. Include the module name, device type, and a short description of the issue.</p>
          </section>
        </div>
        <footer className="pacin-about-footer"><span>PACIN GUY PRODUCTIONS</span><span>LOCAL-FIRST · OPERATOR CONTROL</span><Link href="/">RETURN TO UNIVERSE →</Link></footer>
      </article>
    </main>
  );
}
