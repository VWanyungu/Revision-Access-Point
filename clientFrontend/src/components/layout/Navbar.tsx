import { Link, useNavigate } from "react-router-dom";
import { Books, CaretDown, CreditCard, House, SignOut, UserCircle } from "@phosphor-icons/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const Navbar = ({ currentPage, onLogout, onNavigate }: NavbarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const meta = user?.user_metadata?.full_name as string | undefined;
  const userName = (meta || user?.email?.split("@")[0] || "Account").split(" ")[0];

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
