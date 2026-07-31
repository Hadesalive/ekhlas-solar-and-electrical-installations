"use client"

import React, { useEffect, useState, useRef, useCallback } from "react"
import { motion } from "framer-motion"
import { 
  Home, 
  Build, 
  ShoppingCart, 
  Dashboard,
  Info,
  PhotoLibrary,
  ContactSupport,
  KeyboardArrowDown,
  Logout,
  Person,
  Close
} from "@mui/icons-material"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import { useUserRole } from "@/hooks/useUserRole"
import { useRouter } from "next/navigation"
import { MobileMenu } from "./MobileMenu"

const navItems = [
  { name: "Home", url: "/", icon: Home },
  { name: "Services", url: "/#services", icon: Build },
  { name: "About", url: "/#about", icon: Info },
  { name: "Portfolio", url: "/#portfolio", icon: PhotoLibrary },
  { name: "Shop", url: "/shop", icon: ShoppingCart },
  { name: "Contact", url: "/#contact", icon: ContactSupport },
]

interface NavBarProps {
  className?: string
}

export function NavBar({ className }: NavBarProps) {
  const [activeTab, setActiveTab] = useState("Home")
  const [isScrolled, setIsScrolled] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isOpeningMenu, setIsOpeningMenu] = useState(false)
  
  // Authentication context
  const { user, signOut } = useAuth()
  const { role } = useUserRole()
  const router = useRouter()
  const userMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleResize = () => {
      // Close mobile menu on resize
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false)
      }
    }

    let scrollTimeout: ReturnType<typeof setTimeout>
    const handleScroll = () => {
      // Debounce scroll events to prevent excessive calls
      clearTimeout(scrollTimeout)
      scrollTimeout = setTimeout(() => {
        const scrollTop = window.scrollY
        setIsScrolled(scrollTop > 50)
      }, 10) // 10ms debounce
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    window.addEventListener("scroll", handleScroll, { passive: true })
    
    return () => {
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("scroll", handleScroll)
      clearTimeout(scrollTimeout)
    }
  }, [])

  // Close user menu when clicking outside
  const handleClickOutside = useCallback((event: MouseEvent) => {
    // Don't close if we're in the process of opening the menu
    if (isOpeningMenu) {
      return
    }
    
    // Only close if mobile menu is actually open
    if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
      setIsMobileMenuOpen(false)
    }
    
    if (showUserMenu && userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setShowUserMenu(false)
    }
  }, [isMobileMenuOpen, showUserMenu, isOpeningMenu])

  useEffect(() => {
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [handleClickOutside])

  const handleLogout = async () => {
    try {
      await signOut()
      setShowUserMenu(false)
      setIsMobileMenuOpen(false)
      router.push('/')
    } catch {
      // Handle logout error silently
    }
  }

  const handleNavClick = (itemName: string, url: string) => {
    setActiveTab(itemName)
    setIsMobileMenuOpen(false) // Close mobile menu when item is clicked
    
    if (url.startsWith('/')) {
      router.push(url)
    }
  }

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-[9998] transition-all duration-500",
        className,
      )}
    >
      <div className={cn(
        "w-full border-b transition-all duration-500",
        isScrolled 
          ? "bg-white/10 backdrop-blur-sm border-white/10" 
          : "bg-transparent backdrop-blur-none border-transparent"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Company Logo/Name */}
            <div className="flex items-center">
              <h1 className="text-lg sm:text-xl md:text-2xl font-light text-white">
                UPS Systems <span className="text-orange-400">Rescue</span>
              </h1>

            </div>

            {/* Navigation Items - Desktop */}
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.name

                return (
                  <button
                    key={item.name}
                    onClick={() => handleNavClick(item.name, item.url)}
                    className={cn(
                      "relative px-6 py-3 text-sm font-medium transition-all duration-300 rounded-lg",
                      "text-white/70 hover:text-white hover:bg-white/5",
                      isActive && "text-orange-400 bg-orange-400/10",
                    )}
                  >
                    {item.name}
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-400"
                        initial={false}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        }}
                      />
                    )}
                  </button>
                )
              })}
            </nav>

            {/* User Authentication Section */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {user ? (
                // User is logged in - show avatar with dropdown
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 px-2 sm:px-3 py-2 rounded-lg text-white hover:bg-white/10 transition-all duration-300"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                      <span className="text-white text-xs sm:text-sm font-semibold">
                        {user.email?.[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <span className="text-sm text-white font-medium hidden sm:block">
                      {user.email?.split('@')[0] || 'User'}
                    </span>
                    <KeyboardArrowDown className="w-4 h-4 text-white/80" />
                  </button>

                  {/* User Menu Dropdown */}
                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-gray-900/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-700/50 p-4 z-50">
                      <div className="text-center mb-4">
                        <div className="w-14 h-14 bg-orange-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                          <span className="text-white text-lg font-semibold">
                            {user.email?.[0]?.toUpperCase() || 'U'}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mb-1">
                          {user.email?.split('@')[0] || 'User'}
                        </h3>
                        {role && (
                          <p className="text-xs text-gray-300 capitalize">
                            {role}
                          </p>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            setShowUserMenu(false)
                            router.push('/dashboard')
                          }}
                          className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm text-gray-200 hover:bg-gray-800/80 rounded-lg transition-colors"
                        >
                          <Dashboard className="w-4 h-4" />
                          <span>Dashboard</span>
                        </button>
                        
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <Logout className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                // User is not logged in - show login button
                <button
                  onClick={() => router.push('/auth/login')}
                  className="flex items-center space-x-2 px-2 sm:px-3 py-2 rounded-lg text-white hover:bg-white/10 transition-all duration-300"
                >
                  <Person className="w-4 h-4" />
                  <span className="text-sm font-medium hidden xs:block">Login</span>
                </button>
              )}

              {/* Mobile Menu Button */}
              <div className="md:hidden" ref={mobileMenuRef}>
                <button 
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    e.nativeEvent.stopImmediatePropagation()
                    const newState = !isMobileMenuOpen
                    setIsOpeningMenu(true)
                    setIsMobileMenuOpen(newState)
                    // Reset the opening flag after a short delay
                    setTimeout(() => setIsOpeningMenu(false), 200)
                  }}
                  className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {isMobileMenuOpen ? (
                    <Close className="w-6 h-6" />
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu Component */}
        <MobileMenu 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />
      </div>
    </div>
  )
}
