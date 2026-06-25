import React from "react";
import ScrollReveal from "../components/ScrollReveal";

export default function Terms() {
  return (
    <div className="pt-24 min-h-screen bg-slate-50 animate-fade-in pb-16">
      
      {/* SECTION HEADER */}
      <section className="bg-white py-12 border-b border-gray-100">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
              Agency Standards
            </span>
            <h1 className="text-3xl font-black uppercase text-ink">
              Terms & Conditions
            </h1>
            <p className="text-sm text-ink/65 mt-3 max-w-xl mx-auto leading-relaxed font-normal">
              Please read our standard bookings, permit processing, payment milestones, and regional cancellation policies and guidelines carefully.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* DETAILED CONTENT */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-12 bg-white border border-gray-100 p-8 sm:p-12 shadow-xs">
        <ScrollReveal>
          <div className="prose prose-sm text-xs sm:text-sm text-ink/80 leading-relaxed font-normal space-y-8">
            
            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                1. Preamble & Scope of Tour
              </h3>
              <p>
                These Terms & Conditions govern all booking agreements made with <strong>Outing Obsession Tour and Travels</strong>, based in Srinagar, Jammu & Kashmir. We exclusively coordinate travel itineraries, hotel reservations, houseboats allocations, and private transits within the territorial boundaries of Jammu, Kashmir, and Ladakh. 
              </p>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                2. Booking Confirmation & Payment Milestones
              </h3>
              <p>
                All quotations provided are subject to room and transport availability at the time of deposit. To secure hotel inventories in peak seasons (April to August for Kashmir Valley, June to September for Ladakh passes):
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-2">
                <li><strong>Initial Deposit:</strong> 30% of the total estimated package cost must be transited to confirm bookings.</li>
                <li><strong>Second Milestone:</strong> 40% of the cost must be cleared at least 15 days before arrival.</li>
                <li><strong>Final Remittance:</strong> Remaining 30% is payable in full on Day 1 of arrival in Srinagar or Leh during check-in.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                3. Inner Line Permits (ILP) & Protected Areas
              </h3>
              <p>
                Travel to protected frontiers in Ladakh (including Nubra Valley, Turtuk sector, Hanle, and Pangong Lake) requires official Inner Line Permits (ILP) approved by the local District Magistrate. Outing Obsession handles ILP clearance within our standard packages, provided guests supply clear, readable copies of valid government photo identities (Aadhaar, Passport, or Election Card) at least 7 days before tour initiation.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                4. Regional Exclusions & Local Union Taxis
              </h3>
              <p>
                Per strict circular rules enforced by the Regional Taxi Unions in Pahalgam, Gulmarg, and Sonmarg:
              </p>
              <p className="mt-2 text-ink/75">
                Vehicles coming from Srinagar are permitted only for main transit highway drop-off. For sightseeing at offbeat valleys within these sectors (e.g., Aru & Betaab Valley in Pahalgam, or Thajiwas Glacier trek in Sonmarg), travelers must procure localized union cabs. These charges are clearly outlined in our "Package Exclusions" panel unless explicitly pre-paid or packaged into your invoice.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                5. Altitude Health Adaption & Medical Exclusions
              </h3>
              <p>
                Ladakh regions reach heights above 11,500 feet. Outing Obsession strongly requires all travelers arriving at Leh Airport to dedicate Day 1 to complete rest and acclimatization. We are not legally liable for health implications resulting from altitude sickness, though our vehicles carry emergency oxygen kits and we coordinate closely with medical clinics in Leh.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-ink uppercase tracking-wider mb-2 border-l-2 border-primary pl-2">
                6. Force Majeure & Cancellations
              </h3>
              <p>
                Landslides on NH-44 highway, flash floods, extreme winter snow storms, or commercial flight cancellations in Srinagar/Leh constitute Force Majeure events. Outing Obsession will assist with hotel reschedules or route alternates, but we cannot compensate for airfare losses. Our cancellation refunds scale as follows:
              </p>
              <ul className="list-disc pl-5 space-y-1 mt-2 text-accent font-semibold">
                <li>More than 30 days before arrival: 100% refund of initial deposit (minus processing charges).</li>
                <li>15 to 30 days before arrival: Refund of 50% of deposit.</li>
                <li>Less than 15 days before arrival: No refunds under any bookings.</li>
              </ul>
            </div>

            <div className="pt-6 border-t border-gray-100 text-[10px] text-ink/50 uppercase tracking-widest font-bold">
              Last Updated: June 2026 • Issued under Jurisdiction of Jammu & Kashmir Court authorities
            </div>

          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
