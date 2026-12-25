import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import BottomNav from "../components/Bottomnav.jsx";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "../components/ui/sidebar.jsx";

import { AppSidebar } from "../components/AppSider.jsx";

import { getBookmarks } from "../api/bookmarks";
import { getFolders } from "../api/folders";
import { getCategories } from "../api/categories";

function MainLayout() {
  const [searchQuery, setSearchQuery] = useState("");

  const [searchResults, setSearchResults] = useState({
    folders: [],
    bookmarks: [],
    categories: [],
  });

  const [categories, setCategories] = useState([]);

  // Fetch all searchable data once
  useEffect(() => {
    const loadSearchData = async () => {
      try {
        const [bmRes, folRes, catRes] = await Promise.all([
          getBookmarks(),
          getFolders(),
          getCategories(),
        ]);

        setSearchResults({
          folders: folRes.folders || [],
          bookmarks: bmRes.bookmarks || [],
          categories: catRes.categories || [],
        });

        setCategories(catRes.categories || []);
      } catch (error) {
        console.error("Failed to load search data:", error);
      }
    };

    loadSearchData();
  }, []);

  return (
    <SidebarProvider >
      <AppSidebar
        categories={categories}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <SidebarInset>
        <SidebarTrigger
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
        />

        <Outlet
          context={{
            categories,
            setCategories,
            searchQuery,
            setSearchQuery,
            searchResults,
            setSearchResults,
          }}
        />
         <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}

export default MainLayout;