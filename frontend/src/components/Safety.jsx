import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ShieldCheck, Users, Smartphone,
  MapPin, MessageCircle, Wallet, AlertTriangle, Phone,
  CheckCircle2, Eye, HeartHandshake, Navigation
} from 'lucide-react'

const safetySections = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Before booking a ride',
    description: 'Make informed decisions before agreeing to share a journey.',
    points: [
      'Review the available traveller and journey information.',
      'Confirm pickup, destination, travel date and time.',
      'Discuss the journey details before accepting a request.',
      'Never share passwords, OTPs or sensitive personal information.'
    ]
  },
  {
    number: '02',
    icon: Users,
    title: 'Verify your co-traveller',
    description: 'Take time to understand who you are travelling with.',
    points: [
      'Check available profile information and verification indicators.',
      'Communicate clearly before confirming a shared journey.',
      'Ask questions if any journey detail is unclear.',
      'Do not feel pressured to accept a ride or passenger.'
    ]
  },
  {
    number: '03',
    icon: Smartphone,
    title: 'Share your journey details',
    description: 'Keep someone you trust informed about your travel plans.',
    points: [
      'Share the traveller and vehicle details when available.',
      'Send your pickup point, destination and expected arrival time.',
      'Consider sharing your live location with a trusted contact.',
      'Inform them when you reach your destination safely.'
    ]
  },
  {
    number: '04',
    icon: MapPin,
    title: 'Choose safe pickup points',
    description: 'Your pickup and drop-off locations matter.',
    points: [
      'Prefer public, well-lit and familiar locations.',
      'Avoid isolated places, especially late at night.',
      'Confirm the vehicle and meeting point before getting in.',
      'Do not enter a vehicle if its details do not match what was agreed.'
    ]
  },
  {
    number: '05',
    icon: Navigation,
    title: 'During the journey',
    description: 'Stay aware and communicate throughout your trip.',
    points: [
      'Keep your phone charged and accessible.',
      'Follow your planned route where practical.',
      'Avoid sharing unnecessary personal or financial information.',
      'If you feel uncomfortable, ask to stop at a safe public location.',
      'Never continue a journey if you feel seriously threatened.'
    ]
  },
  {
    number: '06',
    icon: Wallet,
    title: 'Payment and fare transparency',
    description: 'Discuss expenses clearly before starting the journey.',
    points: [
      'Agree on the fare-sharing arrangement in advance.',
      'Clarify tolls, parking fees and other additional expenses.',
      'Use payment methods you are comfortable with.',
      'Never share banking passwords, UPI PINs or OTPs.',
      'Keep a record of agreed payments when necessary.'
    ]
  },
  {
    number: '07',
    icon: AlertTriangle,
    title: 'Emergency precautions',
    description: 'Know what to do if something unexpected happens.',
    points: [
      'In India, call 112 for immediate emergency assistance.',
      'Move towards a safe, public place if you feel threatened.',
      'Contact a trusted friend or family member.',
      'Share your location with someone who can help.',
      'Do not hesitate to leave an unsafe situation when possible.',
      'Preserve relevant details if you need to report an incident.'
    ]
  },
  {
    number: '08',
    icon: MessageCircle,
    title: 'Report suspicious behaviour',
    description: 'Help build a more responsible travel community.',
    points: [
      'Report suspicious profiles or inappropriate behaviour.',
      'Share accurate feedback after completing a journey.',
      'Keep relevant messages or other information about an incident.',
      'For immediate danger, contact emergency services directly rather than waiting for a platform response.'
    ]
  }
]

export default function Safety() {
  return (
    <main className="safety-page">

      {/* HEADER */}
      <header className="about-nav">
        <div className="about-nav-inner">
          <Link to="/" className="about-logo">
            <span className="about-logo-mark">
              <Navigation size={23} />
            </span>
            <span>
              Route<span>Matee</span>
              <small>SAME ROUTE. SAME RIDE. HALF THE FARE.</small>
            </span>
          </Link>

          <Link to="/" className="about-back">
            <ArrowLeft size={17} />
            Back to Home
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="safety-hero">
        <div className="safety-hero-content">
          <div className="about-eyebrow">
            <ShieldCheck size={16} />
            TRUST COMES FIRST
          </div>

          <h1>
            Good journeys start with
            <span> feeling safe.</span>
          </h1>

          <p>
            Shared travel works best when everyone feels informed,
            respected and comfortable. Explore our safety guidelines
            before connecting with fellow travellers.
          </p>

          <a href="#safety-guidelines" className="safety-hero-button">
            Explore safety guidelines <ArrowRight size={18} />
          </a>
        </div>

        <div className="safety-hero-visual">
          <div className="safety-visual-circle">
            <ShieldCheck size={100} strokeWidth={1.2} />
            <span className="safety-visual-check">
              <CheckCircle2 size={30} />
            </span>
          </div>
          <div className="safety-visual-note">
            <HeartHandshake size={20} />
            <span>
              <b>Travel responsibly</b>
              <small>Look out for one another.</small>
            </span>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="safety-intro">
        <div className="about-eyebrow">OUR COMMITMENT</div>
        <h2>Safety is a shared responsibility.</h2>
        <p>
          RouteMatee helps connect people travelling in similar directions.
          Every traveller plays an important role in making shared journeys
          respectful and responsible. These guidelines can help you make
          better decisions before and during a trip.
        </p>
      </section>

      {/* SAFETY GUIDELINES */}
      <section className="safety-guidelines" id="safety-guidelines">
        <div className="safety-section-heading">
          <div className="about-eyebrow">TRAVEL SMARTER</div>
          <h2>Your safety checklist</h2>
          <p>Eight important things to keep in mind when sharing a ride.</p>
        </div>

        <div className="safety-guideline-grid">
          {safetySections.map((section) => {
            const Icon = section.icon

            return (
              <article className="safety-guideline-card" key={section.number}>
                <div className="safety-card-top">
                  <span className="safety-card-number">{section.number}</span>
                  <span className="safety-card-icon">
                    <Icon size={23} />
                  </span>
                </div>

                <h3>{section.title}</h3>
                <p className="safety-card-description">
                  {section.description}
                </p>

                <ul>
                  {section.points.map((point, index) => (
                    <li key={index}>
                      <CheckCircle2 size={16} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </section>

      {/* EMERGENCY */}
      <section className="safety-emergency">
        <div className="safety-emergency-icon">
          <Phone size={30} />
        </div>

        <div className="safety-emergency-copy">
          <div className="about-eyebrow">NEED IMMEDIATE HELP?</div>
          <h2>Your safety comes first.</h2>
          <p>
            If you are in immediate danger in India, contact emergency
            services by calling 112. Move to a safe public place and
            contact someone you trust whenever possible.
          </p>
        </div>

        <a href="tel:112" className="safety-emergency-button">
          Call 112 <ArrowUpRight size={18} />
        </a>
      </section>

      {/* IMPORTANT DISCLAIMER */}
      <section className="safety-disclaimer">
        <AlertTriangle size={22} />
        <div>
          <h3>An important note about RouteMatee</h3>
          <p>
            RouteMatee is an independent passenger-matching platform.
            It helps travellers discover and connect with people travelling
            in similar directions. Users independently coordinate their
            transport arrangements. RouteMatee is not an emergency response
            service and does not guarantee the identity, conduct or safety
            of other travellers. Always use your judgement and contact
            appropriate authorities in an emergency.
          </p>
        </div>
      </section>

      {/* CLOSING */}
      <section className="safety-closing">
        <div className="about-eyebrow">BETTER JOURNEYS BEGIN WITH CARE</div>
        <h2>Look out for yourself. Look out for others.</h2>
        <p>
          A responsible travel community starts with every one of us.
          Travel together, communicate clearly and make thoughtful choices.
        </p>
        <Link to="/" className="safety-closing-button">
          Back to RouteMatee <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="about-footer">
        <Link to="/" className="about-logo">
          <span className="about-logo-mark">
            <Navigation size={21} />
          </span>
          <span>
            Route<span>Matee</span>
            <small>SAME ROUTE. SAME RIDE. HALF THE FARE.</small>
          </span>
        </Link>

        <p>Travel Together. Share the Journey. Split the Fare.</p>
        <span>© {new Date().getFullYear()} RouteMatee. All rights reserved.</span>
      </footer>

    </main>
  )
}

