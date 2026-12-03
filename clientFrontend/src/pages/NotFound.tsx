import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import { InkButton } from "@/components/pay/PayKit";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="bg-surface font-geist text-ink">
      {/* One grid cell: the huge faded 404 sits behind the message. */}
      <main className="grid min-h-[70vh] place-items-center overflow-hidden px-5">
        <span aria-hidden className="col-start-1 row-start-1 select-none text-[clamp(11rem,38vw,26rem)] font-semibold leading-none tracking-tight text-field-strong/50">
          404
        </span>
        <div className="col-start-1 row-start-1 flex max-w-sm flex-col items-center text-center">
          <h1 className="text-2xl font-medium">Page not found</h1>
          <p className="mt-3 text-base text-ink-muted">The page you are looking for does not exist or has moved. Head back home and pick up where you left off.</p>
          <InkButton arrow className="mt-6" onClick={() => navigate("/")}>Go to Home</InkButton>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default NotFound;
