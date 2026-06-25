import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Compass, Stars, AlertCircle, ShieldCheck, HeartHandshake, Map, ArrowRight } from "lucide-react";
import ImagePlaceholder from "../components/ImagePlaceholder";
import ScrollReveal from "../components/ScrollReveal";
import { TravelPackage } from "../types";

interface AnimatedCounterProps {
  end: number;
  suffix?: string;
  duration?: number;
}

function AnimatedCounter({ end, suffix = "", duration = 1200 }: AnimatedCounterProps) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLParagraphElement | null>(null);
  const isIntersecting = useRef(false);
  const animationRef = useRef<number | null>(null);
  const startValueRef = useRef(0);
  const endValueRef = useRef(end);

  // Track changes to end value and animate from the current count to the new target
  useEffect(() => {
    if (isIntersecting.current) {
      const startValue = count;
      startValueRef.current = startValue;
      endValueRef.current = end;
      
      let startTime: number | null = null;
      if (animationRef.current) cancelAnimationFrame(animationRef.current);

      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const progressRatio = Math.min(progress / duration, 1);
        
        // Smooth transition formula
        const easedProgress = progressRatio * (2 - progressRatio);
        const nextValue = Math.floor(startValue + easedProgress * (end - startValue));
        setCount(nextValue);

        if (progress < duration) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setCount(end);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    } else {
      endValueRef.current = end;
    }
  }, [end, duration]);

  // Handle intersection observer to trigger initial scroll-in counter animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isIntersecting.current) {
          isIntersecting.current = true;
          let startTime: number | null = null;
          const startValue = 0;
          const targetValue = endValueRef.current;
          
          if (animationRef.current) cancelAnimationFrame(animationRef.current);

          const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const progressRatio = Math.min(progress / duration, 1);
            
            const easedProgress = progressRatio * (2 - progressRatio);
            const nextValue = Math.floor(startValue + easedProgress * (targetValue - startValue));
            setCount(nextValue);

            if (progress < duration) {
              animationRef.current = requestAnimationFrame(animate);
            } else {
              setCount(targetValue);
            }
          };

          animationRef.current = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [duration]);

  return (
    <p ref={elementRef} className="text-4xl lg:text-5xl font-black font-montserrat text-primary tabular-nums">
      {count}
      {suffix}
    </p>
  );
}

export default function Home() {
  const [featuredPkgs, setFeaturedPkgs] = useState<TravelPackage[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/packages")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          // Sort by newest first
          const sorted = [...data].sort((a, b) => {
            const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return dateB - dateA;
          });
          setFeaturedPkgs(sorted.slice(0, 4));
          setTotalCount(data.length);
        }
      })
      .catch((err) => console.error("Error fetching featured packages:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-white h-auto sm:h-[390px] md:h-[530px] lg:h-[660px] xl:h-[750px]">
        <picture className="w-full h-auto sm:h-full block">
          <source media="(max-width: 767px)" srcSet="/uploads/hero-cover2%20mobile1.jpg.jpeg" />
          <img 
            src="/uploads/hero-cover2.jpg.png"
            alt="Hero background - Outing Obsession Landscape" 
            className="w-full h-auto sm:h-full sm:object-cover object-center block select-none"
          />
        </picture>
      </section>

      {/* 2. TRUST STATISTICS STRIP */}
      <section className="bg-white text-primary py-10 relative z-20">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center uppercase tracking-wider">
              <div>
                <AnimatedCounter end={3} suffix="+" />
                <p className="text-[10px] font-bold text-primary/80 tracking-widest mt-1">Years of Experience</p>
              </div>
              <div>
                <AnimatedCounter end={7} suffix="k+" />
                <p className="text-[10px] font-bold text-primary/80 tracking-widest mt-1">Travellers Served</p>
              </div>
              <div>
                <AnimatedCounter end={50} suffix="+" />
                <p className="text-[10px] font-bold text-primary/80 tracking-widest mt-1">Customised Itineraries</p>
              </div>
              <div>
                <AnimatedCounter end={99} suffix="%" />
                <p className="text-[10px] font-bold text-primary/80 tracking-widest mt-1">Guest Approvals</p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. FEATURED PACKAGES */}
      <section className="py-20 lg:py-24 bg-white">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-[10px] font-semibold text-primary tracking-widest uppercase block mb-1">
                  Handpicked Escapes
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-ink">
                  Featured Travel Packages
                </h2>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="animate-pulse bg-surface-gray aspect-video h-[300px]"></div>
                ))}
              </div>
            ) : featuredPkgs.length === 0 ? (
              <div className="p-8 bg-surface-gray text-center text-xs text-ink/65">
                No packages found. Login to admin or setup seed data to load our standard catalog.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {featuredPkgs.map((pkg) => (
                  <div 
                    key={pkg.id} 
                    className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-md flex flex-col justify-between group hover:border-primary/80 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link to={`/packages/${pkg.slug}`} className="block relative">
                      <ImagePlaceholder
                        src={pkg.image_url}
                        alt={pkg.title}
                        caption={`Beautiful ${pkg.title} scenery`}
                        aspectRatio="video"
                      />
                      <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
                        <div className="bg-primary text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-sm shadow-xs">
                          {pkg.category}
                        </div>
                        {pkg.offer && (
                          <div className="bg-[#F1191C] text-white text-[7.5px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded-sm shadow-xs animate-pulse">
                            {pkg.offer}
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{pkg.duration}</span>
                        <h4 className="text-base font-bold text-ink hover:text-primary mt-1 mb-2 font-montserrat uppercase leading-tight line-clamp-1">
                          <Link to={`/packages/${pkg.slug}`}>{pkg.title}</Link>
                        </h4>
                        <p className="text-xs text-ink/75 line-clamp-2 leading-relaxed mb-4">
                          {pkg.highlight}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-ink/50 block font-bold uppercase tracking-wider">Starts From</span>
                          <span className="text-base font-black text-ink uppercase tracking-tight">₹{pkg.price.toLocaleString()}</span>
                          <span className="text-[9px] text-ink/50 font-medium italic block -mt-0.5">per head</span>
                        </div>
                        
                        <div className="flex flex-col items-end space-y-1">
                          <Link
                            to={`/packages/${pkg.slug}`}
                            className="px-4 py-2 bg-surface-gray hover:bg-[#F1191C] text-ink hover:text-white rounded-md transition-colors text-[10px] font-bold tracking-widest uppercase"
                          >
                            Details
                          </Link>
                          <Link 
                            to="/terms" 
                            className="text-[8px] text-primary/70 hover:text-[#F1191C] hover:underline font-bold uppercase tracking-wider"
                          >
                            *T&C apply
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && featuredPkgs.length > 0 && (
              <div className="flex justify-center mt-12">
                <Link
                  to="/packages"
                  className="group inline-flex items-center bg-primary hover:bg-[#F1191C] hover:opacity-100 text-white px-8 py-3.5 rounded-md shadow-md hover:shadow-lg transition-all text-xs font-bold tracking-widest uppercase"
                >
                  <span>Explore All Packages</span>
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            )}

          </div>
        </ScrollReveal>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="py-20 bg-surface-gray">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-xl mx-auto mb-16">
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
                Local Advantage
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-ink">
                Why Choose Outing Obsession
              </h2>
              <div className="w-12 h-1 bg-accent mt-3 mx-auto"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              
              {/* Card 1 */}
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md hover:border-primary/80 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-[#E6F4FA] rounded-lg flex items-center justify-center text-primary mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">Local Srinagar Desk</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Operating directly from Srinagar, our boots-on-the-ground presence coordinates local transport and hotel allocations directly, removing brokers.
                </p>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md hover:border-primary/80 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-[#E6F4FA] rounded-lg flex items-center justify-center text-primary mb-4">
                  <Map className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">Immersive Trails</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  We design offbeat stops like Turtuk in Ladakh and Doodhpathri in Kashmir, adding gorgeous landscapes that general agencies skip over completely.
                </p>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md hover:border-primary/80 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-[#E6F4FA] rounded-lg flex items-center justify-center text-primary mb-4">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">24/7 Active Care</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  From oxygen canister checkouts for Leh adaptions to road status adjustments, our operations center provides peace of mind on-site.
                </p>
              </div>

              {/* Card 4 */}
              <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-md hover:border-primary/80 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-[#E6F4FA] rounded-lg flex items-center justify-center text-primary mb-4">
                  <Stars className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-ink mb-2">No Hidden Fees</h4>
                <p className="text-xs text-ink/75 leading-relaxed">
                  Our custom pricing clearly defines inclusions and local union taxi differences so you never face surprise billings during excursions.
                </p>
              </div>

            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* 5. TESTIMONIALS SECTION (STATIC CONTENT) */}
      <section className="py-20 bg-white">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-xl mx-auto mb-16">
              <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
                Guest Feedback
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-ink">
                What Our Travelers Say
              </h2>
              <div className="w-12 h-1 bg-primary mx-auto mt-4"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="border border-gray-100 p-6 shadow-xs relative">
                <span className="text-5xl text-primary/10 absolute top-4 left-4 font-serif font-black">&ldquo;</span>
                <p className="text-xs text-ink/75 italic leading-relaxed mb-6 pt-4">
                  "Our Kashmir honeymoon managed by Outing Obsession was outstanding. The flower bed decor on the Dal Lake houseboat and our private sedan driver made us feel completely secure. Every spot in Pahalgam was breathtaking!"
                </p>
                <div className="border-t border-gray-100 pt-4 flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    AK
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase text-ink leading-none">Anand & Kavita</h4>
                    <span className="text-[9px] text-ink/50 uppercase tracking-widest block mt-1">Pune, India — Honeymoon Tour</span>
                  </div>
                </div>
              </div>

              <div className="border border-gray-100 p-6 shadow-xs relative">
                <span className="text-5xl text-primary/10 absolute top-4 left-4 font-serif font-black">&ldquo;</span>
                <p className="text-xs text-ink/75 italic leading-relaxed mb-6 pt-4">
                  "Scaling Khardung La pass in Ladakh is a core memory! The custom driver allocated by Outing Obsession knew the mountain roads perfectly and carried a vital backup oxygen cylinder. Turtuk village was incredibly cultural."
                </p>
                <div className="border-t border-gray-100 pt-4 flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    DS
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase text-ink leading-none">Devang Shah</h4>
                    <span className="text-[9px] text-ink/50 uppercase tracking-widest block mt-1">Mumbai, India — Ladakh Adventure</span>
                  </div>
                </div>
              </div>

              <div className="border border-gray-100 p-6 shadow-xs relative">
                <span className="text-5xl text-primary/10 absolute top-4 left-4 font-serif font-black">&ldquo;</span>
                <p className="text-xs text-ink/75 italic leading-relaxed mb-6 pt-4">
                  "We booked a 5-day Srinagar, Doodhpathri, and Gulmarg tour for our extended family of eight. The service was pristine, hotels were clean, and the children count adjustment made budget rates extremely transparent. Fully recommended."
                </p>
                <div className="border-t border-gray-100 pt-4 flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                    MR
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase text-ink leading-none">Meenakshi Rao</h4>
                    <span className="text-[9px] text-ink/50 uppercase tracking-widest block mt-1">Bangalore, India — Family Leisure</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* 6. CTA BANNER LINKING TO CONTACT */}
      <section className="bg-ink text-white py-16 relative overflow-hidden">
        <ScrollReveal>
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <img 
              src="/uploads/footer background image.png" 
              alt="Scenic mountain landscape grid" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="relative z-10 max-w-4xl mx-auto text-center px-4">
            <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight mb-4">
              Ready to Plan Your Perfect Escape?
            </h2>
            <p className="text-xs sm:text-sm text-white/70 max-w-xl mx-auto leading-relaxed mb-8">
              Tell us your travel dates, preferred destination, and budget scope. Our local J&K travel designers will outline custom luxury, mid-range, or budget itineraries.
            </p>
            <div className="inline-flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
              <Link
                to="/contact?enquiry=general"
                className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary/95 text-white font-bold tracking-widest text-xs uppercase"
              >
                Get Free Tour Consultation
              </Link>
              <Link
                to="/packages"
                className="w-full sm:w-auto px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-bold tracking-widest text-xs uppercase border border-white/25"
              >
                Browse All Packages
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
