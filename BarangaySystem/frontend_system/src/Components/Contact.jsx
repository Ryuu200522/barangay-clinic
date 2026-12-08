export default function HealthcareTeam() {
  const nurses = [
    {
      name: "Nurse Maria Santos",
      position: "Barangay Nurse",
      image: "/images/nurse1.jpg",
      description:
        "Provides primary healthcare services, patient consultations, and health education to the community.",
    },
    {
      name: "Nurse Ana Cruz",
      position: "Immunization Coordinator",
      image: "/images/nurse2.jpg",
      description:
        "Oversees vaccination programs, child immunization schedules, and preventive healthcare initiatives.",
    },
    {
      name: "Nurse John Reyes",
      position: "Community Health Nurse",
      image: "/images/nurse3.jpg",
      description:
        "Supports home visits, maternal and child healthcare, and community outreach programs.",
    },
  ];

  return (
    <section className="bg-slate-50 py-20" id="team">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-14 text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            Our Healthcare Team
          </span>

          <h2 className="mt-5 text-4xl font-bold text-slate-800">
            Meet Our Barangay Nurses
          </h2>

          <p className="mx-auto mt-4 max-w-3xl text-lg text-slate-600">
            Our dedicated healthcare professionals are committed to providing
            quality medical services, promoting wellness, and ensuring the
            health and safety of every resident in the community.
          </p>
        </div>

        {/* Nurse Cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {nurses.map((nurse, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl bg-white shadow-lg transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
              <img
                src={nurse.image}
                alt={nurse.name}
                className="h-80 w-full object-cover"
              />

              <div className="p-6 text-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  {nurse.name}
                </h3>

                <p className="mt-2 font-semibold text-emerald-600">
                  {nurse.position}
                </p>

                <p className="mt-4 leading-7 text-slate-600">
                  {nurse.description}
                </p>

                <button className="mt-6 rounded-xl bg-emerald-600 px-5 py-2 font-medium text-white transition hover:bg-emerald-700">
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}