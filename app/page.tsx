import Hero from "@/components/hero";
import Work from "@/components/work";
import SetsSection from "@/components/sets-section";
import { SETS } from "@/lib/sets";

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <main id="main">
        <Hero />
        <Work />
        {SETS.length > 0 && <SetsSection sets={SETS} />}
        <section id="about" className="section" aria-labelledby="about-heading">
          <h2 id="about-heading">About</h2>
          <div>
            <p>
              I’m a computer engineering student at McGill in Montréal. I
              studied math and computer science at Dawson College. I work as a
              Specialist at Apple.
            </p>
            <p>
              I also DJ. You can find me on{" "}
              <a href="https://www.instagram.com/domenico.valentino27/">
                Instagram ↗
              </a>
              .
            </p>
            <div className="links">
              <a href="/cv/Domenico_Valentino_Software_CV.pdf">Software CV ↓</a>
              <a href="/cv/Domenico_Valentino_Embedded_Robotics_CV.pdf">
                Embedded &amp; robotics CV ↓
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="contact-links">
          <a href="mailto:domenico2727@icloud.com">domenico2727@icloud.com</a>
          <div className="links">
            <a href="https://github.com/domilx">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/domenico-valentino-686454305/">
              LinkedIn ↗
            </a>
            <a href="#top">Top ↑</a>
          </div>
        </div>
        <div className="landing" aria-hidden="true" />
      </footer>
    </>
  );
}
