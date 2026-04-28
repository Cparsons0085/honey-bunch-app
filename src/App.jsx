import React, { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarDays, MapPin, Phone, PlusCircle, ChevronLeft, ChevronRight, Clock3, Pencil, Camera, CheckCircle2, ArrowLeft, ArrowRight, ClipboardList, BellRing, Route } from "lucide-react";

const categoryColors = {
  tree: "bg-green-700 text-white",
  lawn: "bg-lime-400 text-black",
};

const statusOptions = ["To Do", "Scheduled", "Confirmed", "On the Way", "In Progress", "Completed", "Payment Pending", "Paid", "Canceled"];
const paymentOptions = ["Unpaid", "Partial", "Paid"];
const schedulingOptions = ["Needs Info", "Needs Call", "Needs Scheduling", "Scheduled"];
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parseDateString(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDate(s) {
  if (!s) return "";
  const [y, m, d] = s.split("-");
  return `${m}-${d}-${y}`;
}

function buildCalendarDays(viewMonth) {
  const y = viewMonth.getFullYear();
  const m = viewMonth.getMonth();
  const first = new Date(y, m, 1);
  const start = first.getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < start; i += 1) cells.push(null);
  for (let d = 1; d <= days; d += 1) cells.push(new Date(y, m, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function parseStartMinutes(timeWindow) {
  if (!timeWindow || timeWindow === "TBD") return 9999;
  const start = timeWindow.split(" - ")[0]?.trim();
  if (!start) return 9999;
  const [time, meridiem] = start.split(" ");
  if (!time || !meridiem) return 9999;
  let [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return 9999;
  const upper = meridiem.toUpperCase();
  if (upper === "PM" && hours !== 12) hours += 12;
  if (upper === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

const initialJobs = [
  {
    id: 101,
    category: "lawn",
    customerName: "Brenda Kirkpatrick",
    phone: "(270) 427-6525",
    address: "Wood Haven",
    services: ["Property Line Cleanup"],
    scheduledDate: "2026-04-01",
    timeWindow: "TBD",
    quotedPrice: 0,
    amountPaid: 0,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Earlier completed job. Property line cleanup.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 102,
    category: "lawn",
    customerName: "Brenda Kirkpatrick",
    phone: "(270) 427-6525",
    address: "Wood Haven",
    services: ["Aerate Yard", "Seed Yard", "Fertilize Yard"],
    scheduledDate: "2026-04-07",
    timeWindow: "TBD",
    quotedPrice: 150,
    amountPaid: 150,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Second completed job. Aerated, seeded, and fertilized yard. Paid $150.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 103,
    category: "lawn",
    customerName: "Kathy Haile",
    phone: "(270) 427-0311",
    address: "Wood Haven",
    services: ["Seasonal Yard Prep", "Hedge Trimming"],
    scheduledDate: "2026-04-01",
    timeWindow: "TBD",
    quotedPrice: 0,
    amountPaid: 0,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Earlier completed job. Seasonal yard prep means blowing and sweeping yard debris to promote good grass growth. Customers love how it looks.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 104,
    category: "lawn",
    customerName: "Kathy Haile",
    phone: "(270) 427-0311",
    address: "Wood Haven",
    services: ["Aerate Yard", "Seed Yard", "Fertilize Yard"],
    scheduledDate: "2026-04-07",
    timeWindow: "TBD",
    quotedPrice: 150,
    amountPaid: 150,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Second completed job. Aerated, seeded, and fertilized yard. Paid $150.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 105,
    category: "tree",
    customerName: "Beth Biggerstaff",
    phone: "(270) 777-5676",
    address: "Mudlick School Rd.",
    services: ["Tree Removal"],
    scheduledDate: "2026-04-03",
    timeWindow: "TBD",
    quotedPrice: 1000,
    amountPaid: 1000,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Tree removal x3. Cut and leave. Paid $1000.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 106,
    category: "lawn",
    customerName: "Corey Case",
    phone: "(270) 406-8214",
    address: "Gamaliel",
    services: ["Mowing", "Trim", "Maintain"],
    scheduledDate: "2026-04-02",
    timeWindow: "TBD",
    quotedPrice: 35,
    amountPaid: 0,
    paymentStatus: "Unpaid",
    status: "To Do",
    schedulingState: "Needs Call",
    notes: "Mow, trim, and maintain. Maintain means cut grass, trim/weedeat, and maintain. Notebook says owes $35.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 107,
    category: "lawn",
    customerName: "Mikey Patel",
    phone: "215-378-0538",
    address: "Gamaliel",
    services: ["Mowing", "Trim", "Maintain"],
    scheduledDate: "2026-04-04",
    timeWindow: "First Stop",
    quotedPrice: 0,
    amountPaid: 0,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "First stop. Mow, trim, and maintain. Paid in notebook.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  },
  {
    id: 108,
    category: "lawn",
    customerName: "Yvonne Fields",
    phone: "(270) 427-6939",
    address: "Capp Stretch",
    services: ["Mowing", "Trim", "Maintain"],
    scheduledDate: "2026-04-05",
    timeWindow: "TBD",
    quotedPrice: 50,
    amountPaid: 50,
    paymentStatus: "Paid",
    status: "Completed",
    schedulingState: "Scheduled",
    notes: "Completed 04-05-2026. Mow, trim, and maintain. Paid. Maintain means cut grass, trim/weedeat, and maintain.",
    beforePhotos: 0,
    duringPhotos: 0,
    afterPhotos: 0,
    pendingBeforePhotos: 0,
    pendingDuringPhotos: 0,
    pendingAfterPhotos: 0,
  }
];

function CategoryBadge({ category }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${categoryColors[category]}`}>{category === "tree" ? "Tree" : "Lawn"}</span>;
}

function JobBadge({ value }) {
  return <Badge className="rounded-full">{value}</Badge>;
}

function SchedulingBadge({ value }) {
  const styles = {
    "Needs Info": "bg-rose-100 text-rose-700 border-rose-200",
    "Needs Call": "bg-amber-100 text-amber-700 border-amber-200",
    "Needs Scheduling": "bg-sky-100 text-sky-700 border-sky-200",
    Scheduled: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };
  return <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${styles[value] || "bg-muted text-foreground"}`}>{value}</span>;
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className="rounded-2xl border p-2">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PhotoCounter({ label, value, onAdd, onDelete, pendingCount }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <Camera className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      {pendingCount ? <p className="mt-1 text-xs text-amber-600">{pendingCount} waiting for review</p> : null}
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button size="sm" variant="outline" className="w-full" onClick={onAdd}>Review Add</Button>
        <Button size="sm" variant="outline" className="w-full" onClick={onDelete}>Delete</Button>
      </div>
    </div>
  );
}

function ButtonConfetti({ active }) {
  if (!active) return null;
  const pieces = ["🎉", "✨", "🎊", "🌟", "💥", "🎈", "🎉", "✨"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible">
      {pieces.map((piece, index) => (
        <div
          key={`${piece}-${index}`}
          className="absolute text-xl"
          style={{
            left: `${10 + index * 10}%`,
            top: `${index % 2 === 0 ? -8 : -2}px`,
            animation: `button-pop-${index} 900ms ease-out forwards`,
          }}
        >
          {piece}
        </div>
      ))}
      <style>{`
        @keyframes button-pop-0 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(-16px, -48px) scale(1.2); opacity: 0; } }
        @keyframes button-pop-1 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(-8px, -60px) scale(1.1); opacity: 0; } }
        @keyframes button-pop-2 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(0px, -52px) scale(1.2); opacity: 0; } }
        @keyframes button-pop-3 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(12px, -62px) scale(1.1); opacity: 0; } }
        @keyframes button-pop-4 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(20px, -50px) scale(1.25); opacity: 0; } }
        @keyframes button-pop-5 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(-20px, -40px) scale(1.1); opacity: 0; } }
        @keyframes button-pop-6 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(6px, -70px) scale(1.25); opacity: 0; } }
        @keyframes button-pop-7 { from { transform: translateY(0) scale(0.8); opacity: 1; } to { transform: translate(-4px, -58px) scale(1.15); opacity: 0; } }
      `}</style>
    </div>
  );
}

function EditJobPanel({ job, onChange, onAddPhoto, onDeletePhoto, onReviewPhotos, onComplete, celebrateActive, onUseCurrentLocation }) {
  if (!job) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Pencil className="h-4 w-4" />
        <p className="text-sm font-medium">Edit Selected Job</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Customer</label>
          <Input value={job.customerName} onChange={(e) => onChange("customerName", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Phone</label>
          <Input value={job.phone} onChange={(e) => onChange("phone", e.target.value)} />
        </div>
        <div className="space-y-1 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-muted-foreground">Address</label>
            <Button type="button" size="sm" variant="outline" onClick={onUseCurrentLocation}>
              <MapPin className="mr-1 h-4 w-4" /> Use Current Location
            </Button>
          </div>
          <Input value={job.address} onChange={(e) => onChange("address", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Date</label>
          <Input type="date" value={job.scheduledDate} onChange={(e) => onChange("scheduledDate", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Time Window</label>
          <Input value={job.timeWindow} onChange={(e) => onChange("timeWindow", e.target.value)} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <select value={job.category} onChange={(e) => onChange("category", e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            <option value="lawn">Lawn</option>
            <option value="tree">Tree</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Status</label>
          <select value={job.status} onChange={(e) => onChange("status", e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Scheduling</label>
          <select value={job.schedulingState} onChange={(e) => onChange("schedulingState", e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            {schedulingOptions.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Payment Status</label>
          <select value={job.paymentStatus} onChange={(e) => onChange("paymentStatus", e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            {paymentOptions.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Quoted Price</label>
          <Input type="number" value={job.quotedPrice} onChange={(e) => onChange("quotedPrice", Number(e.target.value))} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Amount Paid</label>
          <Input type="number" value={job.amountPaid} onChange={(e) => onChange("amountPaid", Number(e.target.value))} />
        </div>
        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-medium text-muted-foreground">Services (comma separated)</label>
          <Input value={job.services.join(", ")} onChange={(e) => onChange("services", e.target.value.split(",").map((item) => item.trim()).filter(Boolean))} />
        </div>
        <div className="space-y-1 md:col-span-2">
          <label className="text-xs font-medium text-muted-foreground">Notes</label>
          <Textarea value={job.notes} onChange={(e) => onChange("notes", e.target.value)} className="min-h-[110px]" />
        </div>
      </div>

      <div className="rounded-lg border bg-muted/30 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-medium">Photo Review Queue</p>
          <span className="text-xs text-muted-foreground">Approve before adding to the job</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <PhotoCounter label="Before Photos" value={job.beforePhotos || 0} pendingCount={job.pendingBeforePhotos || 0} onAdd={() => onReviewPhotos("beforePhotos", "pendingBeforePhotos")} onDelete={() => onDeletePhoto("beforePhotos")} />
          <PhotoCounter label="During Photos" value={job.duringPhotos || 0} pendingCount={job.pendingDuringPhotos || 0} onAdd={() => onReviewPhotos("duringPhotos", "pendingDuringPhotos")} onDelete={() => onDeletePhoto("duringPhotos")} />
          <PhotoCounter label="After Photos" value={job.afterPhotos || 0} pendingCount={job.pendingAfterPhotos || 0} onAdd={() => onReviewPhotos("afterPhotos", "pendingAfterPhotos")} onDelete={() => onDeletePhoto("afterPhotos")} />
        </div>
        <div className="mt-3 rounded-lg border bg-background p-3 text-sm text-muted-foreground">
          Tap <span className="font-medium">Review Add</span> to stage a photo for review first. Use <span className="font-medium">Delete</span> to remove one approved photo.
        </div>
      </div>

      <div className="relative">
        <Button className="h-12 w-full text-base font-semibold" onClick={onComplete}>
          <CheckCircle2 className="mr-2 h-5 w-5" /> Mark Job Complete
        </Button>
        <ButtonConfetti active={celebrateActive} />
      </div>
    </div>
  );
}

export default function App() {
  const [jobs, setJobs] = useState(initialJobs);
  const [selectedJobId, setSelectedJobId] = useState(initialJobs[0].id);
  const [viewMonth, setViewMonth] = useState(new Date(2026, 3, 1));
  const [selectedDayKey, setSelectedDayKey] = useState("2026-04-03");
  const [priorityJobId, setPriorityJobId] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [celebrateJobId, setCelebrateJobId] = useState(null);
  const locationSeed = useRef(0);

  const selectedJob = jobs.find((job) => job.id === selectedJobId) || null;
  const calendarDays = useMemo(() => buildCalendarDays(viewMonth), [viewMonth]);
  const todayKey = "2026-04-03";

  const jobsForDay = (key) =>
    jobs
      .filter((job) => job.scheduledDate === key && (categoryFilter === "All" || job.category === categoryFilter))
      .sort((a, b) => parseStartMinutes(a.timeWindow) - parseStartMinutes(b.timeWindow));

  const nextJob = useMemo(() => {
    if (priorityJobId) {
      const priority = jobs.find((job) => job.id === priorityJobId);
      if (priority && !["Completed", "Canceled", "Paid"].includes(priority.status)) return priority;
    }

    return [...jobs]
      .filter((job) => !["Completed", "Canceled", "Paid"].includes(job.status))
      .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate) || parseStartMinutes(a.timeWindow) - parseStartMinutes(b.timeWindow))[0];
  }, [jobs, priorityJobId]);

  const selectedDayJobs = useMemo(() => jobsForDay(selectedDayKey), [jobs, selectedDayKey, categoryFilter]);

  const openJobOptions = useMemo(() => {
    const sameDay = selectedDayJobs.filter((job) => !["Completed", "Canceled", "Paid"].includes(job.status));
    const followUps = jobs
      .filter((job) =>
        job.scheduledDate !== selectedDayKey &&
        !["Completed", "Canceled", "Paid"].includes(job.status) &&
        ["Needs Info", "Needs Call", "Needs Scheduling", "Scheduled"].includes(job.schedulingState)
      )
      .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate) || parseStartMinutes(a.timeWindow) - parseStartMinutes(b.timeWindow));

    const combined = [...sameDay, ...followUps];
    const seen = new Set();
    return combined.filter((job) => {
      if (seen.has(job.id)) return false;
      seen.add(job.id);
      return true;
    });
  }, [jobs, selectedDayJobs, selectedDayKey]);

  const todaysTodo = useMemo(() => {
    return jobsForDay(todayKey).filter((job) => !["Completed", "Canceled", "Paid"].includes(job.status));
  }, [jobs, categoryFilter]);

  const startedJobs = useMemo(() => {
    return jobs.filter((job) => ["On the Way", "In Progress", "Payment Pending"].includes(job.status));
  }, [jobs]);

  const needsCallCount = jobs.filter((job) => job.schedulingState === "Needs Call").length;
  const needsSchedulingCount = jobs.filter((job) => job.schedulingState === "Needs Scheduling").length;
  const needsInfoCount = jobs.filter((job) => job.schedulingState === "Needs Info").length;
  const completedCount = jobs.filter((job) => job.status === "Completed").length;
  const totalBefore = jobs.reduce((sum, job) => sum + (job.beforePhotos || 0), 0);
  const totalDuring = jobs.reduce((sum, job) => sum + (job.duringPhotos || 0), 0);
  const totalAfter = jobs.reduce((sum, job) => sum + (job.afterPhotos || 0), 0);
  const totalPendingPhotos = jobs.reduce((sum, job) => sum + (job.pendingBeforePhotos || 0) + (job.pendingDuringPhotos || 0) + (job.pendingAfterPhotos || 0), 0);

  const updateJob = (jobId, field, value) => {
    setJobs((current) => current.map((job) => (job.id === jobId ? { ...job, [field]: value } : job)));
  };

  const moveJob = (jobId, deltaDays) => {
    setJobs((current) =>
      current.map((job) =>
        job.id === jobId
          ? { ...job, scheduledDate: toKey(new Date(parseDateString(job.scheduledDate).getTime() + deltaDays * 86400000)) }
          : job
      )
    );
  };

  const quickAddToDay = (key) => {
    const created = {
      id: Date.now(),
      category: "lawn",
      customerName: "New Customer",
      phone: "",
      address: "",
      services: ["Mowing"],
      scheduledDate: key,
      timeWindow: "TBD",
      quotedPrice: 0,
      amountPaid: 0,
      paymentStatus: "Unpaid",
      status: "To Do",
      schedulingState: "Needs Scheduling",
      notes: "",
      beforePhotos: 0,
      duringPhotos: 0,
      afterPhotos: 0,
    };
    setJobs((current) => [created, ...current]);
    setSelectedDayKey(key);
    setSelectedJobId(created.id);
  };

  const markJobComplete = (jobId) => {
    setJobs((current) => current.map((job) => (job.id === jobId ? { ...job, status: "Completed", schedulingState: "Scheduled" } : job)));
    setCelebrateJobId(jobId);
    window.setTimeout(() => setCelebrateJobId((current) => (current === jobId ? null : current)), 1200);
  };

  const useCurrentLocationForJob = (jobId) => {
    locationSeed.current += 1;
    const mockLocations = [
      "Current Location · Bowling Green, KY",
      "Current Location · Work Site Pin Saved",
      "Current Location · GPS captured from phone",
    ];
    const nextAddress = mockLocations[(locationSeed.current - 1) % mockLocations.length];
    updateJob(jobId, "address", nextAddress);
    if (selectedJobId !== jobId) setSelectedJobId(jobId);
  };

  const reviewAddPhoto = (jobId, approvedField, pendingField) => {
    setJobs((current) => current.map((job) => {
      if (job.id !== jobId) return job;
      return {
        ...job,
        [pendingField]: (job[pendingField] || 0) + 1,
        [approvedField]: (job[approvedField] || 0) + 1,
      };
    }));
  };

  const deletePhoto = (jobId, approvedField) => {
    setJobs((current) => current.map((job) => {
      if (job.id !== jobId) return job;
      return {
        ...job,
        [approvedField]: Math.max(0, (job[approvedField] || 0) - 1),
      };
    }));
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto grid max-w-7xl gap-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Honey Bunch&apos;s Tree & Lawn</h1>
            <p className="text-sm text-muted-foreground">Shared scheduler for you and the crew: dashboard, calendar, open job choices, job phases, and photo tracking.</p>
          </div>
          <div className="flex gap-2">
            <CategoryBadge category="tree" />
            <CategoryBadge category="lawn" />
          </div>
        </div>

        <Tabs defaultValue="calendar">
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="worker">Today&apos;s To-Do</TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="mt-4">
            <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle>Calendar</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="outline" onClick={() => setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}>
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <div className="min-w-[150px] text-center text-sm font-medium">{monthNames[viewMonth.getMonth()]} {viewMonth.getFullYear()}</div>
                      <Button size="icon" variant="outline" onClick={() => setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-3 flex gap-2">
                    <Button variant={categoryFilter === "All" ? "default" : "outline"} onClick={() => setCategoryFilter("All")}>All</Button>
                    <Button variant={categoryFilter === "lawn" ? "default" : "outline"} onClick={() => setCategoryFilter("lawn")}>Lawn</Button>
                    <Button variant={categoryFilter === "tree" ? "default" : "outline"} onClick={() => setCategoryFilter("tree")}>Tree</Button>
                  </div>

                  <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs text-muted-foreground">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day}>{day}</div>)}
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day, index) => {
                      if (!day) return <div key={`empty-${index}`} className="min-h-[150px] rounded border" />;

                      const key = toKey(day);
                      const dayJobs = jobsForDay(key);
                      const isSelected = selectedDayKey === key;

                      return (
                        <div
                          key={key}
                          onClick={() => setSelectedDayKey(key)}
                          className={`min-h-[150px] cursor-pointer rounded border p-2 transition ${isSelected ? "ring-2 ring-primary" : "hover:bg-muted/40"}`}
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <div className="text-sm font-semibold">{String(day.getDate()).padStart(2, "0")}</div>
                            <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); quickAddToDay(key); }}>
                              <PlusCircle className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="space-y-1">
                            {dayJobs.slice(0, 3).map((job) => (
                              <div
                                key={job.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDayKey(key);
                                  setSelectedJobId(job.id);
                                }}
                                className={`rounded px-2 py-1 text-[11px] ${job.category === "tree" ? "bg-green-700 text-white" : "bg-lime-300 text-black"} ${selectedJobId === job.id ? "ring-2 ring-offset-1 ring-primary" : ""}`}
                              >
                                <div className="truncate font-medium">{job.customerName}</div>
                                <div className="truncate opacity-80">{job.timeWindow}</div>
                                <div className="mt-1 flex items-center justify-between gap-1">
                                  <button
                                    className="rounded bg-black/10 px-1 py-0.5"
                                    onClick={(e) => { e.stopPropagation(); moveJob(job.id, -1); }}
                                  >
                                    <ArrowLeft className="h-3 w-3" />
                                  </button>
                                  <button
                                    className="rounded bg-black/10 px-1 py-0.5"
                                    onClick={(e) => { e.stopPropagation(); moveJob(job.id, 1); }}
                                  >
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                            {dayJobs.length > 3 ? <div className="text-[11px] text-muted-foreground">+{dayJobs.length - 3} more</div> : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedDayKey ? `Day Panel · ${formatDate(selectedDayKey)}` : "Day Panel"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                      This shows every job for the selected day, whether it is fully scheduled, still needs a call, or still needs more info.
                    </div>

                    {selectedDayKey ? (
                      <div className="space-y-3">
                        {selectedDayJobs.length ? selectedDayJobs.map((job) => (
                          <div key={job.id} className={`rounded-lg border p-3 ${selectedJobId === job.id ? "ring-2 ring-primary" : ""}`}>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                  <CategoryBadge category={job.category} />
                                  <JobBadge value={job.status} />
                                  <SchedulingBadge value={job.schedulingState} />
                                </div>
                                <p className="font-medium">{job.customerName}</p>
                                <p className="text-xs text-muted-foreground">{job.services.join(", ")}</p>
                                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> {job.timeWindow}</p>
                              </div>
                              <div className="flex flex-col gap-1">
                                <Button size="sm" variant="outline" onClick={() => moveJob(job.id, -1)}>⬅ Move</Button>
                                <Button size="sm" variant="outline" onClick={() => moveJob(job.id, 1)}>Move ➡</Button>
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Button size="sm" variant="outline" onClick={() => setSelectedJobId(job.id)}>Open / Edit</Button>
                              <Button size="sm" variant="secondary" onClick={() => setPriorityJobId(job.id)}>⭐ Set Next</Button>
                              <Button size="sm" onClick={() => markJobComplete(job.id)}>Done</Button>
                            </div>
                          </div>
                        )) : <p className="text-sm text-muted-foreground">No jobs on this day. Tap + in the calendar to add one fast.</p>}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Select a day.</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Open Job Options</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-3 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                      This always gives you possible next jobs: first open jobs for the selected day, then other open jobs that still need scheduling or follow-up.
                    </div>
                    <div className="space-y-2">
                      {openJobOptions.length ? openJobOptions.map((job) => (
                        <div key={job.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                          <div>
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <SchedulingBadge value={job.schedulingState} />
                              <JobBadge value={job.status} />
                            </div>
                            <p className="font-medium">{job.customerName}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(job.scheduledDate)} · {job.timeWindow} · {job.services.join(", ")}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setSelectedJobId(job.id)}>View</Button>
                            <Button size="sm" variant="secondary" onClick={() => { setPriorityJobId(job.id); setSelectedJobId(job.id); setSelectedDayKey(job.scheduledDate); }}>Choose Next</Button>
                          </div>
                        </div>
                      )) : <p className="text-sm text-muted-foreground">No open jobs found.</p>}
                    </div>
                  </CardContent>
                </Card>

                <Card className="relative min-h-[300px] overflow-hidden">
                  <CardHeader>
                    <CardTitle>Job Edit Panel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedJob ? (
                      <EditJobPanel
                        job={selectedJob}
                        onChange={(field, value) => updateJob(selectedJob.id, field, value)}
                        onAddPhoto={(field) => updateJob(selectedJob.id, field, (selectedJob[field] || 0) + 1)}
                        onDeletePhoto={(field) => deletePhoto(selectedJob.id, field)}
                        onReviewPhotos={(approvedField, pendingField) => reviewAddPhoto(selectedJob.id, approvedField, pendingField)}
                        onComplete={() => markJobComplete(selectedJob.id)}
                        celebrateActive={celebrateJobId === selectedJob.id}
                        onUseCurrentLocation={() => useCurrentLocationForJob(selectedJob.id)}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">Select a job to edit it.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dashboard" className="mt-4">
            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Next Job" value={nextJob ? nextJob.customerName : "None"} subtitle={nextJob ? `${formatDate(nextJob.scheduledDate)} · ${nextJob.timeWindow}` : "No active work queued"} icon={Route} />
                <StatCard title="Needs Call" value={needsCallCount} subtitle="Customers needing day/time follow-up" icon={BellRing} />
                <StatCard title="Needs Scheduling" value={needsSchedulingCount + needsInfoCount} subtitle="Still not fully locked in yet" icon={ClipboardList} />
                <StatCard title="Completed Jobs" value={completedCount} subtitle="Finished work already marked done" icon={CheckCircle2} />
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>Started Jobs Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-3 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                      This is the live snapshot of all started jobs and what phase they are currently in.
                    </div>
                    <div className="space-y-3">
                      {startedJobs.length ? startedJobs.map((job) => (
                        <div key={job.id} className="rounded-lg border p-3">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <CategoryBadge category={job.category} />
                            <JobBadge value={job.status} />
                            <SchedulingBadge value={job.schedulingState} />
                          </div>
                          <p className="font-medium">{job.customerName}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(job.scheduledDate)} · {job.timeWindow}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{job.services.join(", ")}</p>
                        </div>
                      )) : <p className="text-sm text-muted-foreground">No started jobs right now.</p>}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Scheduling & Photo Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-medium">Needs Info</p>
                        <p className="mt-1 text-2xl font-semibold">{needsInfoCount}</p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-medium">Fully Scheduled</p>
                        <p className="mt-1 text-2xl font-semibold">{jobs.filter((job) => job.schedulingState === "Scheduled").length}</p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-medium">Before Photos</p>
                        <p className="mt-1 text-2xl font-semibold">{totalBefore}</p>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-medium">During Photos</p>
                        <p className="mt-1 text-2xl font-semibold">{totalDuring}</p>
                      </div>
                      <div className="rounded-lg border p-3 sm:col-span-2">
                        <p className="text-sm font-medium">After Photos</p>
                        <p className="mt-1 text-2xl font-semibold">{totalAfter}</p>
                      </div>
                      <div className="rounded-lg border p-3 sm:col-span-2">
                        <p className="text-sm font-medium">Pending Review Photos</p>
                        <p className="mt-1 text-2xl font-semibold">{totalPendingPhotos}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="worker" className="mt-4">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Today&apos;s To-Do</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-3 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                    This is what he should look at on his phone to see every active job for today, not just one next job.
                  </div>
                  <div className="space-y-3">
                    {todaysTodo.length ? todaysTodo.map((job) => (
                      <div key={job.id} className="rounded-lg border p-3">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <CategoryBadge category={job.category} />
                          <JobBadge value={job.status} />
                          <SchedulingBadge value={job.schedulingState} />
                        </div>
                        <p className="font-medium">{job.customerName}</p>
                        <p className="text-xs text-muted-foreground">{job.timeWindow} · {job.services.join(", ")}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{job.address || "No address yet"}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => setSelectedJobId(job.id)}>Open</Button>
                          <Button size="sm" variant="secondary" onClick={() => setPriorityJobId(job.id)}>Choose Next</Button>
                          <Button size="sm" onClick={() => markJobComplete(job.id)}>Mark Complete</Button>
                        </div>
                      </div>
                    )) : <p className="text-sm text-muted-foreground">No active jobs for today.</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Next Job</CardTitle>
                </CardHeader>
                <CardContent>
                  {nextJob ? (
                    <div className="space-y-3">
                      <div className="text-xs text-muted-foreground">{priorityJobId ? "Manual next-job override active" : "Automatic next-job order"}</div>
                      <div className="flex items-center gap-2">
                        <CategoryBadge category={nextJob.category} />
                        <JobBadge value={nextJob.status} />
                      </div>
                      <h3 className="text-xl font-semibold">{nextJob.customerName}</h3>
                      <p>{nextJob.services.join(", ")}</p>
                      <p>{formatDate(nextJob.scheduledDate)} · {nextJob.timeWindow}</p>
                      <p className="text-sm text-muted-foreground">{nextJob.address || "No address yet"}</p>
                    </div>
                  ) : <p>No jobs</p>}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
