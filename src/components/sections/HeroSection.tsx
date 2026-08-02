"use client";

import { Button } from "@/components/ui/button";
import { ArrowForward, PlayArrow } from "@mui/icons-material";

const HERO_IMAGE = "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=2000&q=80";

const HeroSection = () => {
  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black pt-0 sm:pt-4 md:pt-8 lg:pt-12">
      {/* Background Image - Tesla style with sophisticated treatment */}
      <div className="absolute inset-0 w-full h-full">
        <img 
          src={HERO_IMAGE}
          alt="Solar panels on modern home roof"
          className="w-full h-full object-cover"
        />
        {/* Tesla-style gradient overlays for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/50" />
      </div>

      <div className="relative z-10 max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 text-center text-white flex flex-col justify-center min-h-screen -mt-8 sm:-mt-12 md:-mt-16">
        {/* Tesla-style main headline with company colors */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-extralight text-white leading-tight mb-6 sm:mb-8 tracking-tight drop-shadow-2xl">
          Solar Energy{' '}
          <span className="font-light text-orange-400">Made Simple</span>
        </h1>

        {/* Tesla-style subtitle with better contrast */}
        <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-16 sm:mb-20 md:mb-24 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
          Professional installation, maintenance, and support for your solar journey. 
          Save money while helping the planet.
        </p>

        {/* Tesla-style CTA Buttons with company colors */}
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 justify-center mb-20 sm:mb-24 md:mb-28 px-4">
          <Button 
            size="lg" 
            className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 lg:px-14 py-5 sm:py-6 md:py-7 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] transform hover:scale-105"
          >
            Get Started
            <ArrowForward className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          <Button
            size="lg"
            className="border-2 border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-white px-8 sm:px-10 md:px-12 lg:px-14 py-5 sm:py-6 md:py-7 text-base sm:text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] shadow-2xl hover:shadow-3xl transform hover:scale-105 bg-transparent"
          >
            <PlayArrow className="mr-2 sm:mr-3 w-4 h-4 sm:w-5 sm:h-5" />
            Learn More
          </Button>
        </div>

        {/* Tesla-style trust indicators with company colors - Better mobile layout */}
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-4 xs:gap-6 sm:gap-12 md:gap-16 lg:gap-20 max-w-5xl mx-auto px-2 sm:px-4">
          <div className="text-center">
            <div className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extralight text-orange-400 mb-2 xs:mb-3 sm:mb-4 drop-shadow-lg">25+</div>
            <div className="text-xs xs:text-sm sm:text-base text-white/80 font-light">Years Experience</div>
          </div>
          <div className="text-center">
            <div className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extralight text-orange-400 mb-2 xs:mb-3 sm:mb-4 drop-shadow-lg">4.9★</div>
            <div className="text-xs xs:text-sm sm:text-base text-white/80 font-light">Customer Rating</div>
          </div>
          <div className="text-center">
            <div className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extralight text-orange-400 mb-2 xs:mb-3 sm:mb-4 drop-shadow-lg">24/7</div>
            <div className="text-xs xs:text-sm sm:text-base text-white/80 font-light">Support</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
