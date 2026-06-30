import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Loader2 } from "lucide-react";

interface MonthSelectorProps {
  selectedMonth: string;
}

export default function MonthSelector({ selectedMonth }: MonthSelectorProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate month options for the last 12 months
  const generateMonthOptions = () => {
    const options = [];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const value = `${year}-${month}`;
      const label = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long' 
      });
      
      options.push({ value, label });
    }
    
    return options;
  };

  const monthOptions = generateMonthOptions();
  const currentOption = monthOptions.find(option => option.value === selectedMonth);

  // Reset loading state when selectedMonth changes (new data loaded)
  useEffect(() => {
    setIsLoading(false);
  }, [selectedMonth]);

  const handleMonthChange = (monthValue: string) => {
    if (monthValue === selectedMonth) {
      setIsOpen(false);
      return;
    }
    
    setIsLoading(true);
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('month', monthValue);
    navigate(`?${newSearchParams.toString()}`, { replace: true });
    setIsOpen(false);
  };

  return (
    <div className="mb-6">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isLoading}
          className="relative w-full cursor-pointer rounded-md border border-input bg-background py-2 pl-3 pr-10 text-left text-sm focus:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="flex items-center gap-2 truncate">
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {currentOption ? currentOption.label : 'Select month'}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : (
              <svg
                className={`h-5 w-5 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-popover py-1 text-sm text-popover-foreground shadow-lg focus:outline-none">
            {monthOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleMonthChange(option.value)}
                className={`w-full px-3 py-2 text-left transition-colors hover:bg-accent hover:text-accent-foreground ${
                  option.value === selectedMonth
                    ? "bg-accent font-medium text-primary"
                    : "text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
