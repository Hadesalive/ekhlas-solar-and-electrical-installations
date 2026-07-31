"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { 
  Home, 
  Build, 
  ShoppingCart, 
  Info,
  PhotoLibrary,
  ContactSupport,
  Close
} from "@mui/icons-material"

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  { name: "Home", url: "/", icon: Home },
  { name: "Services", url: "/#services", icon: Build },
  { name: "About", url: "/#about", icon: Info },
  { name: "Portfolio", url: "/#portfolio", icon: PhotoLibrary },
  { name: "Shop", url: "/shop", icon: ShoppingCart },
  { name: "Contact", url: "/#contact", icon: ContactSupport },
]

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const router = useRouter()
  
  if (!isOpen) {
    return null
  }

  const handleNavigation = (url: string) => {
    onClose() // Close the menu first
    router.push(url) // Use Next.js router
  }
  
  return (
    <div 
      className="fixed inset-0 z-[9999] md:hidden"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        transform: 'none',
        maxWidth: 'none',
        maxHeight: 'none',
        overflow: 'visible'
      }}
    >
      {/* Dark Background */}
      <div 
        className="absolute inset-0 bg-black/90"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100%'
        }}
      ></div>
      
      {/* Menu Content */}
      <div 
        className="relative h-full w-full flex flex-col"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          minHeight: '100vh'
        }}
      >
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-colors"
        >
          <Close className="w-6 h-6" />
        </button>

        {/* Navigation Items */}
        <div 
          className="flex-1 p-6 pt-20 space-y-4 overflow-y-auto"
          style={{
            flex: 1,
            width: '100%',
            minHeight: 0
          }}
        >


          {/* Navigation Links */}
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.url)}
                className="w-full flex items-center space-x-4 p-4 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-colors text-white"
              >
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="font-medium">{item.name}</span>
              </button>
            )
          })}
        </div>


      </div>
    </div>
  )
}
