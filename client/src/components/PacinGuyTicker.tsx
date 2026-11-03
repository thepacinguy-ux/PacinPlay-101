import { useEffect, useState } from "react";

const STATEMENTS = [
  "BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS",
  "Your focus is your superpower; wield it with intention.",
  "Every bug is just an undiscovered feature waiting for your brilliance.",
  "You are building something extraordinary from a blank canvas.",
  "Small, consistent actions compound into massive digital achievements.",
  "Trust the process; your creative architecture is taking shape.",
  "Take a deep breath. You have complete control of the terminal.",
  "Your unique perspective is the missing piece this ecosystem needs.",
  "Progress isn't always a straight line; enjoy the debugging journey.",
  "You possess the clarity and creativity to solve any logic puzzle.",
  "Rest is part of the deployment cycle; recharge when you need to.",
  "Every master operator started with an empty workspace.",
  "Your dedication today is writing the success story of tomorrow.",
  "Embrace the challenge; it’s proof that you are growing.",
  "Keep your code clean, your vision clear, and your mindset resilient.",
  "You are the architect of your own digital universe.",
  "A calm mind navigates complex systems with absolute precision.",
  "Celebrate your small victories; they pave the way for major breakthroughs.",
  "Your creativity has no bugs, only unexpected creative features.",
  "Step back, recalibrate, and approach the matrix with fresh eyes.",
  "You have the power to turn complex chaos into elegant order.",
  "Keep pushing forward; your momentum is unstoppable.",
  "Every line of code brings your vision closer to reality.",
  "Believe in your workflow; you've engineered it for greatness.",
  "Curiosity is your best tool for uncovering new possibilities.",
  "Your potential in this universe is entirely limitless.",
  "Stay focused, stay grounded, and trust your instincts.",
  "Challenges are just high-level quests designed to test your skill.",
  "Your resilience in the face of errors defines your true mastery.",
  "Create fearlessly; the world needs your original designs.",
  "Take a moment to appreciate how far your ecosystem has evolved.",
  "Excellence is a habit built one session at a time.",
  "Your mind is a high-performance engine; feed it positive thoughts.",
  "There is no failure in testing, only valuable data collection.",
  "Keep your aesthetic sharp and your determination sharper.",
  "You bring unique value to the digital landscape.",
  "Let go of distractions; lock onto your primary objective.",
  "Creativity thrives in spaces where you feel free to experiment.",
  "Your energy shapes the atmosphere of your entire workspace.",
  "Every obstacle is an invitation to innovate.",
  "You are fully equipped to handle whatever the terminal throws at you.",
  "Design with passion, code with purpose, live with balance.",
  "Your vision is clearing up with every single iteration.",
  "Give yourself permission to pause and appreciate your progress.",
  "Success is built through persistence, patience, and passion.",
  "Your digital footprint is leaving something wonderful behind.",
  "Turn up your focus and tune out the background noise.",
  "You are capable of turning complex problems into simple solutions.",
  "Trust your creative instincts; they are sharper than you think.",
  "Every expert was once a beginner who refused to quit.",
  "Your ecosystem reflects the care and dedication you put into it.",
  "Keep your goals in sight and your hands on the controls.",
  "Innovation happens when you dare to think differently.",
  "You are doing better than you think you are. Keep going.",
  "Let your curiosity guide your next creative breakthrough.",
  "Balance your screen time with peace of mind.",
  "Your workflow is uniquely yours; embrace its rhythm.",
  "High performance starts with a positive mindset.",
  "Every challenge overcome makes your system architecture stronger.",
  "You hold the master key to your own digital evolution.",
  "Bring your best energy to the board today.",
  "Simplicity is the ultimate sophistication in design and life.",
  "Your creative fire fuels this entire universe.",
  "Keep refining your craft; your dedication is paying off.",
  "A positive operator creates a positive user experience.",
  "Look how far you've come since your very first line of code.",
  "Your potential is an open-source project with infinite updates.",
  "Breathe in clarity, exhale hesitation.",
  "You are shaping the future, one module at a time.",
  "Stay adaptable; the best features often come from sudden pivots.",
  "Your dedication to growth is your greatest asset.",
  "Protect your peace while you build your empire.",
  "Every keystroke is a step closer to your masterpiece.",
  "You are a vital node in this creative ecosystem.",
  "Trust the timing of your development cycle.",
  "Keep shining your unique light across the entire grid.",
  "BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS • BUILD FEARLESSLY",
];

export default function PacinGuyTicker() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIndex((current) => {
        let next = Math.floor(Math.random() * STATEMENTS.length);
        while (STATEMENTS.length > 1 && next === current) next = Math.floor(Math.random() * STATEMENTS.length);
        return next;
      });
    }, 12000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="pacin-guy-ticker" aria-label="PacinGuy Productions motivational ticker">
      <div className="pacin-guy-ticker-fade" aria-hidden="true" />
      <div className="pacin-guy-ticker-track">
        {[0, 1].map((copy) => (
          <span className="pacin-guy-ticker-segment" key={copy} aria-hidden={copy === 1}>
            <span className="pacin-guy-ticker-brand">● PACINGUY PRODUCTIONS ●</span>
            <span className="pacin-guy-ticker-message">{STATEMENTS[index].toUpperCase()}</span>
            <span className="pacin-guy-ticker-mode">✦ OPERATOR MODE: ACTIVE ✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
