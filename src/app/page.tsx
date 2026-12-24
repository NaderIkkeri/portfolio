import Counter from '@/components/Counter';
import { OrderFlow, RfqExample } from '@/components/Examples';
import HisbukLogo from '@/components/HisbukLogo';
import { OpportunityHub } from '@/components/OpportunityHub';
import { background, companies, hisbuk, person, products, projects, streams } from '@/content';

const figures = { rfq: <RfqExample />, orders: <OrderFlow />, hub: <OpportunityHub /> };

function Project({ project: p }: { project: (typeof projects)[number] }) {
  return (
    <article className="project">
      <h3>{p.name}</h3>
      <div className="what">
        {p.text.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {p.link && <a href={p.link.href}>{p.link.text}</a>}
      </div>
      <div className="proof">
        {p.status && <p className="status">{p.status}</p>}
        {p.result && <p className="result">{p.result}</p>}
        <p className="tools">{p.tools}</p>
      </div>
      {p.figure && figures[p.figure]}
    </article>
  );
}

function Hisbuk() {
  return (
    <div className="hisbuk">
      <div className="sign">
        <HisbukLogo />
        <div>
          <h3>{hisbuk.title}</h3>
          <p>{hisbuk.tools}</p>
        </div>
      </div>
      <Counter items={products} />
    </div>
  );
}

export default function Page() {
  const [first, last] = person.name.split(' ');
  return (
    <main>
      <header id="top" className="hero">
        <div className="top-copy">
          <h1>
            <span>{first} </span>
            <span>{last}</span>
          </h1>
          <div className="pitch">
            <p>
              <strong>{person.title}.</strong> {person.pitch}
            </p>
            <div className="actions">
              <a className="button solid" href="#ai">
                See the work
              </a>
              <a className="button" href={person.cv} download>
                Download CV
              </a>
            </div>
          </div>
          <div className="worked-with">
            <h2>Worked with</h2>
            <ul>
              {companies.map((c) => (
                <li key={c.name}>
                  <a href={c.url}>
                    <img src={c.logo} alt={c.name} width={c.size[0]} height={c.size[1]} />
                    <span>{c.note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <nav className="tabs" aria-label="Work by stream">
          {streams.map((s) => (
            <a key={s.id} href={`#${s.id}`} data-sheet={s.id}>
              <strong>{s.title}</strong>
              <span>{s.role}</span>
              <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v17M5 13.500l7 7 7-7" />
              </svg>
            </a>
          ))}
        </nav>
      </header>

      <div className="bar">
        <a className="bar-name" href="#top">
          {person.name}
        </a>
        <nav aria-label="Streams">
          {streams.map((s) => (
            <a key={s.id} href={`#${s.id}`} data-sheet={s.id}>
              {s.title}
            </a>
          ))}
        </nav>
        <a href="#contact">Contact</a>
      </div>

      {streams.map((s) => (
        <section key={s.id} id={s.id} data-sheet={s.id}>
          <div className="sheet">
            <h2>{s.title}</h2>
            <div className="intro">
              <p>
                <strong>For {s.role} roles.</strong> {s.intro}
              </p>
              <p className="tools">{s.tools}</p>
            </div>
            {s.id === 'full-stack' && <Hisbuk />}
            {projects
              .filter((p) => p.stream === s.id)
              .map((p) => (
                <Project key={p.name} project={p} />
              ))}
          </div>
        </section>
      ))}

      <section id="contact">
        <div className="sheet">
          <h2>Write to me</h2>
          <p className="place">Based in {person.place}.</p>
          <a className="mail" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <ul className="links">
            <li>
              <a href={person.linkedin}>LinkedIn</a>
            </li>
            <li>
              <a href={person.github}>GitHub</a>
            </li>
            <li>
              <a href={person.cv} download>
                Download CV
              </a>
            </li>
          </ul>
          <div className="background">
            {[
              { heading: 'Experience', entries: background.jobs },
              { heading: 'Education', entries: [background.degree] },
            ].map((b) => (
              <div key={b.heading}>
                <h3>{b.heading}</h3>
                {b.entries.map((e) => (
                  <div key={e.title} className="entry">
                    <p>
                      <strong>{e.title}</strong>
                    </p>
                    <p>{e.place}</p>
                    <p>{e.dates}</p>
                    <p>{e.text}</p>
                  </div>
                ))}
              </div>
            ))}
            <div>
              <h3>Learning now</h3>
              <p>{background.learning}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
