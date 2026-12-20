import { Link } from 'react-router-dom'
import { ArrowLeft, Route, ShieldCheck } from 'lucide-react'

export default function Privacy() {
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
        <span className="about-eyebrow">YOUR PRIVACY MATTERS</span>
        <h1><ShieldCheck size={34} /> Privacy <span>Policy</span></h1>
        <p>
          This Privacy Policy explains how RouteMatee collects, uses,
          stores and shares information when you use our platform.
        </p>
        <p><strong>Effective date:</strong> 20 December 2026</p>
      </section>

      <section className="about-intro">
        <h2>1. Information We Collect</h2>
        <p>
          Depending on how you use RouteMatee, we may collect the following
          information:
        </p>
        <p><strong>Account information:</strong> Your name, email address,
          mobile number and authentication details when you register or
          sign in using email or Google.</p>
        <p><strong>Journey information:</strong> Pickup and destination
          locations, location coordinates, travel dates, departure times,
          available seats, vehicle type and estimated fare when you publish
          or search for journeys.</p>
        <p><strong>Booking information:</strong> Booking requests, requested
          seats, booking status and related journey details.</p>
        <p><strong>Ratings and reviews:</strong> Ratings and optional written
          reviews submitted after a ride.</p>
        <p><strong>Technical information:</strong> Information that may be
          generated when you access the platform, such as browser, device,
          network and usage information, depending on the services used.</p>

        <h2>2. How We Use Your Information</h2>
        <p>We use information to:</p>
        <ul>
          <li>Create and manage your RouteMatee account.</li>
          <li>Help you find journeys with similar routes.</li>
          <li>Allow users to publish journeys and receive booking requests.</li>
          <li>Display booking status and relevant traveller information.</li>
          <li>Enable ratings and reviews for completed rides.</li>
          <li>Maintain platform security and prevent misuse.</li>
          <li>Improve the performance and functionality of RouteMatee.</li>
          <li>Respond to support requests and communicate important updates.</li>
        </ul>

        <h2>3. When Information Is Shared</h2>
        <p>
          RouteMatee is a ride-sharing connection platform. Some information
          must be shared between travellers for the service to work.
        </p>
        <p>
          Journey listings may display relevant details such as traveller
          name, pickup and destination, travel date, time, available seats
          and estimated fare.
        </p>
        <p>
          When a booking is accepted, the platform may display relevant
          contact information, such as the publisher's phone number and
          email address, to the accepted passenger.
        </p>
        <p>
          We do not intend for booking contact details to be publicly
          displayed in general journey search results.
        </p>
        <p>
          We may also share information with service providers that help
          operate the platform, or where disclosure is required by applicable
          law or necessary to protect users and the platform.
        </p>

        <h2>4. Authentication and Data Storage</h2>
        <p>
          RouteMatee uses Supabase for authentication and profile-related
          database services. Google sign-in is available as an authentication
          option. Information submitted during registration may be stored
          in your account profile.
        </p>
        <p>
          We use hosting and infrastructure providers to operate the website
          and backend services. These providers may process information
          necessary to deliver their services.
        </p>

        <h2>5. Location and Mapping Services</h2>
        <p>
          RouteMatee uses journey location coordinates to help match routes
          and calculate journey paths. The platform currently uses
          OpenStreetMap Nominatim for address lookup and OSRM for route
          calculations.
        </p>
        <p>
          When these features are used, relevant location coordinates may
          be sent to those services. Their own privacy policies and terms
          may also apply.
        </p>

        <h2>6. Data Security</h2>
        <p>
          We use reasonable technical and organisational measures intended
          to protect information against unauthorised access, misuse,
          alteration or disclosure. However, no online platform or method
          of electronic storage can be guaranteed to be completely secure.
        </p>
        <p>
          Users should protect their login credentials and exercise care
          when sharing personal contact information with other travellers.
        </p>

        <h2>7. Data Retention</h2>
        <p>
          Information may be retained for as long as necessary to provide
          the platform, maintain accounts and records, resolve disputes,
          meet legal obligations and protect legitimate interests.
          Actual retention periods may depend on the type of information
          and applicable requirements.
        </p>

        <h2>8. Your Choices and Rights</h2>
        <p>
          Subject to applicable law, you may request access to, correction
          of or deletion of personal information associated with your
          account. You may also raise questions or concerns about how
          your information is handled.
        </p>
        <p>
          Some information may need to be retained where required by law
          or for legitimate operational purposes.
        </p>

        <h2>9. Children's Privacy</h2>
        <p>
          RouteMatee is not intended for individuals who are below the
          minimum age permitted to use the platform under applicable law.
          We do not knowingly seek to collect personal information from
          children in violation of applicable legal requirements.
        </p>

        <h2>10. Third-Party Services</h2>
        <p>
          RouteMatee relies on third-party services for certain functions,
          including authentication, hosting, address lookup and route
          calculation. Those services operate under their own policies.
          We encourage users to review the applicable policies of those
          providers.
        </p>

        <h2>11. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy when our services or legal
          obligations change. Updated versions will be published on this
          page with a revised effective date.
        </p>

        <h2>12. Contact Us</h2>
        <p>
          For privacy-related questions, requests or concerns, please
          contact the RouteMatee team through the contact channel made
          available on our platform.
        </p>
      </section>

      <footer className="about-intro">
        <p>
          By using RouteMatee, you acknowledge that you have read this
          Privacy Policy.
        </p>
        <Link to="/terms" className="about-primary-btn">
          Read Terms & Conditions
        </Link>
      </footer>
    </main>
  )
}