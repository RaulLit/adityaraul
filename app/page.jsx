import AltoScene3D from "./components/AltoScene3D";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import About from "./components/About";
import Photography from "./components/Photography";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      {/* Persistent Full-3D Alto's Adventure Alpine World */}
      <AltoScene3D />

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <Projects />
          <Skills />
          <About />

          {/* Signature editorial shift: 7-blade shutter clears night into Morning Mist Gallery */}
          <div className="m-cover" id="photography">
            <div className="m-cover__under">
              <div className="m-cover__inner">
                <Photography />
              </div>
            </div>

            <section
              id="contact"
              className="m-cover__over contact-cover-over"
              aria-label="Contact and inquiries"
            >
              <Contact />
              <Footer />
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
