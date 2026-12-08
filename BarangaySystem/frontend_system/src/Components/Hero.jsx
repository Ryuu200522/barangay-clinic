import herobackgroundImage from "../assets/herobackground.jpg";
const Hero = ({ setActiveView }) => {
  return (
    <section
      id="hero"
      className="w-full min-h-screen bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `url(${herobackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="mx-auto flex max-w-6xl min-h-screen flex-col items-center gap-8 px-4 py-16 md:flex-row">
        <div className="flex-1 space-y-4 animate-fadeIn bg-white/70 p-6 rounded-xl shadow-xl md:max-w-xl">
          <h1 className="text-3xl font-bold text-clinicDark md:text-4xl lg:text-5xl">
            Barangay Health Information System
          </h1>
          <p className="text-gray-700 md:text-lg">
            A modern solution for managing health information in barangays.
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setActiveView("workplace")}
              className="inline-flex items-center border border-clinicGreen rounded-full bg-clinicGreen px-6 py-2 text-sm font-semibold text-black shadow-md transition hover:bg-emerald-600"
            >
              View Workplace Tables
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;