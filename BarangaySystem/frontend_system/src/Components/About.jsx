export default function About() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="rounded-3xl bg-white p-10 shadow-xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            
            {/* Left Content */}
            <div>
              <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
                About the System
              </span>

              <h2 className="mt-6 text-4xl font-bold text-slate-800">
                Barangay Health Information System
              </h2>

              <p className="mt-6 text-lg leading-8 text-slate-600">
                The Barangay Health Information System (BHIS) is a web-based
                platform designed to improve healthcare services by providing
                an organized and secure way to manage patient information,
                immunization records, and medical inventory.
              </p>

              <p className="mt-4 text-lg leading-8 text-slate-600">
                Built for healthcare workers, the system reduces paperwork,
                improves data accuracy, enables faster access to patient
                records, and supports better decision-making through
                real-time information. Its responsive design ensures smooth
                use across desktop, tablet, and mobile devices.
              </p>
            </div>

            {/* Right Side */}
            <div className="grid gap-5">
              <div className="rounded-2xl bg-emerald-50 p-6">
                <h3 className="text-xl font-semibold text-emerald-700">
                  Secure Patient Records
                </h3>
                <p className="mt-2 text-slate-600">
                  Safely store and retrieve patient information with
                  accurate and centralized records.
                </p>
              </div>

              <div className="rounded-2xl bg-cyan-50 p-6">
                <h3 className="text-xl font-semibold text-cyan-700">
                  Immunization Tracking
                </h3>
                <p className="mt-2 text-slate-600">
                  Monitor vaccine schedules, doses, and immunization
                  history for every resident.
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50 p-6">
                <h3 className="text-xl font-semibold text-orange-700">
                  Inventory Management
                </h3>
                <p className="mt-2 text-slate-600">
                  Track medicines, vaccines, and supplies with real-time
                  stock updates and expiration monitoring.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}