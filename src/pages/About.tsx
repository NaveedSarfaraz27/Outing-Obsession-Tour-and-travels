import React from "react";
import { Link } from "react-router-dom";
import { Star, ShieldCheck, Milestone, Handshake, Users } from "lucide-react";
import ImagePlaceholder from "../components/ImagePlaceholder";
import ScrollReveal from "../components/ScrollReveal";

export default function About() {
  const teamMembers = [
    {
      name: "Tariq Ahmad Bhat",
      role: "Founder & Operations Director",
      bio: "Srinagar native with 15+ years in mountain expedition logistics. Personally monitors all transport allocations.",
      avatar: "Founder avatar representation"
    },
    {
      name: "Stanzin Angdu",
      role: "Ladakh Routes Supervisor",
      bio: "Based in Leh. Direct coordinator of high-pass permits, Nubra camping allotments, and medical safety networks.",
      avatar: "Ladakh route manager avatar"
    },
    {
      name: "Shabnum Ara",
      role: "Guest Relationships Executive",
      bio: "Coordinates honeymoon boutique bookings and houseboat custom floral arrangements on Dal Lake.",
      avatar: "Customer support supervisor avatar"
    }
  ];

  return (
    <div className="pt-24 min-h-screen bg-white">
      
      {/* 1. HERO HEADER */}
      <section className="bg-surface-gray py-16 border-b border-gray-100">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
              Who We Are
            </span>
            <h1 className="text-3xl sm:text-4xl font-black uppercase text-ink">
              About Outing Obsession
            </h1>
            <p className="text-sm text-ink/65 mt-3 max-w-xl mx-auto leading-relaxed">
              Discover our journey, our local commitment, and the passionate team mapping spectacular expeditions across Jammu & Kashmir and Ladakh.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. THE STORY */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              
              {/* Story text */}
              <div>
                <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">Our Humble Beginnings</span>
                <h2 className="text-2xl font-extrabold uppercase text-ink mb-6">Born in the Heart of Srinagar</h2>
                
                <div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed font-normal">
                  <p>
                    Outing Obsession Tour and Travels was founded in Srinagar, Jammu & Kashmir, with a primary mission: to provide raw, immersive, and incredibly safe travel services inside J&K and Ladakh. 
                  </p>
                  <p>
                    As locals, we became concerned by how mass-market travel aggregators commoditized travel packages, often using sub-standard third-party drivers who were unfamiliar with narrow Himalayan passes like Khardung La and Zoji La. We wanted to build a boutique agency that offers 100% verified, local-first support.
                  </p>
                  <p>
                    We coordinate directly with local houseboat owners, certified hotel desks, and regional taxi unions. This lets us guarantee high rates of guest comfort and eliminates hidden commissions, allowing families, couples, and adventurers to enjoy J&K safely.
                  </p>
                </div>

                <div className="mt-8 p-4 bg-[#E6F4FA] border-l-4 border-primary text-xs text-ink/75 max-w-lg rounded-r-lg">
                  <p className="font-bold uppercase tracking-wider text-primary mb-1">Our Quality Promise</p>
                  As a Srinagar-authorized travel agency, we exclusively focus on Jammu, Kashmir, and Ladakh. We do not support other states, meaning 100% of our daily attention goes into mapping regional road conditions, security parameters, and peak weather reports.
                </div>
              </div>

              {/* Story visual placeholder */}
              <div className="overflow-hidden rounded-xl">
                <ImagePlaceholder
                  alt="Outing Obsession head office placeholder"
                  caption="Operational Headquarters — Overlooking the stunning vistas of Dal Lake in Srinagar, J&K"
                  aspectRatio="video"
                  className="shadow-md"
                />
              </div>

            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. CORE COMMITMENTS */}
      <section className="py-20 bg-surface-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <ScrollReveal>
            <div className="text-center max-w-xl mx-auto mb-16">
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">Our Values</span>
              <h3 className="text-2xl font-extrabold uppercase text-ink">We Guide Your Adventures</h3>
              <div className="w-12 h-1 bg-accent mx-auto mt-4"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <div className="bg-white p-8 border border-gray-100 rounded-xl shadow-md text-center flex flex-col items-center hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">Absolute Guest Safety</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  From emergency high-altitude medical kits for acclimation comfort to snowchained vehicles in winters, safety is our primary metric.
                </p>
              </div>

              <div className="bg-white p-8 border border-gray-100 rounded-xl shadow-md text-center flex flex-col items-center hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <Milestone className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">Immersive Offbeat Stops</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  We design itineraries showing hidden lakes, quiet meadow valleys, and local craft bazaars, avoiding overcrowded generic routes.
                </p>
              </div>

              <div className="bg-white p-8 border border-gray-100 rounded-xl shadow-md text-center flex flex-col items-center hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <Handshake className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">Ethical Fair Pricing</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  No surprises. We explicitly write down inclusions, exclusions, permit fees, and union taxi charges so you can book with confidence.
                </p>
              </div>

            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* 4. TEAM SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <ScrollReveal>
            <div className="text-center max-w-xl mx-auto mb-16">
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">Meet The Experts</span>
              <h3 className="text-2xl font-extrabold uppercase text-ink">Our Operations Desk</h3>
              <p className="text-xs text-ink/65 mt-2">Local experts running your tours, transfers, and safety networks.</p>
              <div className="w-12 h-1 bg-accent mx-auto mt-4"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamMembers.map((member) => (
                <div key={member.name} className="border border-gray-100 p-6 shadow-md rounded-xl flex flex-col justify-between hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center bg-white">
                  <div>
                    <div className="mb-4">
                      <ImagePlaceholder 
                        alt={member.name} 
                        caption={member.avatar} 
                        aspectRatio="square" 
                        className="mx-auto w-32 h-32 rounded-full overflow-hidden" 
                      />
                    </div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-ink font-montserrat">{member.name}</h4>
                    <span className="text-[10px] text-primary uppercase font-bold tracking-widest block mt-1 mb-3">{member.role}</span>
                    <p className="text-xs text-ink/75 leading-relaxed max-w-xs mx-auto mb-4">{member.bio}</p>
                  </div>
                  <div className="text-[9px] text-ink/50 uppercase tracking-widest font-bold">Verified Resident Desk</div>
                </div>
              ))}
            </div>
          </ScrollReveal>

        </div>
      </section>

      {/* 5. CTA PLAN YOUR TRIP */}
      <section className="bg-primary text-white py-16 text-center">
        <ScrollReveal>
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mb-4">Want a Custom Himalayan Itinerary?</h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed mb-8 max-w-lg mx-auto">
              Discuss dates, groups, or health parameters with our Srinagar operations team. We provide options starting within 2-4 hours.
            </p>
            <Link
              to="/contact?enquiry=general"
              className="inline-block px-8 py-3.5 bg-accent hover:opacity-95 text-white font-bold tracking-widest text-xs uppercase shadow-md rounded-md transition-all"
            >
              Plan Your Trip With Tariq
            </Link>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
