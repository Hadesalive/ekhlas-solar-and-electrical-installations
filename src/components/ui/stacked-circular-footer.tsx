"use client";

import { Facebook, Twitter, Instagram, LinkedIn, Phone, Email, LocationOn, Schedule } from "@mui/icons-material"

export function Footer() {
  return (
    <footer className="bg-black text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-16 mb-12 sm:mb-16">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <h3 className="text-2xl sm:text-3xl font-light text-white mb-6 sm:mb-8">
              UPS Systems <span className="text-orange-400">Rescue</span>
            </h3>
            <p className="text-white/70 text-sm sm:text-base leading-relaxed font-light mb-6 sm:mb-8 max-w-md">
              Leading solar energy solutions with over 25 years of experience. 
              Making solar energy accessible to every homeowner while providing exceptional service.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center hover:bg-orange-500 transition-colors duration-300">
                <Facebook className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </a>
              <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center hover:bg-orange-500 transition-colors duration-300">
                <Twitter className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </a>
              <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center hover:bg-orange-500 transition-colors duration-300">
                <Instagram className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </a>
              <a href="#" className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center hover:bg-orange-500 transition-colors duration-300">
                <LinkedIn className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg sm:text-xl font-medium text-white mb-6 sm:mb-8">Services</h4>
            <ul className="space-y-3 sm:space-y-4">
              <li>
                <a href="#services" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Solar Installation
                </a>
              </li>
              <li>
                <a href="#services" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Maintenance & Repair
                </a>
              </li>
              <li>
                <a href="#services" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Consultation & Design
                </a>
              </li>
              <li>
                <a href="#services" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Emergency Service
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-lg sm:text-xl font-medium text-white mb-6 sm:mb-8">Company</h4>
            <ul className="space-y-3 sm:space-y-4">
              <li>
                <a href="#about" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  About Us
                </a>
              </li>
              <li>
                <a href="#portfolio" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Portfolio
                </a>
              </li>
              <li>
                <a href="/shop" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Shop
                </a>
              </li>
              <li>
                <a href="#contact" className="text-white/70 hover:text-orange-400 transition-colors duration-300 text-sm sm:text-base font-light">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-12 sm:mb-16 pt-8 sm:pt-12 border-t border-white/10">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
              <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-medium text-white">Phone</div>
              <div className="text-xs sm:text-sm text-white/70">+232 74 762 243</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
              <Email className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-medium text-white">Email</div>
              <div className="text-xs sm:text-sm text-white/70">info@upssystemsrescue.com</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
              <LocationOn className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-medium text-white">Address</div>
              <div className="text-xs sm:text-sm text-white/70">3 Benjamin Lane</div>
              <div className="text-xs sm:text-sm text-white/70">Freetown, Sierra Leone</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
              <Schedule className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-medium text-white">Hours</div>
              <div className="text-xs sm:text-sm text-white/70">Mon-Fri: 8AM-6PM</div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 sm:pt-12 border-t border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6">
            <div className="text-sm sm:text-base text-white/60 font-light">
              © 2024 UPS Systems Rescue. All rights reserved.
            </div>
            <div className="flex space-x-6 sm:space-x-8">
              <a href="#" className="text-sm sm:text-base text-white/60 hover:text-orange-400 transition-colors duration-300 font-light">
                Privacy Policy
              </a>
              <a href="#" className="text-sm sm:text-base text-white/60 hover:text-orange-400 transition-colors duration-300 font-light">
                Terms of Service
              </a>
              <a href="#" className="text-sm sm:text-base text-white/60 hover:text-orange-400 transition-colors duration-300 font-light">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}