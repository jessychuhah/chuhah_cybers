import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, Bot, Cpu, Cloud, Shield, Code2, Radio, BarChart3,
  Users, FolderKanban, Mail, Settings, LogOut, Search, Bell,
  CheckCircle2, Building2, Smartphone, BrainCircuit, MessageCircle, Send, X
} from 'lucide-react';
import './styles.css';

const services = [
  { icon: Code2, title: 'Software Development', text: 'Web, mobile and desktop applications built for real-world scale.' },
  { icon: Cpu, title: 'Computer Engineering', text: 'Hardware systems, embedded platforms and IoT architectures.' },
  { icon: BrainCircuit, title: 'AI & Machine Learning', text: 'Intelligent systems, automation and neural applications.' },
  { icon: Cloud, title: 'Cloud Solutions', text: 'Secure infrastructure, scalable APIs and connected platforms.' },
  { icon: Shield, title: 'Cybersecurity', text: 'Security assessments, audits and resilient system design.' },
  { icon: Bot, title: 'Creative Technology', text: 'Robotics, prototypes and experimental digital products.' },
];

const serviceExamples = {
  'Software Development': [
    { image: 'projects.png', title: 'Focus App', type: 'Mobile + Web Platform', description: 'Church fellowship app featured in the supplied project design.', kind: 'app', url: '' },
    { image: 'home.png', title: 'Kyabula Kids Centre', type: 'Education Website', description: 'A website for Kyabula Kids Centre.', kind: 'website', url: 'https://kayabulakidscentre.org' },
  ],
  'Computer Engineering': [
    { image: 'systems.png', title: 'Smart IoT Monitor', type: 'Remote Monitoring', description: 'IoT monitoring demonstration featured in the supplied design.', kind: 'demo', url: '' },
  ],
  'AI & Machine Learning': [
    { image: 'projects.png', title: 'Face Recognition Attendance System', type: 'AI Demonstration', description: 'Face recognition attendance example shown in the supplied design.', kind: 'demo', url: '' },
    { image: 'studio.png', title: 'AI Art Generator', type: 'Creative AI Demonstration', description: 'Creative AI experiment featured in the studio design.', kind: 'demo', url: '' },
  ],
  'Cloud Solutions': [
    { image: 'projects.png', title: 'Focus App', type: 'Connected Platform', description: 'Mobile and web application featured in the supplied project design.', kind: 'app', url: '' },
    { image: 'systems.png', title: 'Smart IoT Monitor', type: 'Connected Systems', description: 'IoT monitoring demonstration featured in the supplied design.', kind: 'demo', url: '' },
  ],
  Cybersecurity: [],
  'Creative Technology': [
    { image: 'studio.png', title: 'AI Art Generator', type: 'Creative AI Demonstration', description: 'An experimental creative coding concept shown in the studio reference.', kind: 'demo', url: '' },
    { image: 'studio.png', title: '3D Simulations', type: 'Simulation Demonstration', description: 'A 3D simulation concept shown in the studio reference.', kind: 'demo', url: '' },
    { image: 'studio.png', title: 'Smart Robotics', type: 'Robotics Demonstration', description: 'A robotics concept shown in the studio reference.', kind: 'demo', url: '' },
  ],
};

const projectCategories = ['All', 'Web Apps', 'AI / ML', 'IoT', 'Embedded'];
const projects = [
  { image: 'projects.png', title: 'Connected Engineering Hub', type: 'Focus App · Mobile + Web Platform', category: 'Web Apps' },
  { image: 'studio.png', title: 'Creative AI Generator', type: 'AI · Generative Interface', category: 'AI / ML' },
  { image: 'systems.png', title: 'IoT Device Monitor', type: 'IoT · Remote Telemetry', category: 'IoT' },
  { image: 'home.png', title: 'Embedded Control System', type: 'Hardware · Real-time System', category: 'Embedded' },
];

const systemDemonstrations = {
  'IoT Monitor': {
    title: 'IoT Device Monitor',
    status: 'Demonstration',
    metrics: [
      { icon: Radio, value: '26°C', label: 'Temperature' },
      { icon: BarChart3, value: '62%', label: 'Humidity' },
      { icon: Radio, value: 'Strong', label: 'Signal' },
    ],
  },
  'AI Demo': {
    title: 'AI Inference Demo',
    status: 'Simulation',
    metrics: [
      { icon: BrainCircuit, value: '98.4%', label: 'Confidence' },
      { icon: BarChart3, value: '124ms', label: 'Response time' },
      { icon: Bot, value: 'Ready', label: 'Model status' },
    ],
  },
  Hardware: {
    title: 'Hardware Bench',
    status: 'Simulation',
    metrics: [
      { icon: Cpu, value: '3.2GHz', label: 'Processor' },
      { icon: Radio, value: 'Online', label: 'Board status' },
      { icon: BarChart3, value: '38°C', label: 'Core temperature' },
    ],
  },
};

function ExampleCard({ example, onUnavailable }) {
  const actionText = example.kind === 'website'
    ? 'Visit website'
    : example.kind === 'app'
      ? 'Download app'
      : 'View project';
  const isAvailable = Boolean(example.url);
  const action = isAvailable
    ? (
      <a
        className="example-action"
        href={example.url}
        target={example.kind === 'website' ? '_blank' : undefined}
        rel={example.kind === 'website' ? 'noopener noreferrer' : undefined}
        download={example.kind === 'app'}
      >
        {actionText} <ArrowRight size={14} />
      </a>
    )
    : <button className="example-action unavailable" onClick={() => onUnavailable(example.title)}>{actionText} <ArrowRight size={14} /></button>;

  return (
    <article className="service-example-card">
      <img src={`/assets/${example.image}`} alt={example.title} />
      <div className="example-card-copy">
        <strong>{example.title}</strong>
        <span>{example.type}</span>
        <p>{example.description}</p>
        {action}
      </div>
    </article>
  );
}

function ServiceDetailPane({ service, onUnavailable, onConsult }) {
  if (!service) {
    return (
      <div className="service-placeholder">
        <Cpu />
        <h3>Choose an engineering service</h3>
        <p>Select a service to see its examples and available destinations.</p>
      </div>
    );
  }

  const selected = services.find((item) => item.title === service);
  const examples = serviceExamples[service] || [];

  return (
    <div className="service-detail-pane">
      <div className="service-detail-heading">
        <span>Selected service</span>
        <h3>{service}</h3>
        <p>{selected?.text}</p>
      </div>
      {examples.length ? (
        <div className="service-example-grid">
          {examples.map((example) => (
            <ExampleCard
              key={`${service}-${example.title}`}
              example={example}
              onUnavailable={onUnavailable}
            />
          ))}
        </div>
      ) : (
        <div className="no-service-examples">No examples have been published for this service yet.</div>
      )}
      <button className="service-consult-cta" onClick={onConsult}>Consult about this service <ArrowRight size={15} /></button>
      <p className="admin-content-note">Only destinations configured for an example can be opened or downloaded.</p>
    </div>
  );
}

function Logo({ compact = false }) {
  return (
    <div className="logo">
      <div className="logo-mark"><Cpu size={compact ? 24 : 30} /></div>
      <div>
        <strong>Chuhah<span>Cybers</span></strong>
        {!compact && <small>Engineering Precision. Creative Code.</small>}
      </div>
    </div>
  );
}

function PublicSite() {
  const [consultOpen, setConsultOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('Landing');
  const [selectedService, setSelectedService] = useState(null);
  const [projectFilter, setProjectFilter] = useState('All');
  const [activeSystem, setActiveSystem] = useState('IoT Monitor');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [destinationNotice, setDestinationNotice] = useState('');
  const [installNotice, setInstallNotice] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const nav = ['Home', 'Services', 'Projects', 'Systems', 'Studio', 'About'];

  const goTo = (screen) => setCurrentScreen(screen);
  const unavailableDestination = (title) => {
    setDestinationNotice(`${title}: destination not available yet. An administrator can add the link when publishing this example.`);
  };
  const visitStudioProjects = () => {
    setProjectFilter('AI / ML');
    goTo('Projects');
  };
  const visibleProjects = projectFilter === 'All'
    ? projects
    : projects.filter((project) => project.category === projectFilter);
  const selectedDemonstration = systemDemonstrations[activeSystem];
  const installApp = async () => {
    if (!installPrompt) {
      setInstallNotice('Use your browser menu to install the app or add it to your home screen.');
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallNotice(choice.outcome === 'accepted' ? 'App installation started.' : 'App installation was dismissed.');
    setInstallPrompt(null);
  };

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setInstallNotice('ChuhahCybers has been installed.');
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <button className="brand-home" onClick={() => goTo('Landing')} aria-label="Return to landing screen"><Logo /></button>
        <nav>
          {nav.map((item) => <button className={currentScreen === item ? 'selected' : ''} key={item} onClick={() => goTo(item)}>{item}</button>)}
        </nav>
        <button className="consult-button" onClick={() => goTo('Consult')}>Consult</button>
      </header>

      <main className="desktop-site">
        <section className={`landing-screen ${currentScreen === 'Landing' ? '' : 'screen-hidden'}`}>
          <div className="landing-copy">
            <h1>Drive Innovation,<br />Elevate Your Business</h1>
            <p>ChuhahCybers provides the engineering and technology solutions you need to thrive in a competitive landscape.</p>
            <div className="landing-actions">
              <button onClick={() => goTo('Consult')}>Let’s Get Building</button>
              <button onClick={() => goTo('Home')}>Learn More</button>
              <button onClick={installApp}>Install app</button>
            </div>
          </div>
          <svg className="landing-wave" viewBox="0 0 1440 540" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="wave-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#d922ff" />
                <stop offset="48%" stopColor="#9257ff" />
                <stop offset="100%" stopColor="#1cd8ff" />
              </linearGradient>
              <filter id="wave-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <g fill="none" stroke="url(#wave-stroke)" strokeWidth="1.5" opacity=".8" filter="url(#wave-glow)">
              {Array.from({ length: 21 }, (_, i) => <path key={`h${i}`} d={`M ${-80 + i * 3} ${300 + i * 12} C ${180 + i * 2} ${250 + i * 9}, ${310 + i * 3} ${330 + i * 8}, ${520 + i * 2} ${265 + i * 8} S ${930 + i * 2} ${350 + i * 7}, ${1510} ${120 + i * 10}`} />)}
              {Array.from({ length: 27 }, (_, i) => <path key={`v${i}`} d={`M ${i * 58 - 220} 560 C ${i * 52 - 90} 425, ${i * 50 + 10} 315, ${i * 54 - 10} 300 C ${i * 58 + 10} 275, ${i * 54 + 10} 240, ${i * 58 + 250} 170`} />)}
            </g>
          </svg>
        </section>

        <section className={`hero ${currentScreen === 'Home' ? '' : 'screen-hidden'}`} id="home">
          <div className="hero-bg"></div>
          <div className="hero-copy">
            <span className="eyebrow">Engineering precision. Creative code.</span>
            <h1><span>ChuhahCybers</span><br />Build Intelligent<br />Systems.</h1>
            <p>A software and computer engineering studio bridging hardware, intelligent systems and creative digital architecture.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => goTo('Projects')}>Explore Projects <ArrowRight size={16} /></button>
              <button className="secondary" onClick={() => goTo('Consult')}>Consult Engineering</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="chip"><Cpu /></div>
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
          </div>
        </section>

        <section className={`trust-strip ${currentScreen === 'Home' ? '' : 'screen-hidden'}`}>
          <div><strong>🚀 12+</strong><span>Projects</span></div>
          <div><strong>👥 50+</strong><span>Clients</span></div>
          <div><strong>◉ 99.9%</strong><span>Uptime</span></div>
          <div><strong>★ 5.0</strong><span>Rating</span></div>
        </section>

        <section className={`section ${currentScreen === 'Services' ? '' : 'screen-hidden'}`} id="services">
          <div className="section-heading">
            <span>01 / Capabilities</span>
            <h2>Our Services</h2>
            <p>Comprehensive engineering solutions for a smarter future.</p>
          </div>
          <div className="services-split">
            <div className="service-list" aria-label="Engineering services">
              {services.map(({ icon: Icon, title, text }) => (
                <button className={selectedService === title ? 'selected' : ''} key={title} onClick={() => setSelectedService(title)}>
                  <Icon /><span><strong>{title}</strong><small>{text}</small></span><ArrowRight className="service-list-arrow" />
                </button>
              ))}
            </div>
            <ServiceDetailPane service={selectedService} onUnavailable={unavailableDestination} onConsult={() => goTo('Consult')} />
          </div>
        </section>

        <section className={`section dark-section ${currentScreen === 'Projects' ? '' : 'screen-hidden'}`} id="projects">
          <div className="section-heading">
            <span>02 / Portfolio</span>
            <h2>Our Projects</h2>
            <p>Innovative solutions. Real-world impact.</p>
          </div>
          <div className="filter-row" aria-label="Filter projects">
            {projectCategories.map((category) => (
              <button
                type="button"
                key={category}
                className={projectFilter === category ? 'active' : ''}
                aria-pressed={projectFilter === category}
                onClick={() => setProjectFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="project-grid">
            {visibleProjects.map(({ image, title, type }) => (
              <article className="project-card" key={title}>
                <div className="project-image"><img src={`/assets/${image}`} alt={title} /></div>
                <div><h3>{title}</h3><span>{type}</span></div>
              </article>
            ))}
          </div>
        </section>

        <section className={`section ${currentScreen === 'Systems' ? '' : 'screen-hidden'}`} id="systems">
          <div className="systems-layout">
            <div>
              <div className="section-heading left">
                <span>03 / Live Systems</span>
                <h2>Engineering Systems</h2>
                <p>Explore demonstrations and technical interfaces.</p>
              </div>
              <div className="tabs" aria-label="System demonstrations">
                {Object.keys(systemDemonstrations).map((system) => (
                  <button
                    type="button"
                    key={system}
                    className={activeSystem === system ? 'active' : ''}
                    aria-pressed={activeSystem === system}
                    onClick={() => setActiveSystem(system)}
                  >
                    {system}
                  </button>
                ))}
              </div>
            </div>
            <div className="monitor">
              <div className="monitor-head"><strong>{selectedDemonstration.title}</strong><span>{selectedDemonstration.status}</span></div>
              <div className="monitor-stats">
                {selectedDemonstration.metrics.map(({ icon: Icon, value, label }) => (
                  <div key={label}><Icon /><b>{value}</b><small>{label}</small></div>
                ))}
              </div>
              <div className="chart"><div className="chart-line"></div></div>
            </div>
          </div>
        </section>

        <section className={`section dark-section ${currentScreen === 'Studio' ? '' : 'screen-hidden'}`} id="studio">
          <div className="studio-layout">
            <div className="studio-copy">
              <span>04 / Creative Engineering</span>
              <h2>Our Studio</h2>
              <p>Where creativity meets technology. From research and prototyping to AI and robotics experiments.</p>
              <button className="primary" onClick={visitStudioProjects}>Visit Studio <ArrowRight size={16} /></button>
            </div>
            <div className="studio-collage">
              <img src="/assets/studio.png" alt="Creative engineering projects" />
            </div>
          </div>
        </section>

        <section className={`section ${currentScreen === 'About' ? '' : 'screen-hidden'}`} id="about">
          <div className="about-layout">
            <div>
              <span>05 / Company</span>
              <h2>About ChuhahCybers</h2>
              <p>Building smarter, more connected technology through innovative engineering. ChuhahCybers unites software development, computer engineering and creative problem-solving.</p>
              <ul><li><CheckCircle2 /> Engineering Excellence</li><li><CheckCircle2 /> Creative Innovation</li><li><CheckCircle2 /> Global Impact</li></ul>
            </div>
            <div className="team-panel">
              <div className="team-orb"><BrainCircuit /></div>
              <strong>One multidisciplinary team.</strong>
              <p>Hardware. Software. Intelligence. Design.</p>
            </div>
          </div>
        </section>

        <section className={`section consult-section ${currentScreen === 'Consult' ? '' : 'screen-hidden'}`} id="consult">
          <div className="consult-layout">
            <div className="consult-form">
              <span>Start Your Journey</span>
              <h2>Consult Engineering</h2>
              {sent ? (
                <div className="success"><CheckCircle2 /><h3>Inquiry received</h3><p>Our engineering team will review your requirements.</p></div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <div className="form-grid">
                    <label>Company or client name *<input required placeholder="Acme Corporation" /></label>
                    <label>Email address *<input required type="email" placeholder="you@company.com" /></label>
                    <label>Phone number<input placeholder="+1 (555) 123-4567" /></label>
                    <label>Service interest *<select required><option value="">Select a service</option><option>Embedded and IoT Systems</option><option>Full-Stack and Cloud</option><option>AI and Neural Systems</option><option>Cybersecurity and Audits</option></select></label>
                    <label>Budget range<select><option>Undecided</option><option>$5k – $15k</option><option>$15k – $50k</option><option>$50k+</option></select></label>
                    <label>Timeline<select><option>1–3 Months</option><option>3–6 Months</option><option>6–12 Months</option></select></label>
                  </div>
                  <label>Project description *<textarea required placeholder="Tell us about your challenge or opportunity..." /></label>
                  <button className="submit" type="submit">Submit Inquiry <ArrowRight size={16} /></button>
                </form>
              )}
            </div>
            <aside className="intake">
              <div className="bot-icon"><Bot /></div>
              <h3>Intake Specialist</h3>
              <p>Automated assistance to help identify the right engineering service.</p>
              <button onClick={() => setConsultOpen(!consultOpen)}>What services do you offer?</button>
              {consultOpen && <div className="bot-response">We support embedded systems, full-stack software, cloud infrastructure, AI, cybersecurity and creative engineering.</div>}
              <div className="chat-input"><input placeholder="Ask about our services..." /><button><ArrowRight /></button></div>
            </aside>
          </div>
        </section>
      </main>

      <div className="mobile-app">
        <header className="mobile-topbar">
          <button className="mobile-brand-home" onClick={() => goTo('Landing')} aria-label="Return to landing screen"><Logo compact /></button>
          <div className="mobile-header-actions">
            <div className="mobile-text-links">
              <button onClick={() => goTo('About')}>About</button>
              <button onClick={() => goTo('Consult')}>Consult</button>
            </div>
          </div>
        </header>

        {currentScreen === 'Landing' && (
          <section className="mobile-screen mobile-landing">
            <div className="mobile-status">CHUHAHCYBERS · ENGINEERING & INNOVATION</div>
            <h1>Drive Innovation,<br /><span>Elevate Your Business</span></h1>
            <p>ChuhahCybers provides the engineering and technology solutions you need to thrive in a competitive landscape.</p>
            <div className="mobile-wave" aria-hidden="true"></div>
            <div className="mobile-actions">
              <button onClick={() => goTo('Consult')}>Let’s Get Building <ArrowRight /></button>
              <button onClick={() => goTo('Home')}>Learn More</button>
              <button onClick={installApp}>Install app</button>
            </div>
          </section>
        )}

        {currentScreen === 'Home' && (
          <section className="mobile-screen mobile-home">
            <div className="mobile-status">Engineering Precision. Creative Code.</div>
            <h1><span>ChuhahCybers</span><br />Build Intelligent<br />Systems.</h1>
            <p>Software, computer engineering and creative digital architecture.</p>
            <div className="mobile-chip"><Cpu /></div>
            <div className="mobile-actions">
              <button onClick={() => goTo('Projects')}>Explore Projects <ArrowRight /></button>
              <button onClick={() => goTo('Consult')}>Consult Engineering</button>
            </div>
            <div className="mobile-pillar-grid">
              <button onClick={() => goTo('Services')}><Cpu /><span>Engineering</span></button>
              <button onClick={() => goTo('Services')}><Code2 /><span>Software</span></button>
              <button onClick={() => goTo('Systems')}><BrainCircuit /><span>Intelligence</span></button>
              <button onClick={() => goTo('Studio')}><Bot /><span>Creativity</span></button>
            </div>
            <div className="mobile-home-stats">
              <div><strong>🚀 12+</strong><span>Projects</span></div>
              <div><strong>👥 50+</strong><span>Clients</span></div>
              <div><strong>◉ 99.9%</strong><span>Uptime</span></div>
              <div><strong>★ 5.0</strong><span>Rating</span></div>
            </div>
          </section>
        )}

        {currentScreen === 'Services' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>01 / Capabilities</span><h1>Our Services</h1><p>Engineering solutions for a smarter future.</p></div>
            <div className="mobile-services-split">
              <div className="mobile-service-list" aria-label="Engineering services">
              {services.map(({ icon: Icon, title, text }) => (
                <button className={selectedService === title ? 'selected' : ''} key={title} onClick={() => setSelectedService(title)}>
                  <Icon /><span>{title}</span>
                </button>
              ))}
              </div>
              <ServiceDetailPane service={selectedService} onUnavailable={unavailableDestination} onConsult={() => goTo('Consult')} />
            </div>
          </section>
        )}

        {currentScreen === 'Projects' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>02 / Portfolio</span><h1>Our Projects</h1><p>Innovative solutions. Real-world impact.</p></div>
            <div className="mobile-filter" aria-label="Filter projects">
              {projectCategories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={projectFilter === category ? 'active' : ''}
                  aria-pressed={projectFilter === category}
                  onClick={() => setProjectFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="mobile-project-grid">
              {visibleProjects.map(({ image, title, type }) => (
                <article className="mobile-project-card" key={title}>
                  <img src={`/assets/${image}`} alt={title} />
                  <div><strong>{title}</strong><span>{type}</span></div>
                </article>
              ))}
            </div>
          </section>
        )}

        {currentScreen === 'Systems' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>03 / Live Systems</span><h1>Engineering Systems</h1><p>Interactive system demonstrations.</p></div>
            <div className="tabs mobile-system-tabs" aria-label="System demonstrations">
              {Object.keys(systemDemonstrations).map((system) => (
                <button
                  type="button"
                  key={system}
                  className={activeSystem === system ? 'active' : ''}
                  aria-pressed={activeSystem === system}
                  onClick={() => setActiveSystem(system)}
                >
                  {system}
                </button>
              ))}
            </div>
            <div className="mobile-monitor">
              <div className="mobile-monitor-head"><strong>{selectedDemonstration.title}</strong><span>{selectedDemonstration.status}</span></div>
              <div className="mobile-monitor-stats">
                {selectedDemonstration.metrics.map(({ icon: Icon, value, label }) => (
                  <div key={label}><Icon /><strong>{value}</strong><small>{label}</small></div>
                ))}
              </div>
              <div className="chart"><div className="chart-line"></div></div>
            </div>
          </section>
        )}

        {currentScreen === 'Studio' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>04 / Creative Engineering</span><h1>Our Studio</h1></div>
            <img className="mobile-studio-image" src="/assets/studio.png" alt="Creative engineering studio" />
            <p className="mobile-studio-copy">Where creativity meets technology: research, prototypes, AI and robotics experiments.</p>
            <div className="mobile-card-grid compact">
              <button className="mobile-service-card" onClick={() => visitStudioProjects('AI / ML')}><div><Bot /></div><strong>AI & Robotics</strong></button>
              <button className="mobile-service-card" onClick={() => visitStudioProjects('Embedded')}><div><Cpu /></div><strong>3D Prototyping</strong></button>
            </div>
          </section>
        )}

        {currentScreen === 'About' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>05 / Company</span><h1>About ChuhahCybers</h1></div>
            <div className="mobile-about-visual"><BrainCircuit /></div>
            <p className="mobile-studio-copy">Building smarter, more connected technology through multidisciplinary engineering.</p>
            <div className="mobile-values">
              <div><CheckCircle2 /><span>Engineering Excellence</span></div>
              <div><CheckCircle2 /><span>Creative Innovation</span></div>
              <div><CheckCircle2 /><span>Global Impact</span></div>
            </div>
          </section>
        )}

        {currentScreen === 'Consult' && (
          <section className="mobile-screen mobile-consult">
            <div className="mobile-heading"><span>Start Your Journey</span><h1>Consult Engineering</h1></div>
            {sent ? (
              <div className="success"><CheckCircle2 /><h3>Inquiry received</h3><p>Our engineering team will review your requirements.</p></div>
            ) : (
              <form className="mobile-consult-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                <label>Company or client name *<input required placeholder="Acme Corporation" /></label>
                <label>Email address *<input required type="email" placeholder="you@company.com" /></label>
                <label>Phone number<input placeholder="+1 (555) 123-4567" /></label>
                <label>Service interest *<select required><option value="">Select a service</option><option>Embedded and IoT Systems</option><option>Full-Stack and Cloud</option><option>AI and Neural Systems</option><option>Cybersecurity and Audits</option></select></label>
                <label>Budget range<select><option>Undecided</option><option>$5k – $15k</option><option>$15k – $50k</option><option>$50k+</option></select></label>
                <label>Project description *<textarea required placeholder="Tell us about your project..." /></label>
                <button type="submit">Submit Inquiry <ArrowRight /></button>
              </form>
            )}
          </section>
        )}

        {currentScreen === 'Consult' && !assistantOpen && (
          <button className="mobile-chat-fab" onClick={() => setAssistantOpen(true)} aria-label="Open AI Intake Specialist">
            <MessageCircle />
          </button>
        )}

        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          {[
            ['Home', Cpu],
            ['Services', Code2],
            ['Projects', FolderKanban],
            ['Systems', Radio],
            ['Studio', Bot],
          ].map(([name, Icon]) => (
            <button key={name} className={currentScreen === name ? 'active' : ''} onClick={() => goTo(name)}>
              <Icon /><span>{name}</span>
            </button>
          ))}
        </nav>

        {assistantOpen && (
          <div className="mobile-chat-fullscreen" role="dialog" aria-modal="true" aria-label="AI Intake Specialist">
            <header className="mobile-chat-fullscreen-header">
              <div><Bot /><span><strong>AI Intake Specialist</strong><small>Automated guidance</small></span></div>
              <button onClick={() => setAssistantOpen(false)} aria-label="Close chat"><X /></button>
            </header>
            <div className="mobile-chat-content">
              <p className="assistant-intro">{assistantReply || 'Hi! I can help you choose a service or explain how consultation works.'}</p>
              <div className="mobile-assistant-prompts">
                <button onClick={() => setAssistantReply('We offer software development, computer engineering, IoT, AI, cloud services, cybersecurity and creative technology.')}>What services do you offer?</button>
                <button onClick={() => setAssistantReply('Choose the service that best matches your project, then share your requirements in the Consult form.')}>How do I get started?</button>
              </div>
            </div>
            <form className="mobile-chat-fullscreen-form" onSubmit={(event) => {
              event.preventDefault();
              if (!assistantInput.trim()) return;
              setAssistantReply('Thanks for your question. This automated assistant can guide you to a service; use the Consult form to share project details with the team.');
              setAssistantInput('');
            }}>
              <input aria-label="Ask the AI Intake Specialist" placeholder="Ask about our services..." value={assistantInput} onChange={(event) => setAssistantInput(event.target.value)} />
              <button aria-label="Send message" type="submit"><Send /></button>
            </form>
          </div>
        )}
      </div>

      {(destinationNotice || installNotice) && (
        <div className="site-notice" role="status" onClick={() => { setDestinationNotice(''); setInstallNotice(''); }}>
          {destinationNotice || installNotice}
          <button aria-label="Dismiss message">×</button>
        </div>
      )}

      <footer><Logo compact /><p>Engineering precision. Creative code.</p><span>© 2026 ChuhahCybers</span></footer>
    </>
  );
}

function Admin() {
  const [active, setActive] = useState('Dashboard');
  const items = [
    ['Dashboard', BarChart3], ['Clients', Users], ['Inquiries', Mail], ['Projects', FolderKanban],
    ['Services', Code2], ['Systems', Cpu], ['Content', Building2], ['Analytics', BarChart3],
    ['Team', Users], ['Settings', Settings]
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo compact />
        <nav>{items.map(([name, Icon]) => <button className={active === name ? 'active' : ''} key={name} onClick={() => setActive(name)}><Icon />{name}</button>)}</nav>
        <button className="logout"><LogOut />Logout</button>
      </aside>
      <main className="admin-main">
        <header className="admin-top"><button className="search"><Search />Search anything...</button><button className="icon-button"><Bell /><i>3</i></button><div className="profile"><div>JC</div><p><strong>Jessy Chuhah</strong><small>Administrator</small></p></div></header>
        <div className="admin-content">
          <div className="admin-heading"><div><h1>{active === 'Dashboard' ? 'Welcome back, Jessy!' : active}</h1><p>{active === 'Dashboard' ? "Here's what's happening with ChuhahCybers today." : `Manage ${active.toLowerCase()} across the ChuhahCybers platform.`}</p></div><div className="online"><span></span>System Online</div></div>
          {active === 'Dashboard' ? (
            <>
              <div className="stat-grid">
                <div><Users /><strong>248</strong><span>Total Clients</span></div>
                <div><Mail /><strong>36</strong><span>New Inquiries</span></div>
                <div><FolderKanban /><strong>24</strong><span>Active Projects</span></div>
                <div><Shield /><strong>99.9%</strong><span>System Uptime</span></div>
              </div>
              <div className="admin-panels">
                <div className="panel"><h3>Analytics Overview</h3><div className="large-chart"><span></span><span></span><span></span><span></span></div></div>
                <div className="panel"><h3>Recent Inquiries</h3>{['TechNova Ltd','SmartFarm UG','EduPlus Academy','Global Tech'].map((x,i)=><div className="inquiry-row" key={x}><span>{i+1}</span><b>{x}</b><em>{['New','In Review','Contacted','Approved'][i]}</em></div>)}</div>
              </div>
            </>
          ) : (
            <div className="admin-data-panel">
              <div className="panel-toolbar"><input placeholder={`Search ${active.toLowerCase()}...`} /><button>Add {active.slice(0,-1)}</button></div>
              <div className="data-table"><div className="data-row heading"><b>Name</b><b>Type</b><b>Status</b><b>Action</b></div>{[1,2,3,4,5].map(i=><div className="data-row" key={i}><span>{active} item {i}</span><span>Engineering</span><em>Active</em><button>View</button></div>)}</div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [route] = useState(() => window.location.pathname);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js')
      .catch((error) => console.error('Unable to register the ChuhahCybers service worker.', error));
  }, []);
  return route.startsWith('/admin') ? <Admin /> : <PublicSite />;
}

createRoot(document.getElementById('root')).render(<App />);
