import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/ui/Spinner";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) {
      navigate("/dashboard", { replace: true });
    } else {
      navigate("/login?error=oauth", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner />
    </div>
  );
}
