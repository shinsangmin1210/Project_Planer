import { useLocation } from "react-router-dom";

export default function PlaceholderPage() {
  const { pathname } = useLocation();
  return (
    <div className="flex items-center justify-center h-full text-gray-400 text-sm">
      {pathname} — 구현 예정
    </div>
  );
}
