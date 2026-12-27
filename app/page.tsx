import Image from 'next/image';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Site, OpenPanel } from '@/components/site';
import { Hero } from '@/components/hero';
import { Locations } from '@/components/locations';

const features = [
  {
    title: 'Futuristic racing',
    copy: 'High-speed futuristic racing across neon megacities.',
    art: 'skyway',
  },
  {
    title: 'Advanced technology',
    copy: 'Next-generation vehicles, AI systems and advanced racing mechanics.',
    art: 'tunnel',
  },
  {
    title: 'Immersive worlds',
    copy: 'Explore beautiful futuristic environments and unique locations.',
    art: 'orbit',
  },
];

function Universe() {
  return (
    <section className="universe" id="universe" aria-labelledby="universe-title">
      <Image src="/art/skyway.webp" fill unoptimized loading="lazy" alt="" className="object-cover" />
      <div className="frame">
        <div className="story" data-reveal>
          <p className="eyebrow">
            01 <span /> Game universe
          </p>
          <h2 id="universe-title">
            The city is
            <br />
            <em>the circuit.</em>
          </h2>
          <p>
            At midnight, the last train leaves Halcyon City. The skyways go dark. Then the gates flash
            cyan, and the pilots take over.
          </p>
          <p>
            In HYELZOR, a single lap can take you from the streets to an orbital launch tunnel. Miss the
            exit and you’re drifting through an asteroid belt.
          </p>
          <a className="text-link" href="#locations">
            Explore the circuits <ArrowDown size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="features frame" id="features" aria-labelledby="features-title">
      <div data-reveal>
        <p className="eyebrow">
          02 <span /> On the grid
        </p>
        <h2 id="features-title">Game features</h2>
      </div>
      <div className="feature-grid">
        {features.map(({ title, copy, art }, i) => (
          <article className="feature" key={title} data-reveal>
            <div className="feature-art">
              <Image
                src={'/art/' + art + '.webp'}
                fill
                unoptimized
                loading="lazy"
                className="object-cover"
                alt=""
              />
              <span>0{i + 1}</span>
            </div>
            <div className="feature-copy">
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Community() {
  return (
    <section className="community" id="community" aria-labelledby="community-title">
      <Image src="/art/orbit.webp" fill unoptimized loading="lazy" className="object-cover" alt="" />
      <div data-reveal>
        <h2 id="community-title">
          The future is
          <br />
          <em>yours to race.</em>
        </h2>
        <OpenPanel name="forum" className="cta">
          <span>
            Join the community <ArrowUpRight size={21} />
          </span>
        </OpenPanel>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Site>
      <main>
        <Hero />
        <Universe />
        <Features />
        <Locations />
        <Community />
      </main>
    </Site>
  );
}
