import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowElbowDownRight, Books, CaretDown, CreditCard, House, SignOut, UserCircle } from "@phosphor-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/database/supabase";
import { toast } from "sonner";
import { ModeToggle } from "@/components/mode-toggle";
import NavTimer from "./NavTimer";
import { useAuth } from "@/context/AuthContext";
import logoLight from "@/assets/auth/logo-light.svg";

interface NavbarProps {
  studyContext?: { year: number; unit: number };
  currentPage?: string;
  onMenuClick: () => void;
  onLogout: () => void;
  onNavigate: (page: string) => void;
}

// Home leaves the app for the landing page; the rest are app pages. "My units" is the way back to studying, since the logo now goes home.
const links = [
  { to: "/", label: "Home", Icon: House },
  { page: "dashboard", label: "My units", Icon: Books },
  { page: "subscriptions", label: "Billing", Icon: CreditCard },
];

const VIEW_LABEL: Record<string, string> = { all: "All", syllabus: "Syllabus", papers: "Past papers", library: "Library", predictions: "Predictions" };
type Step = { label: string; to?: string };

const Navbar = ({ studyContext, currentPage, onLogout, onNavigate }: NavbarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const meta = user?.user_metadata?.full_name as string | undefined;
  const userName = (meta || user?.email?.split("@")[0] || "Account").split(" ")[0];

  // Where the student is, read from the URL so it survives a refresh: My units > unit > section > paper > page.
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const unitId = studyContext?.unit;
  // Same key and shape as the unit page's query, so the name comes from the shared cache.
  const { data: unitMeta } = useQuery({
    queryKey: ["unit-meta", unitId],
    queryFn: async () => {
      const { data, error } = await supabase.from("units").select("name, code, year_of_study, semester_of_study, departments(name)").eq("id", unitId).maybeSingle();
      return error ? null : (data as unknown as { name: string } | null);
    },
    enabled: !!unitId,
  });
  const path = pathname.replace(/\/+$/, "");
  const view = params.get("view") ?? "papers";
  const title = params.get("t") || "Paper";
  const paperTo = params.get("u") ? "/app/paper?" + new URLSearchParams({ u: params.get("u")!, t: title, ...(params.get("k") ? { k: params.get("k")! } : {}) }) : undefined;
  const k = Number(params.get("k"));
  const section = (v: string): Step => ({ label: VIEW_LABEL[v] ?? "Unit", to: `/app?view=${v}` });
  const unit: Step = { label: unitMeta?.name ?? "Unit", to: "/app" };
  const trail: Step[] =
    path === "/app/billing" ? [{ label: "Billing" }]
    : path === "/app/profile" ? [{ label: "Profile" }]
    : path === "/app/paper" ? [unit, ...(k === 1 ? [section("library")] : k === 2 || k === 3 ? [section("papers")] : []), { label: title }]
    : path === "/app/answers" ? (params.get("practice") ? [unit, section("predictions"), { label: "Model answers" }] : [unit, { label: title, to: paperTo }, { label: "Model answers" }])
    : path === "/app/quiz" ? [unit, { label: title, to: paperTo }, { label: "Quiz" }]
    : [unit, { label: VIEW_LABEL[view] ?? "Unit" }];
  const steps: Step[] = [{ label: "My units", to: "/app" }, ...trail];

  const handleLogout = async () => {
    localStorage.removeItem("user");
    try {
      await signOut();
      toast.success("Logged out");
    } catch (e: any) {
      toast.error("Error logging out: " + e.message);
    }
    onLogout();
  };

  return (
    // Sticky wrapper ignores the pointer so only the pill itself is clickable; page content scrolls beneath it.
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 font-geist md:px-6 md:pt-4">
      {/* The timer is its own pill beside the nav; on a phone it wraps onto a second row. */}
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2">
      <nav
        aria-label="Main"
        className="pointer-events-auto flex w-full items-center gap-1 rounded-full bg-surface/70 p-1.5 pl-4 text-ink ring-1 ring-line/60 backdrop-blur-xl md:w-auto md:max-w-3xl md:flex-1"
      >
        <Link
          to="/"
          aria-label="Revision Access Point home"
          className="relative mr-2 shrink-0 transition-opacity duration-300 hover:opacity-70 before:absolute before:-inset-y-3 before:inset-x-0 before:content-['']"
        >
          <img src={logoLight} alt="" className="h-6 w-[107px] dark:invert" />
        </Link>

        <div className="ml-auto hidden items-center gap-0.5 md:flex">
          {links.map(({ to, page, label }) => {
            const cls = `rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              page && (currentPage === page || (page === "dashboard" && currentPage === "resources")) ? "bg-field text-ink" : "text-ink-muted hover:text-ink"
            }`;
            return to ? (
              <Link key={label} to={to} className={cls}>{label}</Link>
            ) : (
              <button key={label} type="button" onClick={() => onNavigate(page!)} aria-current={currentPage === page ? "page" : undefined} className={cls}>
                {label}
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-1">
          <ModeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group relative flex h-9 items-center gap-1.5 rounded-full bg-primary pl-4 pr-3 before:absolute before:-inset-1 before:content-[''] text-sm font-medium text-primary-foreground transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-primary-dark active:scale-[0.98]"
              >
                {userName}
                <CaretDown size={14} className="transition-transform duration-300 group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={10} className="min-w-[200px] rounded-2xl p-1.5 font-geist">
              <DropdownMenuLabel className="px-3 pb-1 pt-2 text-xs font-normal text-ink-muted">You are here</DropdownMenuLabel>
              {steps.map((s, i) => {
                const last = i === steps.length - 1;
                return (
                  <DropdownMenuItem
                    key={i}
                    disabled={last}
                    aria-current={last ? "page" : undefined}
                    style={{ paddingLeft: 12 + i * 14 }}
                    className={`cursor-pointer gap-2 rounded-xl py-2 pr-3 text-sm data-[disabled]:opacity-100 ${last ? "font-medium text-brand" : ""}`}
                    onClick={() => s.to && navigate(s.to)}
                  >
                    {i > 0 && <ArrowElbowDownRight size={14} className="shrink-0 text-ink-muted" />}
                    <span className="max-w-[12rem] truncate">{s.label}</span>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator className="md:hidden" />
              {links.map(({ to, page, label, Icon }) => (
                <DropdownMenuItem
                  key={label}
                  className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-sm md:hidden"
                  onClick={() => (to ? navigate(to) : onNavigate(page!))}
                >
                  <Icon size={18} /> {label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem
                className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-sm"
                onClick={() => onNavigate("profile")}
              >
                <UserCircle size={18} /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-sm text-danger focus:text-danger"
                onClick={handleLogout}
              >
                <SignOut size={18} /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
      <NavTimer />
      </div>
    </header>
  );
};

export default Navbar;
