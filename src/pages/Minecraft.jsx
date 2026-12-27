import { useEffect } from 'react';
import '../craft/style.css';

// The world drives its own interface, so React only sets the page up. Leaving is always a full page load.
let started = false;
const CREDIT = 'Fan-made theme with original textures. Not an official Minecraft product, and not approved by or associated with Mojang or Microsoft.';
export default function Minecraft() {
  useEffect(() => { if (started) return; started = true; try { sessionStorage.theme = 'craft'; } catch { /* private window */ } import('../craft/main.js').catch(() => {}); }, []);
  return (
    <>
      <canvas id="world" aria-label="A block world. Use the buttons to visit each place." />
      <div id="load"><div>
        <h1>Switching to Minecraft theme</h1><p id="stage">Opening the world</p>
        <div className="track" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><i id="bar" /></div>
        <p id="tip" /><p className="fine">{CREDIT}</p><a className="mc" id="bail" href="/" hidden>Open the professional theme</a>
      </div></div>
      <div id="ui" hidden>
        <header><a className="mc" id="back" href="/">Professional theme</a><div><button className="mc" id="sleep" type="button">Sleep</button><button className="mc" id="goals" type="button">Advancements</button><button className="mc" id="sound" type="button">Sound on</button></div></header>
        <div id="labels" /><p id="near" hidden /><div id="cross" hidden /><aside id="panel" hidden tabIndex={-1} aria-live="polite" /><div id="toasts" role="status" /><div id="pad" hidden />
        <aside id="turn" hidden aria-label="Tip"><i aria-hidden="true" /><div><b>Turn your phone sideways</b><p id="turntext">You see more of the island that way. Upright works too.</p><div className="acts" /></div></aside>
        <p className="credit" id="credit">{CREDIT}</p>
        <footer><p id="held" /><div className="xp" aria-hidden="true"><i id="xp" /><b id="level" /></div><div className="row"><nav id="hotbar" aria-label="Places" /><button className="mc" id="walk" type="button">Walk around</button></div></footer>
      </div>
    </>
  );
}
