import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, MapPin,
  Route, Users, Wallet, ShieldCheck, Compass,
  CarFront, CheckCircle2
} from 'lucide-react'

export default function About() {
  return (
    <main className="about-page">

      {/* NAVIGATION */}
      <header className="about-nav">
        <Link to="/" className="about-logo">
          <span className="about-logo-icon"><Route size={23} /></span>
          <span>Route<span>Matee</span></span>
        </Link>

        <Link to="/" className="about-back">
          <ArrowLeft size={17} />
          Back to Home
        </Link>
      </header>

      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-eyebrow">GET TO KNOW US</span>

          <h1>
            Travel Together.<br />
            <span>Share the Journey.</span><br />
            Split the Fare.
          </h1>

          <p>
            A smarter way to travel. Connect with people heading in your
            direction, share your ride and make every journey more affordable.
          </p>

          <Link to="/" className="about-primary-btn">
            Start Your Journey <ArrowUpRight size={19} />
          </Link>
        </div>

        <div className="about-hero-visual">
          <div className="about-visual-circle">
            <div className="about-visual-icon"><CarFront size={66} /></div>
            <div className="about-route-line"></div>
            <div className="about-route-point"><MapPin size={22} /></div>
            <div className="about-floating-card">
              <Users size={20} />
              <span>Better journeys, together.</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="about-intro">
        <span className="about-eyebrow">ABOUT ROUTEMATEE</span>
        <h2>Travel doesn't have to be <span>expensive or lonely.</span></h2>
        <p>
          RouteMatee is a route-sharing platform that connects people
          travelling in the same direction. Whether it's an airport transfer,
          daily commute, city travel or a planned journey, we help travellers
          find others with similar routes, share rides and split travel costs.
          Our goal is to make travel more affordable, convenient and connected.
        </p>
      </section>

      {/* OUR STORY */}
      <section className="about-story">
        <div className="about-story-visual">
          <div className="about-story-card">
            <Route size={42} />
            <h3>One Route.</h3>
            <h3 className="about-lime-text">Shared Possibilities.</h3>
            <p>Making every journey count.</p>
          </div>
        </div>

        <div className="about-story-content">
          <span className="about-eyebrow">OUR STORY</span>
          <h2>A simple idea.<br /><span>A better way to travel.</span></h2>
          <p>
            Every day, countless people travel along similar routes, often
            paying for separate rides even when they could share the journey.
          </p>
          <p>
            We imagined a platform that could bring these travellers together.
            That's how RouteMatee began — with the idea of turning individual
            journeys into shared experiences while helping people reduce
            travel expenses.
          </p>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="about-what">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHAT WE DO</span>
          <h2>Making shared travel <span>simple.</span></h2>
          <p>
            RouteMatee helps travellers discover ride-sharing opportunities
            based on where they are going.
          </p>
        </div>

        <div className="about-feature-grid">
          <article className="about-feature-card">
            <div className="about-feature-icon"><MapPin /></div>
            <h3>Route-Based Matching</h3>
            <p>Find people travelling along the same or a similar route.</p>
          </article>

          <article className="about-feature-card">
            <div className="about-feature-icon"><Users /></div>
            <h3>Connect with Travellers</h3>
            <p>Discover suitable travel opportunities and connect with others.</p>
          </article>

          <article className="about-feature-card">
            <div className="about-feature-icon"><CarFront /></div>
            <h3>Offer or Find a Ride</h3>
            <p>Find available seats or offer seats on your planned journey.</p>
          </article>

          <article className="about-feature-card">
            <div className="about-feature-icon"><Wallet /></div>
            <h3>Share Expenses</h3>
            <p>Coordinate your journey and split travel costs together.</p>
          </article>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="about-how">
        <div className="about-section-heading">
          <span className="about-eyebrow">HOW ROUTEMATEE WORKS</span>
          <h2>Four steps. <span>One shared journey.</span></h2>
        </div>

        <div className="about-steps">
          <article className="about-step">
            <span className="about-step-number">01</span>
            <MapPin size={29} />
            <h3>Choose Your Journey</h3>
            <p>Enter your pickup location, destination and travel details.</p>
          </article>

          <article className="about-step">
            <span className="about-step-number">02</span>
            <Route size={29} />
            <h3>Find Matching Routes</h3>
            <p>Discover travellers heading in the same direction.</p>
          </article>

          <article className="about-step">
            <span className="about-step-number">03</span>
            <Users size={29} />
            <h3>Connect & Request</h3>
            <p>Connect with suitable travellers and send a ride request.</p>
          </article>

          <article className="about-step">
            <span className="about-step-number">04</span>
            <CarFront size={29} />
            <h3>Share the Journey</h3>
            <p>After acceptance, coordinate your ride and share expenses.</p>
          </article>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="about-purpose">
        <article className="about-purpose-card">
          <div className="about-purpose-icon"><Compass size={30} /></div>
          <span className="about-eyebrow">OUR MISSION</span>
          <h2>Making shared travel accessible to everyone.</h2>
          <p>
            Our mission is to make everyday travel more affordable and
            convenient by connecting people with similar routes, reducing
            individual travel expenses and making better use of available seats.
          </p>
        </article>

        <article className="about-purpose-card about-vision">
          <div className="about-purpose-icon"><ArrowUpRight size={30} /></div>
          <span className="about-eyebrow">OUR VISION</span>
          <h2>A world where no journey needs to be travelled alone.</h2>
          <p>
            We envision a connected travel community where people heading
            in similar directions can easily discover each other through a
            trusted route-sharing platform.
          </p>
        </article>
      </section>

      {/* WHY ROUTEMATEE */}
      <section className="about-why">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHY ROUTEMATEE</span>
          <h2>More than a ride. <span>A smarter journey.</span></h2>
        </div>

        <div className="about-benefits">
          {[
            'Affordable travel through shared expenses',
            'Smart matching based on travel routes',
            'Convenient ways to find or offer a ride',
            'Better utilisation of available seats',
            'More connected travel experiences'
          ].map((benefit, index) => (
            <div className="about-benefit" key={index}>
              <CheckCircle2 size={21} />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="about-cta">
        <span className="about-eyebrow">YOUR NEXT JOURNEY STARTS HERE</span>
        <h2>Travel Together.<br /><span>Save Together.</span></h2>
        <p>
          Every journey has the potential to become a shared journey.
          With RouteMatee, finding people travelling your way becomes easier.
        </p>

        <Link to="/" className="about-primary-btn">
          Start Your Journey <ArrowRight size={19} />
        </Link>

        <div className="about-cta-tagline">
          Same Route. Same Ride. Half the Fare.
        </div>
      </section>

      {/* FOOTER */}
      <footer className="about-footer">
        <Link to="/" className="about-logo">
          <span className="about-logo-icon"><Route size={21} /></span>
          <span>Route<span>Matee</span></span>
        </Link>
        <p>Travel Together. Share the Journey. Split the Fare.</p>
        <Link to="/">Back to Home <ArrowUpRight size={15} /></Link>
      </footer>

    </main>
  )
}
