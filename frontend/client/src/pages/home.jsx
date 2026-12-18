
import { Link } from "react-router-dom";
import "../App.css";
import Logout from "../components/Logout";
import UserInfo from "../components/UserInfo";

function Home() {
  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token);

  return (
    <div className="home">

      {/* NAVBAR */}
    <nav className="navbar-new">
  <div className="navbar-inner">

    <Link to="/" className="brand-new">
      Skill<span>Sync</span>
    </Link>

    <div className="nav-center">
      <Link to="/">Home</Link>
      <a href="#features">Features</a>
      <a href="#how-it-works">How It Works</a>
    </div>

    <div className="nav-right">
      {localStorage.getItem("token") ? (
        <>
          <Link to="/discover">Discover</Link>
          <Link to="/connections">Connections</Link>
          <Link to="/chat">Messages</Link>
          <Link to="/profile">My Profile</Link>
          <Logout />
        </>
      ) : (
        <>
          <Link to="/login" className="login-new">Login</Link>
          <Link to="/signup" className="signup-new">Sign Up</Link>
        </>
      )}
    </div>

  </div>
</nav>

      {/* HERO SECTION */}
      <section className="landing-hero">
        <div className="hero-container">

          <div className="hero-left">

            <div className="hero-tag">
              ✨ YOUR STUDENT COMMUNITY
            </div>

            <h1>
              Great things happen
              <span> when students connect.</span>
            </h1>

            <p>
              Find like-minded students, discover learning
              partners, build amazing projects and create
              your own opportunities with SkillSync.
            </p>

            <div className="hero-buttons">

              <Link
                to={isLoggedIn ? "/discover" : "/signup"}
                className="hero-primary-btn"
              >
                {isLoggedIn ? "Discover Students" : "Get Started"}
                <span> →</span>
              </Link>

              <a
                href="#how-it-works"
                className="hero-secondary-btn"
              >
                Explore More
              </a>

            </div>

            <div className="hero-trust">
              <span>✓ Find your people</span>
              <span>✓ Build together</span>
              <span>✓ Grow together</span>
            </div>

          </div>

          <div className="hero-right">
            <div className="hero-visual">
              <div className="visual-card visual-card-top">
                <span>💻</span>
                <div>
                  <strong>Build Projects</strong>
                  <small>Turn ideas into reality</small>
                </div>
              </div>

              <div className="visual-main">
                <div className="visual-icon">🤝</div>
                <h2>Find your people.</h2>
                <p>
                  Connect with students who share your passion.
                </p>

                <div className="visual-tags">
                  <span>React</span>
                  <span>Java</span>
                  <span>AI/ML</span>
                  <span>DSA</span>
                </div>
              </div>

              <div className="visual-card visual-card-bottom">
                <span>🚀</span>
                <div>
                  <strong>Grow Together</strong>
                  <small>Learn something new</small>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="landing-features" id="features">

        <div className="landing-section-heading">
          <span>WHAT YOU CAN DO</span>
          <h2>Everything you need to grow</h2>
          <p>
            Your skills are valuable. Find people who can
            help you take them further.
          </p>
        </div>

        <div className="landing-feature-grid">

          <div className="landing-feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Find Learning Partners</h3>
            <p>
              Find students learning the same technologies
              and stay motivated together.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">🤝</div>
            <h3>Build Projects Together</h3>
            <p>
              Meet teammates with complementary skills
              and turn your ideas into real projects.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">🧠</div>
            <h3>Practice DSA Together</h3>
            <p>
              Find coding partners, discuss solutions
              and prepare for technical interviews.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Find Hackathon Teammates</h3>
            <p>
              Discover students with the skills you need
              to build a strong hackathon team.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">💬</div>
            <h3>Real-time Chat</h3>
            <p>
              Connect with accepted students and
              communicate directly.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="feature-icon">🌱</div>
            <h3>Grow Your Network</h3>
            <p>
              Meet new people, exchange knowledge
              and discover new opportunities.
            </p>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="landing-how" id="how-it-works">

        <div className="landing-section-heading">
          <span>GETTING STARTED</span>
          <h2>Three simple steps</h2>
          <p>
            Start connecting with your future teammates.
          </p>
        </div>

        <div className="landing-steps">

          <div className="landing-step">
            <div className="step-number">01</div>
            <h3>Create Your Profile</h3>
            <p>
              Add your skills, interests, college
              and collaboration goals.
            </p>
          </div>

          <div className="landing-step">
            <div className="step-number">02</div>
            <h3>Discover Students</h3>
            <p>
              Explore students with similar skills
              and interests.
            </p>
          </div>

          <div className="landing-step">
            <div className="step-number">03</div>
            <h3>Connect & Collaborate</h3>
            <p>
              Send requests, start conversations
              and build something amazing.
            </p>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="landing-cta">

        <h2>
          Don't build your future alone.
        </h2>

        <p>
          Find your community. Share your ideas.
          Build something extraordinary.
        </p>

        <Link
          to={isLoggedIn ? "/discover" : "/signup"}
          className="cta-link"
        >
          {isLoggedIn ? "Find Students" : "Join SkillSync"} →
        </Link>

      </section>

      {/* FOOTER */}
      <footer className="landing-footer">

        <div>
          <Link to="/" className="landing-logo">
            Skill<span>Sync</span>
          </Link>
          <p>Connect. Learn. Build. Grow.</p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign Up</Link>
          <Link to="/discover">Discover</Link>
        </div>

        <p className="footer-copyright">
          © 2026 SkillSync. All rights reserved.
        </p>

      </footer>

    </div>
  );
}

export default Home;
