import React from "react";
import { useSearchParams } from "react-router-dom";
import { Phone, Mail, MapPin, Map, Clock, ShieldCheck } from "lucide-react";
import BookingForm from "../components/BookingForm";
import ImagePlaceholder from "../components/ImagePlaceholder";
import ScrollReveal from "../components/ScrollReveal";

export default function Contact() {
  const [searchParams] = useSearchParams();
  const enquiryParam = searchParams.get("enquiry");

  return (
    <div className="pt-24 min-h-screen bg-slate-50 animate-fade-in pb-16">
      
      {/* 1. SECTION HEADER */}
      <section className="bg-white py-12 border-b border-gray-100">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
              Get In Touch
            </span>
            <h1 className="text-3xl font-black uppercase text-ink">
              Contact Srinagar Office
            </h1>
            <p className="text-sm text-ink/65 mt-3 max-w-xl mx-auto leading-relaxed font-normal">
              Have questions about regional transport, inner permits for Leh, or custom family plans? Speak directly to our Srinagar tour desks.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. LAYOUT GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT 5-COLUMNS: DETAILS & COORDINATES */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Quick Contact cards */}
              <div className="bg-white border border-gray-100 p-6 shadow-md rounded-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink border-l-3 border-primary pl-2 mb-6">
                  Direct Coordinates
                </h3>
                
                <div className="space-y-6">
                  
                  {/* Desk Address */}
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-[#E6F4FA] rounded-md flex items-center justify-center text-primary flex-shrink-0 mr-4">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-ink/50 mb-1">Office Address</h4>
                      <p className="text-xs text-ink/80 leading-relaxed font-semibold">
                        Outing Obsession Tour & Travels,<br/>
                        Lal Chowk, Mubarak Mansion,<br/>
                        near clock tower, Srinagar, JK, 190001
                      </p>
                    </div>
                  </div>

                  {/* Direct Phones */}
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-[#E6F4FA] rounded-md flex items-center justify-center text-primary flex-shrink-0 mr-4">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-ink/50 mb-1">WhatsApp & Voice Support</h4>
                      <p className="text-xs text-ink/80 leading-relaxed font-semibold">
                        <a href="tel:+9195412XXXXX" className="hover:text-primary block">+91 95412 XXXXX (Tariq Bhat)</a>
                        <a href="tel:+91194246XXXX" className="hover:text-primary block">+91 194 246 XXXX (Landline Desk)</a>
                      </p>
                    </div>
                  </div>

                  {/* Email address */}
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-[#E6F4FA] rounded-md flex items-center justify-center text-primary flex-shrink-0 mr-4">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-ink/50 mb-1">Electronic Enquiries</h4>
                      <p className="text-xs text-ink/80 leading-relaxed font-semibold">
                        <a href="mailto:booking@outingobsession.com" className="hover:text-primary text-primary">booking@outingobsession.com</a>
                      </p>
                    </div>
                  </div>

                  {/* Timings */}
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-[#E6F4FA] rounded-md flex items-center justify-center text-primary flex-shrink-0 mr-4">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-ink/50 mb-1">Office Standby Timing</h4>
                      <p className="text-xs text-ink/85 leading-relaxed font-semibold">
                        All days: 09:30 AM to 08:30 PM (IST)<br/>
                        <span className="text-[10px] text-primary italic font-semibold">Emergency guest standby open 24/7 on tour.</span>
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Map Placeholder */}
              <div className="bg-white border border-gray-100 p-6 shadow-md rounded-xl relative overflow-hidden">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink border-l-3 border-primary pl-2 mb-4 flex items-center">
                  <Map className="w-4 h-4 text-primary mr-1.5" /> Interactive Map Location
                </h3>
                
                <div className="mb-4 overflow-hidden rounded-lg">
                  <ImagePlaceholder
                    alt="Srinagar Lal Chowk Clock Tower Office Map location"
                    caption="Lal Chowk Area Overview — Mubarak Mansion, near Clock Tower, center-point of Srinagar, Jammu & Kashmir"
                    aspectRatio="video"
                  />
                </div>

                <div className="p-3 bg-surface-gray text-[10px] text-ink/75 leading-relaxed border-l-2 border-primary rounded-r-md">
                  Our central office is located precisely near the historic Lal Chowk clock tower (Ghanta Ghar) in Srinagar. Standard airport cabs can transit guests to our door within 25 minutes.
                </div>
              </div>

            </div>

            {/* RIGHT 7-COLUMNS: THE TRANSACTIONAL FORM */}
            <div className="lg:col-span-7">
              <BookingForm isGeneralMode={enquiryParam === "general" || !enquiryParam} />
            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* 3. VERIFIED SECURITY STIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <ScrollReveal>
          <div className="bg-[#E6F4FA] border border-primary/10 p-6 text-center rounded-xl">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-xs text-primary font-bold uppercase tracking-wider">
              <span className="flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Approved Tourism Registrations
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Safe SSL Booking Encryptions
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Transparent Cancellation Terms
              </span>
            </div>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
