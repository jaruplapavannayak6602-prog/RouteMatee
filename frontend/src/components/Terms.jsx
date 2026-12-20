import { Link } from 'react-router-dom'
import { ArrowLeft, Route, FileText } from 'lucide-react'

export default function Terms() {
  return (
    <main className="about-page">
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

      <section className="about-intro">
        <span className="about-eyebrow">PLEASE READ CAREFULLY</span>
        <h1><FileText size={34} /> Terms & <span>Conditions</span></h1>
        <p>
          These Terms & Conditions govern your access to and use of
          RouteMatee. By creating an account or using our platform,
          you agree to these terms.
        </p>
        <p><strong>Effective date:</strong> 20 December 2026</p>
      </section>

      <section className="about-intro">
        <h2>1. About RouteMatee</h2>
        <p>
          RouteMatee is a route-sharing platform designed to connect
          people travelling in the same or similar direction. It helps
          users discover potential travel companions, publish journeys,
          request available seats and coordinate shared travel expenses.
        </p>
        <p>
          RouteMatee is a connection and coordination platform. It is
          not a taxi operator, transport provider, travel agency or
          emergency response service.
        </p>

        <h2>2. Eligibility and Account Registration</h2>
        <p>
          You must be legally eligible to use the platform under
          applicable laws. When creating an account, you agree to
          provide accurate, complete and current information.
        </p>
        <p>
          You are responsible for maintaining the confidentiality
          of your account credentials and for activity conducted
          through your account.
        </p>
        <p>
          You must not impersonate another person or create an account
          using false or misleading information.
        </p>

        <h2>3. How the Platform Works</h2>
        <p>
          Users may search for journeys or publish their own journeys.
          RouteMatee may display potential matches based on route,
          location, date, time and seat availability.
        </p>
        <p>
          A booking request does not automatically confirm a ride.
          The journey publisher may accept or reject a request.
          Users should coordinate and confirm travel arrangements
          with each other before travelling.
        </p>
        <p>
          RouteMatee does not guarantee that a matching journey,
          passenger or publisher will always be available.
        </p>

        <h2>4. User Responsibilities</h2>
        <p>When using RouteMatee, you agree to:</p>
        <ul>
          <li>Provide truthful account and journey information.</li>
          <li>Publish only journeys you genuinely intend to undertake.</li>
          <li>Keep your journey details and availability updated.</li>
          <li>Communicate respectfully with other users.</li>
          <li>Respect other travellers' privacy and personal boundaries.</li>
          <li>Follow applicable traffic, transport and safety laws.</li>
          <li>Use the platform only for lawful purposes.</li>
          <li>Not misuse, disrupt or attempt to compromise the platform.</li>
        </ul>

        <h2>5. Shared Travel Expenses</h2>
        <p>
          RouteMatee is designed to help travellers coordinate and
          share journey expenses. Any estimated fare displayed on
          the platform is informational and should be discussed
          and agreed upon directly by the travellers.
        </p>
        <p>
          RouteMatee does not currently process ride payments or
          guarantee the accuracy of fare estimates. Users are
          responsible for agreeing on any expense-sharing arrangement
          before beginning a journey.
        </p>

        <h2>6. Safety and Personal Responsibility</h2>
        <p>
          Users are responsible for making their own decisions about
          whom they travel with. Before accepting or joining a ride,
          verify relevant details and use reasonable precautions.
        </p>
        <p>
          RouteMatee does not independently guarantee the identity,
          background, driving ability, vehicle condition or conduct
          of every user.
        </p>
        <p>
          Please read our <Link to="/safety">Safety Guidelines</Link>
          {' '}before using the platform.
        </p>
        <p>
          In an emergency, contact the appropriate local emergency
          services.
        </p>

        <h2>7. Bookings and Cancellations</h2>
        <p>
          Booking requests are subject to acceptance by the journey
          publisher. Users should communicate promptly if their plans
          change and inform the other traveller if they can no longer
          participate in an agreed journey.
        </p>
        <p>
          RouteMatee does not guarantee that another user will honour
          a booking request or agreed travel arrangement.
        </p>

        <h2>8. Ratings and Reviews</h2>
        <p>
          Where available, users may submit ratings and reviews after
          a ride. Reviews must be honest, relevant and respectful.
        </p>
        <p>
          You must not post abusive, threatening, misleading,
          discriminatory or unlawful content.
        </p>
        <p>
          RouteMatee may take action on content that violates these
          terms or applicable law.
        </p>

        <h2>9. Prohibited Activities</h2>
        <p>You must not:</p>
        <ul>
          <li>Use RouteMatee for illegal activities.</li>
          <li>Harass, threaten, discriminate against or harm others.</li>
          <li>Post fake journeys or misleading information.</li>
          <li>Attempt to access another user's account without permission.</li>
          <li>Scrape, copy or misuse platform data without authorisation.</li>
          <li>Introduce malicious software or interfere with platform operations.</li>
          <li>Use the platform to spam, scam or defraud other users.</li>
        </ul>

        <h2>10. Third-Party Services</h2>
        <p>
          RouteMatee may rely on third-party services for authentication,
          hosting, address lookup and route calculations. Your use of
          those services may be subject to their respective terms and
          privacy policies.
        </p>

        <h2>11. Platform Availability</h2>
        <p>
          We aim to keep RouteMatee available and functioning properly,
          but we do not guarantee uninterrupted, error-free or continuous
          access. Features may be modified, suspended or discontinued
          as the platform develops.
        </p>

        <h2>12. Limitation of Responsibility</h2>
        <p>
          To the extent permitted by applicable law, RouteMatee is not
          responsible for disputes, injuries, losses, delays, cancellations,
          misconduct or damages arising from arrangements or interactions
          between users.
        </p>
        <p>
          Users independently decide whether to participate in a journey
          and are responsible for their own conduct and travel decisions.
        </p>
        <p>
          Nothing in these terms excludes liability that cannot legally
          be excluded under applicable law.
        </p>

        <h2>13. Account Suspension or Termination</h2>
        <p>
          We may restrict, suspend or terminate access to RouteMatee
          where we reasonably believe that a user has violated these
          terms, misused the platform, created a safety concern or
          acted unlawfully.
        </p>

        <h2>14. Changes to These Terms</h2>
        <p>
          We may update these Terms & Conditions as RouteMatee evolves
          or when legal requirements change. Updated terms will be
          published on this page with a revised effective date.
        </p>

        <h2>15. Governing Law</h2>
        <p>
          These terms are governed by the laws of India, subject to
          applicable legal requirements and the jurisdiction of
          competent courts.
        </p>

        <h2>16. Contact</h2>
        <p>
          If you have questions about these terms, please contact
          the RouteMatee team through the contact channel made
          available on our platform.
        </p>
      </section>

      <footer className="about-intro">
        <p>
          Thank you for being part of RouteMatee. Travel responsibly
          and respect your fellow travellers.
        </p>
        <Link to="/privacy" className="about-primary-btn">
          Read Privacy Policy
        </Link>
      </footer>
    </main>
  )
}