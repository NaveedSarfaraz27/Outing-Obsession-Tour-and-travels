import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Compass, LayoutDashboard, CalendarRange, FolderGit, LogOut, Settings2, 
  TrendingUp, Table, CheckSquare, Plus, Trash2, Edit3, X, Image as ImageIcon, 
  AlertTriangle, Check, Phone, Mail, HelpCircle, RotateCw, MapPin, Users
} from "lucide-react";
import { TravelPackage, Booking, ItineraryDay, Inclusion, Exclusion } from "../types";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [adminEmail, setAdminEmail] = useState("");
  
  // Tab views: 'dashboard' | 'packages' | 'settings'
  const [activeTab, setActiveTab] = useState<"dashboard" | "packages" | "settings">("dashboard");

  // Core Lists from server
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(false);

  // States for actions
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Package Form State
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null); // Null means adding new
  const [uploadingImage, setUploadingImage] = useState(false);

  // Default initial package form
  const [pkgForm, setPkgForm] = useState({
    title: "",
    slug: "",
    category: "Family" as string,
    duration: "5 Days / 4 Nights",
    price: 15000,
    highlight: "",
    overview: "",
    best_time: "April to October",
    pickup_point: "Srinagar International Airport (SXR)",
    group_size: "2–8 Pax",
    image_url: "",
    offer: "",
    itinerary: [] as ItineraryDay[],
    inclusions: [] as Inclusion[],
    exclusions: [] as Exclusion[]
  });

  // Settings State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Check login validation
  useEffect(() => {
    const token = localStorage.getItem("outing_obsession_token");
    const email = localStorage.getItem("outing_obsession_admin_email");
    
    if (!token) {
      navigate("/admin-login");
    } else {
      setAdminEmail(email || "admin@outingobsession.com");
      fetchDashboardData();
    }
  }, [navigate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [bookingsRes, packagesRes] = await Promise.all([
        fetch("/api/bookings"),
        fetch("/api/packages")
      ]);

      const bkData = await bookingsRes.json();
      const pkgData = await packagesRes.json();

      if (Array.isArray(bkData)) setBookings(bkData);
      if (Array.isArray(pkgData)) setPackages(pkgData);
    } catch (err: any) {
      setErrorMsg("Failed to fetch statistics and listings from server.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("outing_obsession_token");
    localStorage.removeItem("outing_obsession_admin_email");
    navigate("/admin-login");
  };

  // 1. DYNAMIC STATS COMPUTATIONS
  const totalEnquiries = bookings.filter(b => b.status === "enquiry").length;
  const totalConfirmed = bookings.filter(b => b.status === "confirmed").length;
  const pendingPayments = bookings.filter(b => b.status === "pending_payment").length;
  const activePackagesCount = packages.length;

  const currentMonthBookingsCount = bookings.filter(b => {
    if (!b.created_at) return false;
    const date = new Date(b.created_at);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  // 2. CHANGE BOOKING STATUS
  const handleStatusChange = async (bookingId: string, itemIdx: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update status");
      }

      // Update local state smoothly
      const updatedBookings = [...bookings];
      updatedBookings[itemIdx].status = newStatus as any;
      setBookings(updatedBookings);
    } catch (err: any) {
      alert("Error changing state: " + err.message);
    }
  };

  // 3. IMAGE UPLOAD HANDLER (BASE64 FILE READER)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const reader = new FileReader();
    
    reader.onloadend = async () => {
      try {
        const base64Data = (reader.result as string).split(",")[1];
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            type: file.type,
            data: base64Data
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }

        setPkgForm(prev => ({ ...prev, image_url: data.url }));
        setSuccessMsg("Photo uploaded successfully! Preview registered in form.");
      } catch (err: any) {
        alert("Image upload fail: " + err.message);
      } finally {
        setUploadingImage(false);
      }
    };

    reader.readAsDataURL(file);
  };

  // 4. ITINERARY ROW BUILDERS
  const addItineraryDay = () => {
    const nextDay = pkgForm.itinerary.length + 1;
    setPkgForm(prev => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        { day_number: nextDay, title: `Day ${nextDay}: Title Here`, description: "Detailed day itinerary description goes here..." }
      ]
    }));
  };

  const removeLastItineraryDay = () => {
    if (pkgForm.itinerary.length === 0) return;
    setPkgForm(prev => ({
      ...prev,
      itinerary: prev.itinerary.slice(0, -1)
    }));
  };

  const updateItineraryDay = (idx: number, field: "title" | "description", val: string) => {
    const updated = [...pkgForm.itinerary];
    updated[idx] = { ...updated[idx], [field]: val };
    setPkgForm(prev => ({ ...prev, itinerary: updated }));
  };

  // 5. INCLUSIONS ROW BUILDERS
  const addInclusion = () => {
    setPkgForm(prev => ({
      ...prev,
      inclusions: [...prev.inclusions, { text: "New inclusion line item text" }]
    }));
  };

  const removeInclusion = (idx: number) => {
    setPkgForm(prev => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== idx)
    }));
  };

  const updateInclusion = (idx: number, val: string) => {
    const updated = [...pkgForm.inclusions];
    updated[idx] = { text: val };
    setPkgForm(prev => ({ ...prev, inclusions: updated }));
  };

  // 6. EXCLUSIONS ROW BUILDERS
  const addExclusion = () => {
    setPkgForm(prev => ({
      ...prev,
      exclusions: [...prev.exclusions, { text: "New exclusion line item text" }]
    }));
  };

  const removeExclusion = (idx: number) => {
    setPkgForm(prev => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== idx)
    }));
  };

  const updateExclusion = (idx: number, val: string) => {
    const updated = [...pkgForm.exclusions];
    updated[idx] = { text: val };
    setPkgForm(prev => ({ ...prev, exclusions: updated }));
  };

  // 7. PRE FILL FOR EDITING
  const handleEditClick = (pkg: TravelPackage) => {
    setEditingPkgId(pkg.id);
    setPkgForm({
      title: pkg.title,
      slug: pkg.slug,
      category: pkg.category,
      duration: pkg.duration,
      price: pkg.price,
      highlight: pkg.highlight || "",
      overview: pkg.overview || "",
      best_time: pkg.best_time || "",
      pickup_point: pkg.pickup_point || "",
      group_size: pkg.group_size || "",
      image_url: pkg.image_url || "",
      offer: pkg.offer || "",
      itinerary: pkg.itinerary || [],
      inclusions: pkg.inclusions || [],
      exclusions: pkg.exclusions || []
    });
    setSuccessMsg(null);
    setErrorMsg(null);
    setShowPkgForm(true);
  };

  // Open empty form for adding
  const handleAddNewClick = () => {
    setEditingPkgId(null);
    setPkgForm({
      title: "",
      slug: "",
      category: "Family",
      duration: "5 Days / 4 Nights",
      price: 15000,
      highlight: "",
      overview: "",
      best_time: "April to October",
      pickup_point: "Srinagar International Airport (SXR)",
      group_size: "2–8 Pax",
      image_url: "",
      offer: "",
      itinerary: [],
      inclusions: [],
      exclusions: []
    });
    setSuccessMsg(null);
    setErrorMsg(null);
    setShowPkgForm(true);
  };

  // 8. SUBMIT PACKAGE FORM (ADD OR UPDATE)
  const handlePackageFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!pkgForm.title.trim() || !pkgForm.slug.trim()) {
      setErrorMsg("Title and Slug parameters are required.");
      return;
    }

    try {
      const url = editingPkgId ? `/api/packages/${editingPkgId}` : "/api/packages";
      const method = editingPkgId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pkgForm)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Package saving failed");
      }

      setSuccessMsg(editingPkgId ? "Package updated successfully!" : "New Travel Package registered successfully!");
      setShowPkgForm(false);
      fetchDashboardData();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to commit package edits.");
    }
  };

  // 9. DELETE PACKAGE
  const handleDeletePackage = async (id: string, name: string) => {
    const confirm = window.confirm(`Are you absolutely sure you want to delete "${name}"? This will erase related itinerary schedule and inclusions permanently.`);
    if (!confirm) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/packages/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Delete failed");
      }

      setSuccessMsg(`"${name}" deleted successfully.`);
      fetchDashboardData();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to process deletions.");
    }
  };

  // 10. CHANGE PASSWORD
  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    try {
      const token = localStorage.getItem("outing_obsession_token");
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to commit new password settings.");
      }

      setSuccessMsg("Administrator password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setErrorMsg(err.message || "Credential change request rejected.");
    }
  };

  return (
    <div className="pt-24 min-h-screen bg-slate-100 flex flex-col font-sans text-xs">
      
      {/* TOP COMPRESS BRANDING BAR */}
      <div className="bg-ink text-white px-4 sm:px-8 py-3.5 flex justify-between items-center select-none border-b border-white/5">
        <div className="flex items-center space-x-2">
          <Compass className="w-5 h-5 text-primary" />
          <span className="font-extrabold uppercase tracking-widest text-[11px]">
            Outing Obsession Terminal
          </span>
          <span className="bg-primary/20 text-primary text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase">
            Active session
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline text-[10px] uppercase font-bold text-white/60">
            email: <strong className="text-white font-normal lowercase">{adminEmail}</strong>
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-1 hover:text-accent font-bold uppercase tracking-wider text-[10px] text-white/80 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* LOWER GRID LAYOUT */}
      <div className="flex flex-col lg:flex-row flex-1">
        
        {/* SIDEBAR NAVIGATION CONTROL */}
        <aside className="w-full lg:w-64 bg-white border-r border-gray-200 p-4 lg:p-6 flex flex-col space-y-2">
          <button
            onClick={() => { setActiveTab("dashboard"); setShowPkgForm(false); setErrorMsg(null); setSuccessMsg(null); }}
            className={`w-full py-3.5 px-4 font-bold uppercase tracking-wider flex items-center space-x-2.5 rounded-none transition-colors text-left ${
              activeTab === "dashboard" ? "bg-primary text-white" : "hover:bg-slate-50 text-ink/75"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Bookings & Stats</span>
          </button>
          <button
            onClick={() => { setActiveTab("packages"); setErrorMsg(null); setSuccessMsg(null); }}
            className={`w-full py-3.5 px-4 font-bold uppercase tracking-wider flex items-center space-x-2.5 rounded-none transition-colors text-left ${
              activeTab === "packages" ? "bg-primary text-white" : "hover:bg-slate-50 text-ink/75"
            }`}
          >
            <FolderGit className="w-4 h-4" />
            <span>Packages Desk</span>
          </button>
          <button
            onClick={() => { setActiveTab("settings"); setShowPkgForm(false); setErrorMsg(null); setSuccessMsg(null); }}
            className={`w-full py-3.5 px-4 font-bold uppercase tracking-wider flex items-center space-x-2.5 rounded-none transition-colors text-left ${
              activeTab === "settings" ? "bg-primary text-white" : "hover:bg-slate-50 text-ink/75"
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span>Access Settings</span>
          </button>
          
          <div className="pt-6 border-t border-gray-100 flex-1 flex flex-col justify-end text-[10px] text-ink/45 space-y-1">
            <p className="font-extrabold uppercase text-primary">Local system notice</p>
            <p>Email: admin@outingobsession.com</p>
            <p className="italic font-normal">State structure is secured via localized JSON fallback caching.</p>
          </div>
        </aside>

        {/* MAIN PANEL CONTENT */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
          
          {/* Messages Alerts */}
          {errorMsg && (
            <div className="mb-6 p-4 bg-accent/5 border-l-4 border-accent font-semibold text-accent flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 font-semibold text-green-700 flex items-start space-x-2">
              <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5 animate-bounce" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Load indicator */}
          {loading && (
            <div className="mb-6 p-4 bg-primary/5 text-primary text-center font-bold uppercase tracking-widest animate-pulse">
              Re-synchronizing local datastores...
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 1: DASHBOARD STATS & BOOKINGS */}
          {/* ======================================================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                
                <div className="bg-white border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-ink/50 uppercase tracking-wider block">New Enquiries</span>
                  <p className="text-3xl font-black font-montserrat text-primary mt-2">{totalEnquiries}</p>
                  <p className="text-[9px] text-ink/40 font-semibold uppercase mt-1">Awaiting attention</p>
                </div>

                <div className="bg-white border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-ink/50 uppercase tracking-wider block">Active Packages</span>
                  <p className="text-3xl font-black font-montserrat text-ink mt-2">{activePackagesCount}</p>
                  <p className="text-[9px] text-ink/40 font-semibold uppercase mt-1">Available on site</p>
                </div>

                <div className="bg-white border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-ink/50 uppercase tracking-wider block">Confirmed Tours</span>
                  <p className="text-3xl font-black font-montserrat text-green-600 mt-2">{totalConfirmed}</p>
                  <p className="text-[9px] text-green-600/60 font-semibold uppercase mt-1">Payment resolved</p>
                </div>

                <div className="bg-white border border-gray-200 p-4 shadow-sm flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-ink/50 uppercase tracking-wider block">Pending Payments</span>
                  <p className="text-3xl font-black font-montserrat text-amber-500 mt-2">{pendingPayments}</p>
                  <p className="text-[9px] text-amber-500/60 font-semibold uppercase mt-1">Invoices out</p>
                </div>

                <div className="bg-white border border-gray-250 p-4 shadow-sm flex flex-col justify-between col-span-2 md:col-span-1 bg-primary/5 border-primary/20">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">Bookings (Month)</span>
                  <p className="text-3xl font-black font-montserrat text-primary mt-2">{currentMonthBookingsCount}</p>
                  <p className="text-[9px] text-primary/60 font-semibold uppercase mt-1">June 2026 Metrics</p>
                </div>

              </div>

              {/* Bookings / Enquiries list table */}
              <div className="bg-white border border-gray-200 p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink flex items-center">
                    <Table className="w-4 h-4 text-primary mr-1.5" /> Recent Travel Enquiries ({bookings.length})
                  </h3>
                  <button
                    onClick={fetchDashboardData}
                    className="p-1 px-2 border border-gray-200 hover:border-gray-500 hover:bg-slate-50 inline-flex items-center tracking-widest uppercase text-[9px] font-bold text-ink"
                  >
                    <RotateCw className="w-3 h-3 mr-1" /> Refresh
                  </button>
                </div>

                {bookings.length === 0 ? (
                  <div className="p-10 text-center bg-slate-50 border border-dashed border-gray-100 italic text-ink/55 hover:bg-white transition-colors duration-200">
                    No travel bookings received yet. Any public submissions on detail or contact pages display immediately here.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                      <thead>
                        <tr className="bg-slate-50 uppercase tracking-wider font-bold text-ink/60 border-b border-gray-200">
                          <th className="py-3 px-3">Enquirer details</th>
                          <th className="py-3 px-3">Selected tour option</th>
                          <th className="py-3 px-3">Travel dates</th>
                          <th className="py-3 px-3 text-center">Travellers</th>
                          <th className="py-3 px-3">Pickup & Budget</th>
                          <th className="py-3 px-3">User requests</th>
                          <th className="py-3 px-3">Billing Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium text-ink/80 text-xs">
                        {bookings.map((b, idx) => (
                          <tr key={b.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                            
                            {/* Enquirer details */}
                            <td className="py-4 px-3 space-y-1 max-w-[200px]">
                              <p className="font-extrabold text-ink uppercase tracking-wide leading-none">{b.name}</p>
                              <p className="text-[10px] text-ink/65 flex items-center">
                                <Phone className="w-3 h-3 text-primary mr-1 flex-shrink-0" /> {b.phone}
                              </p>
                              <p className="text-[10px] text-ink/60 flex items-center lowercase font-normal">
                                <Mail className="w-3 h-3 text-primary mr-1 flex-shrink-0" /> {b.email}
                              </p>
                            </td>

                            {/* Tour Option */}
                            <td className="py-4 px-3">
                              <span className="font-bold text-ink uppercase tracking-wider block">
                                {b.package_title || "General / Custom Trip"}
                              </span>
                              <span className="text-[9px] text-[#1DA8D5] font-semibold tracking-wider uppercase block">
                                REF: {b.id}
                              </span>
                            </td>

                            {/* Dates */}
                            <td className="py-4 px-3 font-semibold font-montserrat">
                              {b.date_from} <span className="text-gray-400">to</span> {b.date_to}
                            </td>

                            {/* Travelers count */}
                            <td className="py-4 px-3 text-center font-bold">
                              <span className="text-ink">{b.adults} Adults</span>
                              {b.children > 0 && <span className="text-primary block text-[10px] font-semibold">+{b.children} kids</span>}
                            </td>

                            {/* Pickup and Budget */}
                            <td className="py-4 px-3 space-y-1">
                              <span className="text-[10px] font-bold uppercase bg-slate-100 text-ink/70 px-1.5 py-0.5 rounded-sm inline-flex items-center">
                                <MapPin className="w-3 h-3 text-primary mr-0.5" /> {b.pickup_location.split('(')[0]}
                              </span>
                              <span className="text-[9px] font-bold uppercase tracking-wider text-primary block">
                                Budget: {b.budget_range}
                              </span>
                            </td>

                            {/* Special requests */}
                            <td className="py-4 px-3 max-w-[220px]">
                              {b.notes ? (
                                <p className="leading-relaxed line-clamp-2 italic text-ink/75 font-normal">&ldquo;{b.notes}&rdquo;</p>
                              ) : (
                                <span className="text-gray-400 italic font-normal">None</span>
                              )}
                            </td>

                            {/* Billing Status update dropdown */}
                            <td className="py-4 px-3">
                              <select
                                value={b.status}
                                onChange={(e) => handleStatusChange(b.id, idx, e.target.value)}
                                className={`text-[10px] font-black uppercase tracking-widest px-2 py-1.5 border focus:outline-none rounded-none font-montserrat ${
                                  b.status === "enquiry" ? "border-primary text-primary bg-white" : 
                                  b.status === "pending_payment" ? "border-amber-400 text-amber-600 bg-white" : 
                                  "border-green-500 bg-green-500 text-white"
                                }`}
                              >
                                <option value="enquiry" className="text-gray-900 bg-white font-semibold">Enquiry</option>
                                <option value="pending_payment" className="text-gray-900 bg-white font-semibold">Pending Payment</option>
                                <option value="confirmed" className="text-gray-900 bg-white font-semibold">Confirmed</option>
                              </select>
                            </td>

                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: PACKAGES DESK */}
          {/* ======================================================== */}
          {activeTab === "packages" && (
            <div className="space-y-8 animate-fade-in pb-12">
              
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-ink flex items-center">
                  <FolderGit className="w-4 h-4 text-primary mr-1.5" /> Srinagar Packages Catalogue ({packages.length})
                </h3>
                {!showPkgForm && (
                  <button
                    onClick={handleAddNewClick}
                    className="px-4 py-2 bg-primary hover:bg-primary/95 text-white flex items-center space-x-1 font-bold uppercase tracking-widest text-[9px] rounded-none shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Package</span>
                  </button>
                )}
              </div>

              {/* DYNAMIC FORMS ACCORDION */}
              {showPkgForm && (
                <div className="bg-white border border-gray-250 p-6 shadow-md relative animate-fade-in border-t-4 border-primary">
                  <button
                    onClick={() => setShowPkgForm(false)}
                    className="absolute top-4 right-4 text-ink/50 hover:text-ink"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <h4 className="text-xs font-black uppercase tracking-widest text-ink mb-6 border-b border-gray-150 pb-2">
                    {editingPkgId ? `Edit Travel Package Specs: ${pkgForm.title}` : "Create New Tour Package"}
                  </h4>

                  <form onSubmit={handlePackageFormSubmit} className="space-y-6 text-xs text-ink/80 font-semibold uppercase tracking-wider">
                    
                    {/* Part 1: Row A - Basic info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">Package Title *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPkgForm(prev => ({ 
                              ...prev, 
                              title: val,
                              slug: val.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "")
                            }));
                          }}
                          placeholder="e.g. Sonmarg Glacier Walk"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-normal font-montserrat rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">SEO Slug (Auto-generated) *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.slug}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, slug: e.target.value }))}
                          placeholder="e.g. sonmarg-glacier-walk"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium font-mono text-ink/70 rounded-none lowercase bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">Category *</label>
                        <select
                          value={["Family", "Adventure", "Honeymoon", "Pilgrimage", "Group Tours"].includes(pkgForm.category) ? pkgForm.category : "Custom"}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "Custom") {
                              setPkgForm(prev => ({ ...prev, category: "" }));
                            } else {
                              setPkgForm(prev => ({ ...prev, category: val }));
                            }
                          }}
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-bold bg-white rounded-none"
                        >
                          <option value="Family">Family</option>
                          <option value="Adventure">Adventure</option>
                          <option value="Honeymoon">Honeymoon</option>
                          <option value="Pilgrimage">Pilgrimage</option>
                          <option value="Group Tours">Group Tours</option>
                          <option value="Custom">Custom (Write below)...</option>
                        </select>
                        {!["Family", "Adventure", "Honeymoon", "Pilgrimage", "Group Tours"].includes(pkgForm.category) && (
                          <input
                            type="text"
                            required
                            value={pkgForm.category}
                            onChange={(e) => setPkgForm(prev => ({ ...prev, category: e.target.value }))}
                            placeholder="Type custom category e.g. Trekking"
                            className="mt-1.5 w-full px-3 py-2 border border-[#f1191c]/40 focus:outline-none focus:border-primary text-xs font-semibold rounded-none bg-white animate-fade-in"
                          />
                        )}
                      </div>
                    </div>

                    {/* Part 2: Row B - Logistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-ink mb-1 font-extrabold font-montserrat">Duration *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.duration}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, duration: e.target.value }))}
                          placeholder="e.g. 5 Days / 4 Nights"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold font-montserrat">Direct price (INR) *</label>
                        <input
                          type="number"
                          required
                          value={pkgForm.price}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, price: Number(e.target.value) }))}
                          placeholder="e.g. 15499"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-bold rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">Group capacities *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.group_size}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, group_size: e.target.value }))}
                          placeholder="e.g. Up to 8 Pax"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">Pickup location *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.pickup_point}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, pickup_point: e.target.value }))}
                          placeholder="e.g. Srinagar Airport"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium rounded-none"
                        />
                      </div>
                    </div>

                    {/* Highlights, best time, and offer */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-ink mb-1 font-extrabold">One-liner Highlight / Subtitle *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.highlight}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, highlight: e.target.value }))}
                          placeholder="e.g. Romantic Dal Lake Houseboat stay and local custom Shikara drives."
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-ink mb-1 font-extrabold">Best Season window *</label>
                        <input
                          type="text"
                          required
                          value={pkgForm.best_time}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, best_time: e.target.value }))}
                          placeholder="e.g. April to September"
                          className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-medium rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[#f1191c] mb-1 font-black">Offer Label (e.g. 15% OFF)</label>
                        <input
                          type="text"
                          value={pkgForm.offer}
                          onChange={(e) => setPkgForm(prev => ({ ...prev, offer: e.target.value }))}
                          placeholder="e.g. 15% OFF or BEST SELLER"
                          className="w-full px-3 py-2 border border-[#f1191c]/20 focus:outline-none focus:border-[#f1191c] text-xs font-bold rounded-none bg-white text-[#f1191c]"
                        />
                      </div>
                    </div>

                    {/* Overview description */}
                    <div>
                      <label className="block text-ink mb-1 font-extrabold pb-0.5">Comprehensive overview text *</label>
                      <textarea
                        required
                        value={pkgForm.overview}
                        onChange={(e) => setPkgForm(prev => ({ ...prev, overview: e.target.value }))}
                        rows={3}
                        placeholder="Detail the complete geographic sights, hotel qualities, and transport logistics here..."
                        className="w-full px-3 py-2 border border-gray-200 focus:outline-none focus:border-primary text-xs font-normal rounded-none leading-relaxed"
                      ></textarea>
                    </div>

                    {/* Integrated FileReader Image Uploader */}
                    <div className="bg-slate-50 p-4 border border-gray-200">
                      <span className="block text-ink mb-1.5 font-extrabold flex items-center">
                        <ImageIcon className="w-4 h-4 text-primary mr-1 flex-shrink-0" />
                        Package visual photo uploader (Supports Supabase storage setup)
                      </span>
                      
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="text-xs font-normal"
                        />
                        {uploadingImage ? (
                          <span className="text-[10px] text-primary italic animate-ping">Uploading file data...</span>
                        ) : pkgForm.image_url ? (
                          <div className="flex items-center space-x-2">
                            <span className="text-[9px] text-green-600 bg-green-50 px-2 py-1 font-bold border border-green-200">
                              Uploaded: {pkgForm.image_url}
                            </span>
                            <button
                              type="button"
                              onClick={() => setPkgForm(prev => ({ ...prev, image_url: "" }))}
                              className="text-accent hover:underline text-[10px] font-bold"
                            >
                              Reset
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-ink/50 font-normal">No file chosen. Settle with standard solid-color placeholders on save.</span>
                        )}
                      </div>
                    </div>

                    {/* DAY BY DAY SCHEDULE DYNAMICS (Day lists) */}
                    <div className="p-4 bg-slate-50 border border-gray-200">
                      <div className="flex justify-between items-center mb-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-ink font-montserrat">
                          Day-by-Day schedule ({pkgForm.itinerary.length} Days)
                        </h5>
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={removeLastItineraryDay}
                            disabled={pkgForm.itinerary.length === 0}
                            className="px-2.5 py-1 bg-accent/10 text-accent hover:bg-accent/20 text-[9px] font-bold uppercase tracking-widest rounded-none"
                          >
                            Remove Last
                          </button>
                          <button
                            type="button"
                            onClick={addItineraryDay}
                            className="px-2.5 py-1 bg-primary text-white hover:bg-primary/95 text-[9px] font-bold uppercase tracking-widest rounded-none"
                          >
                            Add Day
                          </button>
                        </div>
                      </div>

                      {pkgForm.itinerary.length === 0 ? (
                        <p className="text-[10px] text-gray-500 italic pb-2 text-center">No itinerary schedule items yet. Append your first day click above.</p>
                      ) : (
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 pb-2">
                          {pkgForm.itinerary.map((day, dIdx) => (
                            <div key={dIdx} className="bg-white border p-3 flex flex-col space-y-2 relative border-l-4 border-l-primary">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-primary font-montserrat">DAY {day.day_number}</span>
                              </div>
                              <input
                                type="text"
                                value={day.title}
                                onChange={(e) => updateItineraryDay(dIdx, "title", e.target.value)}
                                placeholder="Day title e.g. Drive to Pahalgam"
                                className="w-full px-2 py-1.5 border text-xs font-semibold rounded-none"
                              />
                              <textarea
                                value={day.description}
                                onChange={(e) => updateItineraryDay(dIdx, "description", e.target.value)}
                                placeholder="Day schedules specs and logistics details..."
                                rows={2}
                                className="w-full px-2 py-1.5 border text-xs font-normal rounded-none"
                              ></textarea>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* INCLUSIONS & EXCLUSIONS DYNAMIC ROW SPLICERS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 border border-gray-200">
                      
                      {/* Inclusions */}
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <h5 className="text-[10px] font-black uppercase tracking-widest text-primary font-montserrat">Inclusions ({pkgForm.inclusions.length})</h5>
                          <button
                            type="button"
                            onClick={addInclusion}
                            className="px-2 py-0.5 bg-primary text-white font-bold text-[9px] tracking-widest uppercase rounded-none"
                          >
                            Add +
                          </button>
                        </div>

                        <div className="space-y-2">
                          {pkgForm.inclusions.map((inc, index) => (
                            <div key={index} className="flex items-center space-x-1.5">
                              <input
                                type="text"
                                value={inc.text}
                                onChange={(e) => updateInclusion(index, e.target.value)}
                                className="flex-1 px-2.5 py-1.5 border text-xs font-normal bg-white rounded-none"
                              />
                              <button
                                type="button"
                                onClick={() => removeInclusion(index)}
                                className="text-accent hover:text-red-700 p-1 flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Exclusions */}
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <h5 className="text-[10px] font-black uppercase tracking-widest text-accent font-montserrat">Exclusions ({pkgForm.exclusions.length})</h5>
                          <button
                            type="button"
                            onClick={addExclusion}
                            className="px-2 py-0.5 bg-accent text-white font-bold text-[9px] tracking-widest uppercase rounded-none"
                          >
                            Add +
                          </button>
                        </div>

                        <div className="space-y-2">
                          {pkgForm.exclusions.map((exc, index) => (
                            <div key={index} className="flex items-center space-x-1.5">
                              <input
                                type="text"
                                value={exc.text}
                                onChange={(e) => updateExclusion(index, e.target.value)}
                                className="flex-1 px-2.5 py-1.5 border text-xs font-normal bg-white rounded-none"
                              />
                              <button
                                type="button"
                                onClick={() => removeExclusion(index)}
                                className="text-accent hover:text-red-700 p-1 flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    {/* Saving triggers */}
                    <div className="flex space-x-4 pt-4 border-t border-gray-150 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowPkgForm(false)}
                        className="px-6 py-3 border border-gray-300 hover:bg-slate-50 font-bold uppercase tracking-widest text-[9px] rounded-none"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-8 py-3 bg-primary hover:bg-primary/95 text-white font-bold uppercase tracking-widest text-[9px] rounded-none shadow-md"
                      >
                        {editingPkgId ? "Store Changes" : "Create New Package"}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {/* LIST OF CATALOG PACKAGES */}
              <div className="bg-white border border-gray-100 p-6 shadow-sm">
                {packages.length === 0 ? (
                  <div className="p-10 text-center text-gray-400 italic">No packages configured. Click Create New above.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {packages.map((pkg) => (
                      <div key={pkg.id} className="border border-gray-200 p-4 bg-slate-50 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex flex-wrap gap-1.5">
                              <span className="text-[9px] font-extrabold uppercase bg-primary/10 text-primary px-2 py-0.5 rounded-sm font-montserrat">
                                {pkg.category}
                              </span>
                              {pkg.offer && (
                                <span className="text-[9px] font-extrabold uppercase bg-[#f1191c]/10 text-[#f1191c] px-2 py-0.5 rounded-sm font-montserrat">
                                  {pkg.offer}
                                </span>
                              )}
                            </div>
                            <span className="text-[9px] font-bold text-ink/40 font-mono">ID: {pkg.id}</span>
                          </div>
                          
                          <h4 className="text-sm font-bold uppercase text-ink mb-1 tracking-tight line-clamp-1 font-montserrat">{pkg.title}</h4>
                          <p className="text-[10px] text-ink/75 mb-3 lowercase font-mono">/{pkg.slug}</p>
                          
                          <div className="space-y-1 my-3 bg-white p-2.5 border text-[10px] text-ink/65 list-none font-medium">
                            <li className="flex justify-between"><span>Duration:</span> <strong className="text-ink uppercase">{pkg.duration}</strong></li>
                            <li className="flex justify-between"><span>Starts from:</span> <strong className="text-ink font-montserrat">₹{pkg.price.toLocaleString()}</strong></li>
                            <li className="flex justify-between"><span>Group:</span> <strong className="text-ink uppercase">{pkg.group_size}</strong></li>
                            <li className="flex justify-between"><span>Pickup:</span> <strong className="text-ink font-normal">{pkg.pickup_point}</strong></li>
                          </div>
                        </div>

                        <div className="flex pt-3 border-t border-gray-200 space-x-2">
                          <button
                            onClick={() => handleEditClick(pkg)}
                            className="w-1/2 py-2 bg-white text-primary border border-primary hover:bg-primary/5 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center rounded-none"
                          >
                            <Edit3 className="w-3 h-3 mr-1" /> Edit Specs
                          </button>
                          <button
                            onClick={() => handleDeletePackage(pkg.id, pkg.title)}
                            className="w-1/2 py-2 bg-accent/5 hover:bg-accent text-accent hover:text-white border border-accent/20 hover:border-accent font-bold uppercase tracking-widest text-[9px] flex items-center justify-center rounded-none transition-colors"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: ADMIN ACCESS SETTINGS */}
          {/* ======================================================== */}
          {activeTab === "settings" && (
            <div className="space-y-8 animate-fade-in max-w-xl mx-auto py-8">
              
              <div className="bg-white border border-gray-200 p-6 sm:p-10 shadow-md">
                <h3 className="text-sm font-black uppercase tracking-widest text-ink mb-6 border-b border-gray-150 pb-2 flex items-center">
                  <Settings2 className="w-5 h-5 text-primary mr-1.5" /> Access Credentials
                </h3>

                <form onSubmit={handlePasswordChangeSubmit} className="space-y-6 text-xs text-ink/80 font-bold uppercase tracking-wider">
                  
                  {/* Immutable Email read-only fields */}
                  <div>
                    <label className="block text-ink/50 mb-1">Registered Administrator Email (Immutable)</label>
                    <input
                      type="text"
                      disabled
                      value={adminEmail}
                      className="w-full px-3 py-2.5 border border-gray-200 bg-slate-100 text-ink/50 cursor-not-allowed font-medium rounded-none text-sm lowercase"
                    />
                    <span className="text-[9px] text-[#1DA8D5] mt-1.5 block leading-relaxed italic lowercase">
                      * This email field is strictly non-editable and locked at database/business logic layers for security compliance on Hostinger.
                    </span>
                  </div>

                  {/* Change Password fields */}
                  <div className="space-y-4 pt-4 border-t border-gray-150">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-ink font-montserrat">Update Account Password</h4>
                    
                    <div>
                      <label className="block text-ink mb-1">New Password (Min 6 characters)</label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
                      />
                    </div>

                    <div>
                      <label className="block text-ink mb-1">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 border border-gray-200 focus:outline-none focus:border-primary text-sm font-normal rounded-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-primary hover:bg-primary/95 text-white font-bold uppercase tracking-widest text-xs transition duration-200 rounded-none shadow-sm"
                  >
                    Commit Settings update
                  </button>

                </form>
              </div>

            </div>
          )}

        </main>
      </div>
      
    </div>
  );
}
