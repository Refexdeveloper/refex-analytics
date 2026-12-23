import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { HOME_PATH } from '@/lib/homePage';

export default function HomeButton() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(HOME_PATH)}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#EAF2FF] px-3 text-xs font-semibold text-[#3977BE] ring-1 ring-[#D0E0F5] hover:bg-[#DCE8FA]"
      aria-label="Home"
      title="Home"
    >
      <Home className="h-3.5 w-3.5" />
      Home
    </button>
  );
}
