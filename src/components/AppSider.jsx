import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronsUpDown, UserRound, LogOut, UserRoundArrowLeft ,House, Link2, Folder  } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import lynkLogo from "../assets/lynk2048.png";
import GlobalSearch from "./Globalsearch";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Profile from "@/AppPages/Profile";

const getAvatarUrl = (username) =>
  `https://api.dicebear.com/10.x/croodles-neutral/svg?seed=${encodeURIComponent(
    username,
  )}`;

export function AppSidebar({ categories }) {
  const { user, logout } = useAuth();
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);

  const username = user?.username || "User";
  const email = user?.email || "No email available";

  const profileImage =
    user?.profileImage || user?.Profileimage || getAvatarUrl(username);

  // Close the mobile sidebar before navigating.
  const handleProfile = () => {
    if (isMobile) {
      setOpenMobile(false);
    }

    navigate("/profile");
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      if (isMobile) {
        setOpenMobile(false);
      }

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <Sidebar>
      {/* LYNK Header */}
     <SidebarHeader>
        <div className="flex items-center p-3 justify-center">
          <img src={lynkLogo} alt="LYNK" className="w-24" />
        </div>
      </SidebarHeader>
      


      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <span>App pages</span>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => navigate("/")} tooltip="Home">
                <House />
                <span className="text-lg">Home</span>
              </SidebarMenuButton>
              <SidebarMenuButton onClick={() => navigate("/profile")} tooltip="Home">
                <UserRound />
                <span className="text-lg">Profile</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => navigate("/links")}
                tooltip="All Links"
              >
                <Link2 />
                <span className="text-lg">All Links</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          <span>Categories</span>
          {categories.map((category) => (
            <SidebarMenuItem key={category._id}>
              <SidebarMenuButton
                onClick={() => {
                  if (isMobile) setOpenMobile(false);

                  navigate(`/links?category=${category._id}`);
                }}
                tooltip={category.title}
              >
                <Folder />
                <span className="text-lg">{category.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarGroup>
      </SidebarContent>

      {/* User Account */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="h-auto min-h-12 py-2"
                  />
                }
              >
                <img
                  src={profileImage}
                  alt={username}
                  className="size-9 shrink-0 rounded-full object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col items-start">
                  <span className="w-full truncate font-semibold">
                    {username}
                  </span>

                  <span className="w-full truncate text-xs text-muted-foreground">
                    {email}
                  </span>
                </div>

                <ChevronsUpDown className="ml-auto size-4 shrink-0" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side={isMobile ? "top" : "right"}
                align="start"
                sideOffset={8}
                className="w-56 ml-2"
              >
                <DropdownMenuItem onClick={handleProfile}>
                  <UserRound className="mr-2 size-4 bg-[#111111]/20" />
                  Edit Profile
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 size-4" />

                  {loggingOut ? "Logging out..." : "Log Out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
