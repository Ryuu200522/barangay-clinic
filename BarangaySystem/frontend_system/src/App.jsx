import { useState } from "react";
import Navbar from "./Components/Navbar";
import Hero from "./Components/Hero";
import About from "./Components/About";
import Workplace from "./Components/Workplace";

import Footer from "./Components/Footer";


function App() {
  const [activeView, setActiveView] = useState("landing"); // "landing" or "workplace"

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Pass view switcher to Navbar so you can change section from top nav */}
      <Navbar activeView={activeView} setActiveView={setActiveView} />

      <main>
        {activeView === "landing" && (
          <>
            <Hero setActiveView={setActiveView} />
            <About/>
            
            
            <Footer/>
          </>
        )}

        {activeView === "workplace" && (
          <>
            {/* Only the workplace dashboard, no hero/about/contact/footer */}
            <Workplace />
          </>
        )}
      </main>
    </div>
  );
}

export default App;