import Image from 'next/image';
import { ArrowUpRight, ChevronsUp } from 'lucide-react';
import { OpenPanel } from './site';
import { Pilot } from './pilot';
import { Wordmark } from './wordmark';

function Briefing({ title, children }: { title: string; children: string }) {
  return (
    <span className="panel-face">
      <span className="panel-title">
        {title}
        <ArrowUpRight aria-hidden="true" />
      </span>
      <span className="panel-copy">{children}</span>
    </span>
  );
}

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="game-title">
      <div className="backdrop">
        <Image src="/art/city.webp" alt="" fill preload unoptimized className="object-cover skyline" />
      </div>
      <div className="scene">
        <div className="aura" />
        <div className="insignia">
          <div className="level level-right" aria-hidden="true">
            LVL - 20
            <i />
          </div>
          <h1 id="game-title">
            <span className="sr-only">HYELZOR</span>
            <Wordmark />
          </h1>
          <div className="level level-left" aria-hidden="true">
            <ChevronsUp /> LVL UP
          </div>
        </div>
        <Pilot />
        <div className="grain" />
      </div>
      <div className="briefings">
        <a href="#features" className="glass">
          <Briefing title="Best games">
            Immerse in the ultimate rush! The pinnacle of futuristic racing games — the epitome of speed
            and thrill. Experience the best games ever!
          </Briefing>
        </a>
        <a href="#locations" className="glass">
          <Briefing title="New location">
            The new update features exciting locations such as neon-lit cityscapes, zero-gravity tunnels
            and space tracks with asteroids and obstacles!
          </Briefing>
        </a>
        <OpenPanel name="pilots" className="glass">
          <Briefing title="New characters">
            Added new characters such as cyborg racers, racers with enhanced artificial intelligence and
            alien speedsters with unique abilities!
          </Briefing>
        </OpenPanel>
        <div className="glass hazard">
          <div className="panel-face">
            <span className="danger">Danger</span>
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
