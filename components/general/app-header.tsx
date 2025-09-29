"use client";

import { useAuth } from "@/context/AuthContext"; // your auth context
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function DashboardHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 bg-white shadow-md">
      {/* Logo / App Name */}
      <div className="text-2xl font-bold text-gray-800">MyApp</div>

      {/* User Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="flex items-center space-x-2">
            <Avatar className="w-8 h-8">
              {/* {user?.avatarUrl ? ( */}
                {/* <AvatarImage src={user.avatarUrl} alt={user.name || "User"} /> */}
              {/* ) : ( */}
                <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
              {/* )} */}
            </Avatar>
            <span>{user?.name || "User"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem>
            <div className="flex flex-col">
              <span className="font-semibold">{user?.name}</span>
              <span className="text-sm text-gray-500">{user?.email}</span>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem className="mt-2" onClick={logout}>
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
