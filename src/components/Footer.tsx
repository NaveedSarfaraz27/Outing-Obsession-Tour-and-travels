import React from "react";
import { Link } from "react-router-dom";
import { Compass, Mail, Phone, MapPin, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-ink text-white pt-16 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Column 1 - Brand description */}
          <div className="md:col-span-1">
            <Link to="/" id="footer-logo-link" className="flex items-center space-x-0 mb-4 group">
              <img 
                id="footer-logo-img"
                src="/uploads/small logo.png" 
                alt="Outing Obsession Logo" 
                className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <span id="footer-logo-title" className="text-sm font-bold uppercase tracking-wider text-primary -ml-1">
                Outing Obsession
              </span>
            </Link>
            <p className="text-xs text-white/60 leading-relaxed font-normal">
              Based in Srinagar, Srinagar, Jammu & Kashmir, India, we exclusively coordinate premium journeys across Kashmir Valley and the majestic cold deserts of Ladakh. Local knowledge ensures absolute quality safety.
            </p>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-primary pl-2">
              Explore Our Site
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-white/70 hover:text-primary transition-colors">
                  Home Overview
                </Link>
              </li>
              <li>
                <Link to="/packages" className="text-white/70 hover:text-primary transition-colors">
                  All J&K Travels Packages
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-white/70 hover:text-primary transition-colors">
                  About Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-white/70 hover:text-primary transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-white/70 hover:text-primary transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 - Travel Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-primary pl-2 font-montserrat">
              Travel Styles
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/packages?category=Honeymoon" className="text-white/70 hover:text-primary transition-colors">
                  Kashmir Couples Special
                </Link>
              </li>
              <li>
                <Link to="/packages?category=Adventure" className="text-white/70 hover:text-primary transition-colors">
                  Ladakh Treks & Passes
                </Link>
              </li>
              <li>
                <Link to="/packages?category=Family" className="text-white/70 hover:text-primary transition-colors">
                  Family Leisure Tours
                </Link>
              </li>
              <li>
                <Link to="/packages?category=Pilgrimage" className="text-white/70 hover:text-primary transition-colors">
                  Amarnath Holy Assist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 - Contact Details */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4 border-l-2 border-primary pl-2">
              Srinagar Central Office
            </h3>
            <ul className="space-y-3 text-xs text-white/70">
              <li className="flex items-start">
                <MapPin className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                <span>Lal Chowk, Mubarak Mansion, near clock tower, Srinagar, Jammu & Kashmir, 190001</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                <span>+91 7006755609, +91 8491878196</span>
              </li>
              <li className="flex items-center">
                <Mail className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                <span>booking@outingobsession.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright details */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[10px] text-white/55 uppercase font-medium tracking-widest">
          <p>© 2026 Outing Obsession Tour and Travels. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-4 md:mt-0">
            <span>Specialists in Jammu, Kashmir & Ladakh Tourism</span>
            <Heart className="w-3 h-3 text-accent fill-accent" />
          </div>
        </div>
      </div>
    </footer>
  );
}
