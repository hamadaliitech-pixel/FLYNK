import { NavLink } from "react-router-dom";
import { Home, UserRound, Link } from "lucide-react";

const BottomNav = () => {
  const links = [
    { to: "/Feed", icon: Home },
    { to: "/links", icon: Link },
    { to: "/Profile", icon: UserRound },
  ];

  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[50%] sm:w-3/2 z-50 flex justify-around items-center  rounded-full bg-white p-2 sm:hidden shadow-lg">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center justify-center gap-2 rounded-full px-4 py-3
            transition-all duration-300 ease-in-out
            ${
              isActive
                ? "bg-[#111111] text-[#D9541E] flex-[1.5]"
                : "text-[#D9541E] flex-1 hover:bg-gray-100"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div>
                <Icon size={21} className="shrink-0" />
                <span
                  className={`text-xs font-medium whitespace-nowrap transition-all duration-300 ${
                    isActive ? "opacity-100" : "opacity-0 w-0 overflow-hidden"
                  }`}
                >
                  {label}
                </span>
              </div>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;
