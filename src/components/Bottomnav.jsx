import { NavLink } from "react-router-dom";
import { Home, UserRound, Link } from "lucide-react";
import { GlassCard } from "./ui/glass-card";
const BottomNav = () => {
  const links = [
    { to: "/Feed", icon: Home },
    { to: "/links", icon: Link },
    { to: "/Profile", icon: UserRound },
  ];

  return (
    <GlassCard
      blur={10}
      saturation={1.6}
      tint="#F3EEE3"
      opacity={0.08}
      borderOpacity={0.3}
      shine={true}
      radius={25}
      className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[50%] sm:w-full rounded-t-[25px] z-50 flex justify-around items-center overflow-hidden px-2 py-1 sm:hidden shadow-lg"
    >
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex overflow-hidden items-center justify-center rounded-full py-2.5
        transition-all duration-300 ease-in-out
        ${
          isActive
            ? "bg-[#111111] text-[#D9541E] flex-[2.5] hover:bg-gray-100/20"
            : "text-[#D9541E] flex-1 hover:bg-gray-100/20"
        }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="overflow-hidden flex items-center justify-center">
                <Icon size={18} className="shrink-0" />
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
    </GlassCard>
  );
};

export default BottomNav;
