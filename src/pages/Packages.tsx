import React, { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  ListFilter, 
  Search, 
  Clock, 
  ShieldCheck, 
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react";
import ImagePlaceholder from "../components/ImagePlaceholder";
import ScrollReveal from "../components/ScrollReveal";
import { TravelPackage } from "../types";

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  
  // Filtering and sorting state (read from URL searchParams or fallback)
  const categoryFilter = searchParams.get("category") || "All";
  const sortBy = searchParams.get("sort") || "newest";

  // State for responsive pagination & incremental scrolling loading
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pageSize = isMobile ? 12 : 24;
  const incrementSize = 6;

  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(6);

  const listSectionRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset page and visible count whenever filters/sorting or page size change
  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(6);
  }, [categoryFilter, sortBy, searchQuery, pageSize]);

  useEffect(() => {
    setLoading(true);
    fetch("/api/packages")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPackages(data);
        }
      })
      .catch((err) => console.error("Error loaded package listings:", err))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["All", "Family", "Adventure", "Honeymoon", "Pilgrimage", "Group Tours"];

  const setCategory = (cat: string) => {
    setSearchParams({ category: cat, sort: sortBy });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSearchParams({ category: categoryFilter, sort: e.target.value });
  };

  // Helper to extract days count from duration string (e.g. "6 Days / 5 Nights" -> 6)
  const getDaysCount = (durationStr: string): number => {
    const match = durationStr.match(/(\d+)\s*Days?/i);
    return match ? parseInt(match[1], 10) : 0;
  };

  // Process packages list (filtering + searching + sorting)
  const filteredAndSortedPackages = packages
    .filter((pkg) => {
      // 1. Category Filter
      if (categoryFilter !== "All" && pkg.category !== categoryFilter) {
        return false;
      }
      // 2. Keyword Search query
      const query = searchQuery.toLowerCase().trim();
      if (query !== "") {
        const matchesTitle = pkg.title.toLowerCase().includes(query);
        const matchesHighlight = pkg.highlight.toLowerCase().includes(query);
        const matchesOverview = pkg.overview.toLowerCase().includes(query);
        return matchesTitle || matchesHighlight || matchesOverview;
      }
      return true;
    })
    .sort((a, b) => {
      // 3. Sorting logic
      if (sortBy === "price-asc") {
        return a.price - b.price;
      } else if (sortBy === "price-desc") {
        return b.price - a.price;
      } else if (sortBy === "duration-asc") {
        return getDaysCount(a.duration) - getDaysCount(b.duration);
      } else if (sortBy === "duration-desc") {
        return getDaysCount(b.duration) - getDaysCount(a.duration);
      } else if (sortBy === "newest") {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      }
      return 0;
    });

  // Calculate paginated slice of packages
  const startIndex = (currentPage - 1) * pageSize;
  const pageItems = filteredAndSortedPackages.slice(startIndex, startIndex + pageSize);
  const visiblePageItems = pageItems.slice(0, visibleCount);
  const totalPages = Math.ceil(filteredAndSortedPackages.length / pageSize);

  // Sentinel intersection observer to load 6 more packages when scrolled to near the bottom
  useEffect(() => {
    if (!sentinelRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((prev) => {
            if (prev < Math.min(pageSize, pageItems.length)) {
              return Math.min(prev + incrementSize, pageSize);
            }
            return prev;
          });
        }
      },
      { rootMargin: "150px", threshold: 0.1 }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [pageItems.length, pageSize, currentPage, visibleCount]);

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setVisibleCount(6);
    // Instantly scroll back to listings start to avoid triggering sentinel on transition
    setTimeout(() => {
      listSectionRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    }, 10);
  };

  return (
    <div className="pt-24 min-h-screen bg-slate-50 animate-fade-in">
      
      {/* 1. SECTION HEADER */}
      <section className="bg-white py-12 border-b border-gray-100">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase block mb-1">
              Browse Tour Packages
            </span>
            <h1 className="text-3xl font-black uppercase text-ink">
              Jammu, Kashmir & Ladakh Packages
            </h1>
            <p className="text-sm text-ink/65 mt-3 max-w-xl mx-auto leading-relaxed font-normal">
              Exquisite pre-crafted itineraries customizable to budget range, pickup points, and private requirements. Select your style to start.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. FILTER CONTROLS */}
      <section className="bg-white border-b border-gray-200 sticky top-[64px] z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            
            {/* Category Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              <ListFilter className="w-4 h-4 text-ink/40 mr-2 flex-shrink-0" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-200 flex-shrink-0 border rounded-md shadow-xs ${
                    categoryFilter === cat
                      ? "bg-primary text-white border-primary"
                      : "bg-surface-gray text-ink/70 border-gray-200/60 hover:bg-gray-100 hover:text-ink hover:border-gray-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Keyword Search & Sort selectors */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              {/* Search bar */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Search eg. Gulmarg..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-semibold px-8 py-2.5 border border-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 uppercase placeholder:lowercase bg-surface-gray rounded-md transition-colors"
                />
                <Search className="w-4 h-4 text-ink/40 absolute left-2.5 top-3.5" />
              </div>

              {/* Sorting drop container */}
              <div className="relative w-full sm:w-48">
                <select
                  value={sortBy}
                  onChange={handleSortChange}
                  className="w-full text-xs font-bold uppercase tracking-wider px-3 py-2.5 border border-gray-200 bg-white focus:outline-none focus:border-primary rounded-md transition-colors shadow-xs"
                >
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="duration-asc">Duration: Shortest First</option>
                  <option value="duration-desc">Duration: Longest First</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. LISTINGS GRID */}
      <section ref={listSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <ScrollReveal>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-center py-20">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse bg-white h-[350px] border border-gray-100 shadow-sm rounded-xl"></div>
              ))}
            </div>
          ) : filteredAndSortedPackages.length === 0 ? (
            <div className="bg-white p-16 rounded-xl border border-gray-100 text-center max-w-xl mx-auto shadow-md">
              <HelpCircle className="w-12 h-12 text-primary/45 mx-auto mb-4" />
              <h3 className="text-base font-bold uppercase tracking-wider text-ink mb-1">No Travel Packages Match</h3>
              <p className="text-xs text-ink/65 leading-relaxed max-w-sm mx-auto mb-6">
                We couldn't locate packages matching category "<strong>{categoryFilter}</strong>" with search queries "<strong>{searchQuery}</strong>".
              </p>
              <button
                onClick={() => {
                  setCategory("All");
                  setSearchQuery("");
                }}
                className="px-6 py-2.5 bg-primary hover:bg-primary/95 text-white text-[10px] font-bold tracking-widest uppercase transition-colors rounded-md shadow-md"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <p className="text-[10px] font-bold text-ink/50 uppercase tracking-widest">
                  Showing {Math.min(startIndex + visiblePageItems.length, filteredAndSortedPackages.length)} of {filteredAndSortedPackages.length} package{filteredAndSortedPackages.length > 1 ? "s" : ""} found
                </p>
                <span className="text-[9px] font-extrabold text-primary/80 uppercase tracking-widest bg-primary/5 px-2.5 py-1 rounded">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {visiblePageItems.map((pkg) => (
                  <div 
                    key={pkg.id} 
                    className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-md flex flex-col justify-between group hover:border-primary/80 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <Link to={`/packages/${pkg.slug}`} className="block relative">
                      <ImagePlaceholder
                        src={pkg.image_url}
                        alt={pkg.title}
                        caption={`Scenic visual - ${pkg.title}`}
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

                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center text-[10px] text-primary font-bold uppercase tracking-wider space-x-3 mb-1">
                          <span className="flex items-center">
                            <Clock className="w-3.5 h-3.5 text-primary mr-1" />
                            {pkg.duration}
                          </span>
                          <span>•</span>
                          <span>{pkg.group_size}</span>
                        </div>
                        
                        <h4 className="text-base font-bold text-ink hover:text-primary mb-2 font-montserrat uppercase leading-tight line-clamp-1">
                          <Link to={`/packages/${pkg.slug}`}>{pkg.title}</Link>
                        </h4>
                        <p className="text-xs text-ink/70 leading-relaxed mb-6 line-clamp-3">
                          {pkg.highlight}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-ink/50 block font-bold uppercase tracking-wider">Starts From</span>
                          <span className="text-lg font-black text-ink uppercase tracking-tight">₹{pkg.price.toLocaleString()}</span>
                          <span className="text-[9px] text-ink/50 block font-normal italic -mt-0.5">per traveler</span>
                        </div>
                        
                        <div className="flex flex-col items-end space-y-1">
                          <Link
                            to={`/packages/${pkg.slug}`}
                            className="px-5 py-2.5 bg-accent hover:bg-[#F1191C] hover:opacity-100 text-white rounded-md shadow-sm transition-all text-[10px] font-bold tracking-widest uppercase inline-flex items-center justify-center"
                          >
                            Enquire Detail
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

              {/* Infinite Scroll sentinel element */}
              {visibleCount < Math.min(pageSize, pageItems.length) && (
                <div ref={sentinelRef} className="py-12 flex justify-center items-center">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <span className="ml-3 text-xs font-bold text-ink/60 uppercase tracking-widest">Loading Packages...</span>
                </div>
              )}

              {/* Pagination Controls - Visible only when all packages for the current page have been loaded, and there is more than 1 page */}
              {visibleCount >= Math.min(pageSize, pageItems.length) && totalPages > 1 && (
                <div className="mt-16 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-xs font-bold text-ink/60 uppercase tracking-wider">
                    Page <span className="text-ink">{currentPage}</span> of <span className="text-ink">{totalPages}</span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {/* First Page button */}
                    <button
                      onClick={() => handlePageChange(1)}
                      disabled={currentPage === 1}
                      className="p-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-ink transition-colors"
                      aria-label="First page"
                    >
                      <ChevronsLeft className="w-4 h-4" />
                    </button>

                    {/* Previous Page button */}
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-ink transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-3"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>

                    {/* Numbered Page Buttons / Jump buttons */}
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                      // Show current page, and up to 2 pages around it
                      const isAdjacent = Math.abs(pageNum - currentPage) <= 2;
                      const isFirstOrLast = pageNum === 1 || pageNum === totalPages;

                      if (!isAdjacent && !isFirstOrLast) {
                        // Render dots if there's a gap
                        if (pageNum === 2 || pageNum === totalPages - 1) {
                          return (
                            <span key={`dots-${pageNum}`} className="px-2 text-ink/40 text-xs font-bold select-none">
                              ...
                            </span>
                          );
                        }
                        return null;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-9 h-9 flex items-center justify-center text-xs font-bold rounded-md border transition-all ${
                            currentPage === pageNum
                              ? "bg-primary border-primary text-white shadow-sm"
                              : "bg-white border-gray-200 text-ink hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    {/* Next Page button */}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-ink transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-3"
                      aria-label="Next page"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    {/* Last Page button */}
                    <button
                      onClick={() => handlePageChange(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-gray-200 rounded-md bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-ink transition-colors"
                      aria-label="Last page"
                    >
                      <ChevronsRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* 4. SECURITY CERTIFICATION STRIP */}
      <section className="bg-ink text-white py-12 border-t border-gray-100">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 text-xs text-white/70 font-semibold uppercase tracking-wider">
              <span className="flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-primary mr-2" /> Verified Local Srinagar Agency
              </span>
              <span className="hidden sm:inline">|</span>
              <span className="flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-primary mr-2" /> JK Tourism Authorized Registrations
              </span>
              <span className="hidden sm:inline">|</span>
              <span className="flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-primary mr-2" /> 24/7 Srinagar Operations Standby
              </span>
            </div>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
