import heroImage from "../assets/clinic-hero.jpg";
const Navbar = ({ activeView, setActiveView }) => {
  return (
    <header className="sticky top-0 z-50 bg-white backdrop-blur shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <img
              src={heroImage}
              alt="Medical clinic staff working together"
              className="h-10 w-10 object-cover"
            />
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-clinicGreen"></div>
          <span className="text-lg font-semibold text-clinicDark" text-align="left" item-align="left">
            Barangay Health Center Information
          </span>
        </div>

        <div className="hidden space-x-6 text-sm font-medium md:flex">
          <button
            type="button"
            onClick={() => setActiveView("landing")}
            className={`transition-colors ${
              activeView === "landing"
                ? "text-clinicGreen"
                : "text-gray-700 hover:text-clinicGreen"
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => setActiveView("workplace")}
            className={`transition-colors ${
              activeView === "workplace"
                ? "text-clinicGreen"
                : "text-gray-700 hover:text-clinicGreen"
            }`}
          >
            Workplace
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;