
import { Link } from "react-router-dom";

export default function Footer() {
  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Medicines", path: "/medicines" },
    { name: "Doctors", path: "/doctors" },
    { name: "Emergency", path: "/emergency" },
    // { name: "My Orders", path: "/orders" },
  ];

  const supportLinks = [
    { name: "Help Center", path: "/help" },
    { name: "Contact Us", path: "/contact" },
    { name: "Privacy Policy", path: "/privacy" },
    { name: "Terms & Conditions", path: "/terms" },
  ];

  return (
    <footer className="hidden lg:block bg-docmed-page text-docmed-ink">

      {/* TOP CTA */}
      

      {/* MAIN FOOTER */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* BRAND */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-white text-docmed-primary text-2xl font-bold">
                +
              </div>

              <h2 className="text-2xl font-bold tracking-tight">
                DOC<span className="text-docmed-primary">med</span>
              </h2>

            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-docmed-muted">
              Your trusted healthcare partner. Discover medicines,
              connect with experienced doctors and get healthcare
              essentials delivered to your doorstep.
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm text-docmed-muted">
              <span className="text-docmed-primary text-lg">✚</span>
              Healthcare you can trust.
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-base font-bold">
              Quick Links
            </h3>

            <div className="h-1 w-9 bg-docmed-primary rounded-full mt-3 mb-6" />

            <ul className="space-y-4">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-center gap-2 text-sm text-docmed-muted hover:text-docmed-primary transition"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-600 group-hover:bg-docmed-primary transition" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* SUPPORT */}
          <div>
            <h3 className="text-base font-bold">
              Customer Support
            </h3>

            <div className="h-1 w-9 bg-docmed-primary rounded-full mt-3 mb-6" />

            <ul className="space-y-4">
              {supportLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="text-sm text-docmed-muted hover:text-docmed-primary transition"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CONTACT */}
          <div>
            <h3 className="text-base font-bold">
              Get In Touch
            </h3>

            <div className="h-1 w-9 bg-docmed-primary rounded-full mt-3 mb-6" />

            <ul className="space-y-5 text-sm text-docmed-muted">

              <li className="flex items-center gap-3">
                <span className="text-docmed-primary text-lg">@</span>
                <a
                  href="mailto:support@docmed.com"
                  className="hover:text-white transition"
                >
                  support@docmed.com
                </a>
              </li>

              <li className="flex items-center gap-3">
                <span className="text-docmed-primary text-lg">☎</span>
                <a
                  href="tel:+910000000000"
                  className="hover:text-white transition"
                >
                  +91 XXXXX XXXXX
                </a>
              </li>

              <li className="flex items-center gap-3">
                <span className="text-docmed-primary text-lg">⌖</span>
                India
              </li>

            </ul>

            {/* SOCIAL */}
            <div className="mt-7 flex items-center gap-3">

              <a
                href="#"
                aria-label="Facebook"
                className="h-10 w-10 flex items-center justify-center rounded-md bg-docmed-surface-low border border-docmed-line text-docmed-muted hover:bg-docmed-primary hover:text-white transition font-bold"
              >
                f
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="h-10 w-10 flex items-center justify-center rounded-md bg-docmed-surface-low border border-docmed-line text-docmed-muted hover:bg-docmed-primary-hover hover:text-white transition text-xl"
              >
                ◎
              </a>

            </div>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-docmed-line mt-14 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">

          <p className="text-xs text-docmed-muted text-center">
            © {new Date().getFullYear()} DOCmed. All rights reserved.
          </p>

          <p className="text-xs text-docmed-muted flex items-center gap-2">
            Made for better healthcare
            <span className="text-docmed-primary text-base">♥</span>
          </p>

        </div>

      </div>
    </footer>
  );
}
