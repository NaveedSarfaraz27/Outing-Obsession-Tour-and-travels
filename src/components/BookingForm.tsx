import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, Users, Briefcase, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { TravelPackage } from "../types";

interface BookingFormProps {
  preSelectedPackageId?: string | null;
  className?: string;
  isGeneralMode?: boolean;
}

export default function BookingForm({
  preSelectedPackageId = null,
  className = "",
  isGeneralMode = false
}: BookingFormProps) {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    package_id: preSelectedPackageId || "",
    date_from: "",
    date_to: "",
    adults: 2,
    children: 0,
    budget_range: "Mid-Range",
    pickup_location: "Srinagar International Airport (SXR)",
    notes: ""
  });

  // Fetch Packages to populate dropdown
  useEffect(() => {
    setLoadingPackages(true);
    fetch("/api/packages")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPackages(data);
          // If preselected isn't set, default to first or general
          if (!preSelectedPackageId && !isGeneralMode && data.length > 0) {
            setFormData(prev => ({ ...prev, package_id: data[0].id }));
          }
        }
      })
      .catch((err) => console.error("Error loaded package lists for form:", err))
      .finally(() => setLoadingPackages(false));
  }, [preSelectedPackageId, isGeneralMode]);

  // Handle pre-select updates when props shift
  useEffect(() => {
    if (preSelectedPackageId) {
      setFormData(prev => ({ ...prev, package_id: preSelectedPackageId }));
    } else if (isGeneralMode) {
      setFormData(prev => ({ ...prev, package_id: "" }));
    }
  }, [preSelectedPackageId, isGeneralMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "adults" || name === "children" ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSubmit(true);
    setErrorMsg(null);

    // Client-side quick checks
    if (!formData.name.trim()) {
      setErrorMsg("Please enter your full name.");
      setLoadingSubmit(false);
      return;
    }

    if (!formData.phone.trim()) {
      setErrorMsg("Please enter your phone number.");
      setLoadingSubmit(false);
      return;
    }

    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMsg("Please provide a valid email address.");
      setLoadingSubmit(false);
      return;
    }

    if (!formData.date_from || !formData.date_to) {
      setErrorMsg("Please select your travel start and end dates.");
      setLoadingSubmit(false);
      return;
    }

    if (new Date(formData.date_from) > new Date(formData.date_to)) {
      setErrorMsg("End date of travel must be equal to or after the start date.");
      setLoadingSubmit(false);
      return;
    }

    if (formData.adults < 1) {
      setErrorMsg("At least 1 adult traveler is required.");
      setLoadingSubmit(false);
      return;
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit travel enquiry.");
      }

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  if (submitted) {
    return (
      <div className={`p-8 bg-white border border-gray-100 shadow-xl rounded-xl text-center ${className}`}>
        <div className="w-16 h-16 bg-[#E6F4FA] rounded-full flex items-center justify-center mx-auto mb-6 text-primary scale-102">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-ink uppercase tracking-wider mb-3">Enquiry Submitted!</h3>
        <p className="text-sm text-ink/75 leading-relaxed mb-6 max-w-sm mx-auto">
          Thank you for opting with **Outing Obsession**. We have received your detailed requirements safely.
        </p>
        <div className="p-4 bg-surface-gray text-xs text-ink/65 rounded-lg text-left mb-6 max-w-md mx-auto space-y-1.5 border-l-4 border-primary">
          <p className="font-bold uppercase text-primary tracking-wider mb-1">What happens next?</p>
          <p>1. Our Kashmir travel desk will review your pickup points, dates, and group size.</p>
          <p>2. A custom itinerary matching your budget range will be drafted.</p>
          <p>3. We will outline direct pricing options via your WhatsApp phone or email address within **2 to 4 hours**.</p>
        </div>
        <button
          onClick={() => {
            setSubmitted(false);
            setFormData(prev => ({
              ...prev,
              name: "",
              phone: "",
              email: "",
              notes: ""
            }));
          }}
          className="px-6 py-2.5 bg-primary hover:bg-primary/95 text-white text-xs font-bold tracking-widest uppercase transition-all duration-200 rounded-md shadow-sm"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-gray-100 p-6 sm:p-8 shadow-xl relative rounded-xl ${className}`}>
      
      <div className="mb-6">
        <h3 className="text-lg font-bold text-ink uppercase tracking-wider mb-1">
          {isGeneralMode ? "Plan Your J&K Getaway" : "Book / Enquire Tour"}
        </h3>
        <p className="text-xs text-ink/65 font-normal">
          Submit this short form. Our local experts will reply custom pricing via email/WhatsApp inside 2-4 hours.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-accent/5 border-l-4 border-accent text-xs text-accent font-semibold flex items-start space-x-2 rounded-md">
          <AlertCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium text-ink/80">
        
        {/* Full Name */}
        <div>
          <label className="block text-ink font-bold uppercase tracking-wider mb-1">Full Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Rajesh Kumar"
            required
            className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-md bg-surface-gray/50 focus:bg-white transition-colors"
          />
        </div>

        {/* Contact Info (Two Columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1">Phone Number (WhatsApp) *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +91 98765 43210"
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-md bg-surface-gray/50 focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1">Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. rajesh@example.com"
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-md bg-surface-gray/50 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Package Selected (Hidden dropdown if strict, or showing custom listings) */}
        <div>
          <label className="block text-ink font-bold uppercase tracking-wider mb-1">Select Package Option</label>
          {loadingPackages ? (
            <div className="text-[10px] text-gray-400 py-1 font-normal italic">Loading packages...</div>
          ) : (
            <select
              name="package_id"
              value={formData.package_id || ""}
              onChange={handleChange}
              disabled={!!preSelectedPackageId}
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-white disabled:bg-gray-100 disabled:text-ink/60"
            >
              <option value="">-- General / Custom Enquiry (No Specific Package) --</option>
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.title} ({pkg.duration})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Travel Date Range (Two Columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1 text-primary" />
              Travel Start Date *
            </label>
            <input
              type="date"
              name="date_from"
              value={formData.date_from}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-surface-gray/50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1 text-primary" />
              Travel End Date *
            </label>
            <input
              type="date"
              name="date_to"
              value={formData.date_to}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-surface-gray/50 focus:bg-white"
            />
          </div>
        </div>

        {/* Travelers Count (Two Columns) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <Users className="w-3.5 h-3.5 mr-1 text-primary" />
              Adults * (12+ years)
            </label>
            <input
              type="number"
              name="adults"
              min="1"
              max="50"
              value={formData.adults}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-surface-gray/50 focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <Users className="w-3.5 h-3.5 mr-1 text-primary" />
              Children (0-11 years)
            </label>
            <input
              type="number"
              name="children"
              min="0"
              max="50"
              value={formData.children}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-surface-gray/50 focus:bg-white"
            />
          </div>
        </div>

        {/* Budget & Pickup Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <Briefcase className="w-3.5 h-3.5 mr-1 text-primary" />
              Estimated Budget Range
            </label>
            <select
              name="budget_range"
              value={formData.budget_range}
              onChange={handleChange}
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-white"
            >
              <option value="Economy">Economy (Budget Hotels & transport)</option>
              <option value="Mid-Range">Standard Mid-Range (3 Star Hotels)</option>
              <option value="Luxury">Premium / Luxury (4-5 Star Resorts & Private SUVs)</option>
            </select>
          </div>
          <div>
            <label className="block text-ink font-bold uppercase tracking-wider mb-1 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1 text-primary" />
              Pickup Point *
            </label>
            <select
              name="pickup_location"
              value={formData.pickup_location}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-xs font-semibold rounded-md bg-white"
            >
              <option value="Srinagar International Airport (SXR)">Srinagar Airport (SXR)</option>
              <option value="Leh Kushok Bakula Airport (IXL)">Leh Airport (IXL)</option>
              <option value="Jammu Tawi Railway Station (JAT)">Jammu Tawi Railway Station</option>
              <option value="Katra Railway Station (SVDK)">Katra Railway Station (Vaishno Devi)</option>
              <option value="Custom Srinagar Hotel location">Srinagar Hotel / Houseboat</option>
            </select>
          </div>
        </div>

        {/* Special Requests or Notes */}
        <div>
          <label className="block text-ink font-bold uppercase tracking-wider mb-1">Special Requests / Customize Itinerary</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            placeholder="e.g. Want houseboat flower bed decorations, vegetarian meals only, or want to add Turtuk border trip..."
            className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-md"
          ></textarea>
        </div>

        {/* Submission Button */}
        <button
          type="submit"
          disabled={loadingSubmit}
          className="w-full py-3 bg-accent hover:opacity-90 font-bold uppercase tracking-widest text-white flex items-center justify-center transition-all duration-200 rounded-md disabled:bg-primary/50 shadow-sm animate-fade-in"
        >
          {loadingSubmit ? (
            <span className="flex items-center space-x-1.5 animate-pulse">
              <span>Sending enquiry...</span>
            </span>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              <span>Get Custom Quote</span>
            </>
          )}
        </button>

        <div className="text-center mt-2.5">
          <Link 
            to="/terms" 
            className="text-[9px] text-primary/70 hover:text-[#F1191C] hover:underline font-bold uppercase tracking-wider transition-colors"
          >
            *T&C apply
          </Link>
        </div>

      </form>
    </div>
  );
}
