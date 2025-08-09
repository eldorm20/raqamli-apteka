import { PillBottle } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  const quickLinks = [
    { name: "Find Pharmacies", href: "/pharmacies" },
    { name: "Browse Medicines", href: "/medicines" },
    { name: "Track Orders", href: "/orders" },
    { name: "Health Articles", href: "#" },
  ];

  const supportLinks = [
    { name: "Help Center", href: "#" },
    { name: "Contact Us", href: "#" },
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
    { name: "Return Policy", href: "#" },
  ];

  const socialLinks = [
    { name: "Facebook", icon: "fab fa-facebook", href: "#" },
    { name: "Twitter", icon: "fab fa-twitter", href: "#" },
    { name: "Instagram", icon: "fab fa-instagram", href: "#" },
    { name: "LinkedIn", icon: "fab fa-linkedin", href: "#" },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-medical-blue rounded-lg flex items-center justify-center">
                <PillBottle className="text-white text-lg" />
              </div>
              <span className="text-xl font-bold">MediCore</span>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Your trusted digital pharmacy platform, connecting you with licensed pharmacies for safe and reliable medicine delivery.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="text-gray-400 hover:text-medical-blue transition-colors"
                  data-testid={`social-${social.name.toLowerCase()}`}
                >
                  <i className={`${social.icon} text-xl`}></i>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors"
                    data-testid={`footer-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-bold mb-6">Support</h3>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors"
                    data-testid={`support-link-${link.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold mb-6">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <i className="fas fa-map-marker-alt text-medical-blue mt-1"></i>
                <p className="text-gray-400">123 Health Street, Medical District, Tashkent, Uzbekistan</p>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-phone text-medical-blue"></i>
                <p className="text-gray-400">+998 71 123 45 67</p>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-envelope text-medical-blue"></i>
                <p className="text-gray-400">support@medicore.uz</p>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-clock text-medical-blue"></i>
                <p className="text-gray-400">24/7 Customer Support</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            © 2024 MediCore. All rights reserved. Licensed Digital Pharmacy Platform.
          </p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <span className="text-gray-400 text-sm">Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
