'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { contact, publish, readForum, register, type Post, type Result } from '@/app/actions';
import type { Panel } from './site';

const titles: Record<Panel, string> = {
  news: 'News',
  forum: 'Pilot forum',
  beta: 'Join to beta',
  games: 'Other games',
  contact: 'Contact',
  pilots: 'New characters',
};
const games = [
  {
    name: 'Redout 2',
    type: 'Anti-gravity racing',
    url: 'https://store.steampowered.com/app/1799930/Redout_2/',
  },
  {
    name: 'Distance',
    type: 'Survival racing',
    url: 'https://store.steampowered.com/app/233610/Distance/',
  },
  {
    name: 'BallisticNG',
    type: 'Retro-futuristic racing',
    url: 'https://store.steampowered.com/app/473770/BallisticNG/',
  },
];
const articles = {
  news: [
    [
      'The skyways are open',
      'Halcyon City joins the circuit. Take the high line past the maglev towers or drop down to the rain-slick expressway.',
    ],
    [
      'Zero-gravity time trials',
      'The Ion Tunnel has no fixed ceiling. Roll through the gaps between accelerator rings to keep your boost alive.',
    ],
    [
      'Three new pilots',
      'Cyborg reflexes, predictive AI and a new arrival from the outer belt are changing the starting grid.',
    ],
  ],
  pilots: [
    ['Vex  /  Cyborg', 'A neural link lets Vex brake one heartbeat later than the rest of the grid.'],
    [
      'Echo  /  AI-assisted',
      'Echo’s onboard intelligence plots a second line through every corner, ready for a last-second pass.',
    ],
    [
      'Nira  /  Off-world',
      'Raised in the asteroid belt, Nira flips orientation mid-boost to slip between drifting rocks.',
    ],
  ],
};

function EntryForm({ beta }: { beta: boolean }) {
  const [state, action, pending] = useActionState(beta ? register : contact, {});
  if (state.success)
    return (
      <p className="success" role="status">
        <Check />
        {state.success}
      </p>
    );
  return (
    <form action={action} className="entry">
      <p>
        {beta
          ? 'Register your email for a chance to race in the HYELZOR beta.'
          : 'Send a private message to the HYELZOR team.'}
      </p>
      <label>
        Email address
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      {!beta && (
        <label>
          Message
          <textarea name="message" rows={4} required maxLength={2000} />
        </label>
      )}
      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="cta">
        <span>{pending ? 'Saving…' : beta ? 'Join beta list' : 'Send message'}</span>
      </button>
    </form>
  );
}

function Forum() {
  const [state, action, pending] = useActionState<Result, FormData>(async (previous, form) => {
    const next = await publish(form);
    return { ...next, posts: next.posts ?? previous.posts };
  }, {});
  const [initial, setInitial] = useState<Post[] | null>();
  useEffect(() => {
    let active = true;
    readForum()
      .then((posts) => {
        if (active) setInitial(posts);
      })
      .catch(() => {
        if (active) setInitial(null);
      });
    return () => {
      active = false;
    };
  }, []);
  const posts = state.posts ?? initial;
  return (
    <>
      <form className="entry" action={action}>
        <p>Trade racing lines, talk tech or find a rival. Your call sign and post will be public.</p>
        <label>
          Call sign
          <input name="pilot" required minLength={2} maxLength={24} autoComplete="off" />
        </label>
        <label>
          Post
          <textarea name="message" rows={3} maxLength={400} required />
        </label>
        {state.error && (
          <p role="alert" className="form-error">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="sr-only">
            {state.success}
          </p>
        )}
        <button type="submit" disabled={pending} className="cta">
          <span>{pending ? 'Posting…' : 'Post to forum'}</span>
        </button>
      </form>
      <div className="feed">
        <h3>Latest posts</h3>
        {posts === undefined ? (
          <p>Loading posts…</p>
        ) : posts === null ? (
          <p>Unable to load the forum.</p>
        ) : posts.length ? (
          posts.map((post) => (
            <article key={post.id}>
              <h4>{post.pilot}</h4>
              <p>{post.message}</p>
            </article>
          ))
        ) : (
          <p>No posts yet. Which circuit would you race first?</p>
        )}
      </div>
    </>
  );
}

export default function Panels({ panel, close }: { panel: Panel; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="overlay"
      aria-labelledby="overlay-heading"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="dialog-inner">
        <button type="button" className="square close" onClick={close} aria-label="Close">
          <X size={22} />
        </button>
        <p className="eyebrow">
          HYELZOR <span />
        </p>
        <h2 id="overlay-heading">{titles[panel]}</h2>
        {(panel === 'beta' || panel === 'contact') && <EntryForm beta={panel === 'beta'} />}
        {panel === 'forum' && <Forum />}
        {panel === 'games' && (
          <>
            <p>More sci-fi racers to explore on Steam.</p>
            <div className="dispatches">
              {games.map((game) => (
                <a href={game.url} key={game.name} target="_blank" rel="noopener noreferrer">
                  <div>
                    <h3>{game.name}</h3>
                    <p>{game.type}</p>
                  </div>
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </>
        )}
        {(panel === 'news' || panel === 'pilots') && (
          <div className="dispatches">
            {articles[panel].map(([title, copy]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
