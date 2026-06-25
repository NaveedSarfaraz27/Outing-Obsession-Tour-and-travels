import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, MapPin, Users, Compass, BookOpen, ScrollText, CheckCircle, AlertOctagon, ArrowLeft, SunMoon } from "lucide-react";
import ImagePlaceholder from "../components/ImagePlaceholder";
import BookingForm from "../components/BookingForm";
import ScrollReveal from "../components/ScrollReveal";
import { TravelPackage } from "../types";

export default function PackageDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    
    fetch(`/api/packages/${slug}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Specified travel package details could not be found.");
        }
        return res.json();
      })
      .then((data) => {
        setPkg(data);
        if (data && data.title) {
          // Dynamic SEO meta updates
          document.title = `${data.title} | Outing Obsession Travels Srinagar`;
        }
      })
      .catch((err: any) => {
        console.error("Error loaded package specs:", err);
        setErrorMsg(err.message || "Failed to fetch travel package.");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs text-ink/65 uppercase tracking-widest font-bold">Retrieving package specifications...</p>
      </div>
    );
  }

  if (errorMsg || !pkg) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-4">
        <div className="w-16 h-16 bg-accent/5 rounded-full flex items-center justify-center text-accent mb-6">
          <AlertOctagon className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold uppercase tracking-wider text-ink mb-2">Package Not Found</h3>
        <p className="text-xs text-ink/60 leading-relaxed max-w-sm mb-6 mx-auto">
          {errorMsg || "The requested package slug is invalid or has been archive by our local operations desk."}
        </p>
        <Link
          to="/packages"
          className="px-6 py-3 bg-primary text-white font-bold tracking-widest text-xs uppercase flex items-center justify-center inline-flex"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Return to Packages
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 min-h-screen bg-slate-50 animate-fade-in pb-16">
      
      {/* 1. BACK BAR & MAIN PHOTO COVER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-6">
        <Link 
          to="/packages" 
          className="inline-flex items-center text-xs font-bold text-primary hover:text-ink transition-colors uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Packages Catalog
        </Link>
      </section>

      {/* 2. LAYOUT GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT 2-COLUMNS: DETAILS & SPECS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Header Identity card */}
            <ScrollReveal>
              <div className="bg-white border border-gray-100 p-6 sm:p-8 shadow-md rounded-xl">
                <div className="flex flex-col items-start gap-1 mb-3">
                  <span className="text-[10px] font-bold text-primary bg-primary/10 tracking-widest uppercase px-3 py-1 inline-block rounded-sm">
                    {pkg.category} Category
                  </span>
                  {pkg.offer && (
                    <span className="text-[7.5px] font-extrabold text-white bg-[#F1191C] tracking-widest uppercase px-2 py-0.5 inline-block rounded-sm shadow-xs animate-pulse">
                      {pkg.offer}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-ink mb-4 font-montserrat">
                  {pkg.title}
                </h1>
                <p className="text-sm font-semibold text-[#1DA8D5] italic mb-6">
                  &ldquo;{pkg.highlight}&rdquo;
                </p>

                {/* Main Image placeholder slot */}
                <div className="mb-6 overflow-hidden rounded-lg">
                  <ImagePlaceholder
                    src={pkg.image_url}
                    alt={pkg.title}
                    caption={`Main Cover photo — ${pkg.title}`}
                    aspectRatio="video"
                    className="w-full"
                  />
                </div>

                {/* Quick specifications grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-surface-gray border border-gray-200/60 rounded-lg text-xs font-semibold uppercase tracking-wider text-ink/75">
                  <div>
                    <span className="text-[9px] text-primary block font-bold mb-1">Duration</span>
                    <span className="flex items-center text-xs font-bold font-montserrat">
                      <Calendar className="w-3.5 h-3.5 mr-1 text-primary" />
                      {pkg.duration}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-primary block font-bold mb-1">Pickup Location</span>
                    <span className="flex items-center text-xs font-bold">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-primary animate-pulse" />
                      {pkg.pickup_point}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-primary block font-bold mb-1">Traveler Capacity</span>
                    <span className="flex items-center text-xs font-bold">
                      <Users className="w-3.5 h-3.5 mr-1 text-primary" />
                      {pkg.group_size}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-primary block font-bold mb-1">Best Time to Visit</span>
                    <span className="flex items-center text-xs font-bold">
                      <SunMoon className="w-3.5 h-3.5 mr-1 text-primary" />
                      {pkg.best_time.split('(')[0]}
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Overview / Narrative */}
            <ScrollReveal>
              <div className="bg-white border border-gray-100 p-6 sm:p-8 shadow-md rounded-xl">
                <h3 className="text-sm font-bold uppercase tracking-wider text-ink border-l-3 border-primary pl-2 mb-4 flex items-center">
                  <BookOpen className="w-4 h-4 text-primary mr-1.5" /> Detailed Tour Overview
                </h3>
                <p className="text-xs sm:text-sm text-ink/85 leading-relaxed font-normal whitespace-pre-line">
                  {pkg.overview}
                </p>
              </div>
            </ScrollReveal>

            {/* Day-by-Day Itinerary List (Days only, simple vertical timeline) */}
            <ScrollReveal>
              <div className="bg-white border border-gray-100 p-6 sm:p-8 shadow-md rounded-xl">
                <h3 className="text-sm font-bold uppercase tracking-wider text-ink border-l-3 border-primary pl-2 mb-6 flex items-center">
                  <Compass className="w-4 h-4 text-primary mr-1.5" /> Day-by-Day Itinerary Schedule
                </h3>

                {!pkg.itinerary || pkg.itinerary.length === 0 ? (
                  <div className="p-4 bg-surface-gray text-xs text-center text-ink/65 italic">
                    Itinerary not populated. Enquire for details.
                  </div>
                ) : (
                  <div className="relative border-l-2 border-gray-150 pl-6 sm:pl-8 ml-3 space-y-8 py-2">
                    {pkg.itinerary.map((day, idx) => (
                      <div key={day.id || idx} className="relative">
                        {/* Circle Day Marker */}
                        <span className="absolute -left-[35px] sm:-left-[43px] top-0.5 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary text-white flex items-center justify-center text-[10px] sm:text-xs font-black shadow-sm font-montserrat">
                          {day.day_number}
                        </span>
                        
                        <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-ink mb-2">
                          {day.title}
                        </h4>
                        <p className="text-xs text-ink/75 leading-relaxed max-w-xl font-normal">
                          {day.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* Inclusions and Exclusions split layout */}
            <ScrollReveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                
                {/* Inclusions */}
                <div className="bg-white border border-gray-100 p-6 sm:p-8 shadow-md rounded-xl">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-ink border-l-3 border-primary pl-2 mb-4 flex items-center text-primary">
                    <ScrollText className="w-4 h-4 text-primary mr-1.5" /> What Is Included
                  </h3>

                  {!pkg.inclusions || pkg.inclusions.length === 0 ? (
                    <p className="text-xs text-gray-500 italic">No inclusions specified.</p>
                  ) : (
                    <ul className="space-y-3 text-xs text-ink/80 leading-relaxed font-medium">
                      {pkg.inclusions.map((inc, i) => (
                        <li key={inc.id || i} className="flex items-start">
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mr-2 mt-0.5" />
                          <span>{inc.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Exclusions */}
                <div className="bg-white border border-gray-100 p-6 sm:p-8 shadow-md rounded-xl">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-ink border-l-3 border-accent pl-2 mb-4 flex items-center text-accent">
                    <ScrollText className="w-4 h-4 text-accent mr-1.5" /> What Is Excluded
                  </h3>

                  {!pkg.exclusions || pkg.exclusions.length === 0 ? (
                    <p className="text-xs text-gray-500 italic">No exclusions specified.</p>
                  ) : (
                    <ul className="space-y-3 text-xs text-ink/80 leading-relaxed font-medium">
                      {pkg.exclusions.map((exc, e) => (
                        <li key={exc.id || e} className="flex items-start">
                          <span className="w-4 h-4 text-accent flex-shrink-0 mr-2 text-[15px] leading-none select-none">✕</span>
                          <span>{exc.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>
            </ScrollReveal>

          </div>

          {/* RIGHT COLUMN: PRICING CARD & STICKY BOOKING FORM */}
          <div className="space-y-8 lg:sticky lg:top-[90px] z-10">
            
            {/* Direct pricing summary card */}
            <ScrollReveal>
              <div className="bg-ink text-white p-6 sm:p-8 border border-white/5 shadow-xl text-center relative overflow-hidden rounded-xl">
                <span className="text-[9px] uppercase tracking-widest font-bold text-primary block mb-1">Direct Package Price</span>
                <p className="text-3xl font-black uppercase tracking-tight text-white mb-1 font-montserrat">
                  ₹{pkg.price.toLocaleString()}
                </p>
                <span className="text-[10px] text-white/55 font-medium block italic mb-6">per head double-sharing basis</span>
                
                <div className="p-3 bg-white/5 text-[10px] text-white/70 leading-relaxed rounded-md max-w-xs mx-auto border-l-2 border-primary text-left">
                  <strong>Pricing Note:</strong> Rates adapt dynamically based on transport options (Sedan vs Innova SUV vs Tempo Traveller) and hotel tiers choice.
                </div>
              </div>
            </ScrollReveal>

            {/* Embedded booking form */}
            <ScrollReveal>
              <BookingForm preSelectedPackageId={pkg.id} />
            </ScrollReveal>

          </div>

        </div>
      </section>
 
    </div>
  );
}
