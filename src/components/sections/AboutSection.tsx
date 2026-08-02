"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowForward, Star, EmojiEvents, Shield } from "@mui/icons-material";



const achievements = [
  {
    icon: Star,
    title: "4.9★ Rating",
    description: "Customer satisfaction score"
  },
  {
    icon: EmojiEvents,
    title: "25+ Years",
    description: "Industry experience"
  },
  {
    icon: Shield,
    title: "BBB A+ Rating",
    description: "Business reliability"
  }
];

const AboutSection = () => {
  return (
    <section id="about" className="py-20 sm:py-24 md:py-32 bg-black text-white">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-16 sm:mb-20 md:mb-24">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl font-extralight text-white mb-12 sm:mb-16 leading-tight tracking-tight drop-shadow-2xl">
            About Our{' '}
            <span className="font-light text-orange-400">Company</span>
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            Leading solar energy solutions with over 25 years of experience in residential and commercial installations.
          </p>
        </div>

        {/* Company Story */}
        <div className="grid md:grid-cols-2 gap-12 sm:gap-16 md:gap-20 items-center mb-20 sm:mb-24 md:mb-32">
          <div>
            <h3 className="text-3xl sm:text-4xl font-extralight text-white mb-6 sm:mb-8 tracking-tight drop-shadow-lg">
              Our Mission
            </h3>
            <p className="text-base sm:text-lg text-white/70 leading-relaxed font-light mb-6 sm:mb-8">
              To make solar energy accessible to every homeowner while providing exceptional service, 
              support, and sustainable solutions that benefit both our customers and the planet.
            </p>
            <p className="text-base sm:text-lg text-white/70 leading-relaxed font-light mb-10 sm:mb-12">
              We believe in the power of renewable energy to transform communities and create a 
              brighter future for generations to come.
            </p>
            <Button 
              className="bg-orange-500 text-white hover:bg-orange-600 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium rounded-none border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 w-full sm:w-auto"
            >
              Learn More
              <ArrowForward className="ml-2 w-4 h-4" />
            </Button>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80" 
              alt="Solar panels on modern home" 
              className="w-full h-64 sm:h-80 md:h-96 lg:h-[500px] object-cover shadow-2xl rounded-2xl"
            />
            {/* Tesla-style image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-2xl" />
          </div>
        </div>

        {/* Achievements */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <Card key={index} className="border border-white/20 shadow-xl bg-gray-900/50 backdrop-blur-md text-center rounded-2xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                <CardHeader className="pb-6">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg">
                    <Icon className="w-8 h-8 sm:w-10 sm:h-10 text-orange-400" />
                  </div>
                  <CardTitle className="text-2xl sm:text-3xl font-extralight text-white mb-2 sm:mb-3 drop-shadow-lg">
                    {achievement.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-white/70 font-light text-sm sm:text-base">
                    {achievement.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
