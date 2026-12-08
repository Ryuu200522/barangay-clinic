import {
  FaFacebookF,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Logo & Description */}
          <div>
            <h2 className="text-2xl font-bold text-white">
              Barangay Health Information System
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              Empowering barangay healthcare workers with a secure,
              efficient, and modern digital platform for managing
              patient records, immunization history, and medical
              inventory.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3">
              <li>
                <a href="#Hero" className="hover:text-emerald-400">
                  Home
                </a>
              </li>
              <li>
                <a href="#About" className="hover:text-emerald-400">
                  About
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-emerald-400">
                  Features
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-emerald-400">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Contact Us
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FaMapMarkerAlt className="text-emerald-400" />
                <span>Barangay Health Center</span>
              </div>

              <div className="flex items-center gap-3">
                <FaPhoneAlt className="text-emerald-400" />
                <span>(123) 456-7890</span>
              </div>

              <div className="flex items-center gap-3">
                <FaEnvelope className="text-emerald-400" />
                <span>bhis@email.com</span>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Follow Us
            </h3>

            <p className="mb-5 text-sm text-gray-400">
              Stay updated with the latest announcements and health
              programs.
            </p>

            <div className="flex gap-4">
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 transition hover:bg-emerald-500"
              >
                <FaFacebookF />
              </a>

              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 transition hover:bg-emerald-500"
              >
                <FaEnvelope />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 border-t border-slate-700 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Barangay Health Information System.
          All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}