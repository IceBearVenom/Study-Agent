import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";

type PageHeaderProps = {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  fallbackTo?: string;
};

const PageHeader = ({
  title,
  subtitle,
  showBack = false,
  fallbackTo = "/",
}: PageHeaderProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    // window.history.length > 1 is a rough check; if opened directly in a tab,
    // fallbackTo avoids kicking the user out of your app.
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackTo, { replace: true });
    }
  };

  return (
    <div className="flex flex-col gap-4 py-4">
      {showBack && (
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      )}
      <h1 className="text-3xl font-bold">{title}</h1>
      {subtitle && <h2 className="text-slate-600">{subtitle}</h2>}
    </div>
  );
};

export default PageHeader;