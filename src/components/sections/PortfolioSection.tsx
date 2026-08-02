"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Home, Building2, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { usePortfolioProjects } from "@/hooks/usePortfolio";
import { motion } from "framer-motion";

const PortfolioSection = () => {
  const router = useRouter();
  const { data: projects = [], isLoading } = usePortfolioProjects();

  // Get first 3 projects for the landing page preview
  const featuredProjects = projects.slice(0, 3);

  return (
    <section id="portfolio" className="py-20 sm:py-24 md:py-32 bg-gray-900 text-white">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-16 sm:mb-20 md:mb-24">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl font-extralight text-white mb-12 sm:mb-16 leading-tight tracking-tight drop-shadow-2xl">
            Our{' '}
            <span className="font-light text-orange-400">Portfolio</span>
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            Real projects, real results. See how we've transformed properties with solar energy solutions across Sierra Leone.
          </p>
          
          {/* View All Portfolio Button */}
          <div className="mt-8 sm:mt-12">
            <Button 
              onClick={() => router.push('/portfolio')}
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 py-4 sm:py-5 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105"
            >
              <TrendingUp className="mr-2 sm:mr-3 w-5 h-5" />
              View All Projects
              <ArrowRight className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-6"></div>
            <h3 className="text-2xl font-light text-white mb-4">Loading Projects...</h3>
          </div>
        )}

        {/* Project Gallery */}
        {!isLoading && featuredProjects.length > 0 && (
          <div className="space-y-20 sm:space-y-24 md:space-y-32">
            {featuredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className={`grid lg:grid-cols-2 gap-12 sm:gap-16 md:gap-20 items-center ${
                  index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''
                }`}
              >
                {/* Project Images */}
                <div className={`${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                  <div className="grid grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <div className="text-sm text-orange-400 mb-2 sm:mb-3 font-medium drop-shadow-lg">Before</div>
                      <div className="relative overflow-hidden shadow-2xl rounded-lg">
                        <img 
                          src={project.before_photos?.[0] || project.main_image_url} 
                          alt={`${project.title} - Before`}
                          className="w-full h-48 sm:h-56 md:h-64 object-cover hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-orange-400 mb-2 sm:mb-3 font-medium drop-shadow-lg">After</div>
                      <div className="relative overflow-hidden shadow-2xl rounded-lg">
                        <img 
                          src={project.after_photos?.[0] || project.main_image_url} 
                          alt={`${project.title} - After`}
                          className="w-full h-48 sm:h-56 md:h-64 object-cover hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Project Details */}
                <div className={`${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                  <div className="flex items-center gap-3 mb-6 sm:mb-8">
                    {project.category === 'Residential' ? (
                      <Home className="w-5 h-5 text-orange-400" />
                    ) : (
                      <Building2 className="w-5 h-5 text-orange-400" />
                    )}
                    <span className="text-sm text-orange-400 font-medium">{project.category}</span>
                  </div>
                  
                  <h3 className="text-2xl sm:text-3xl font-extralight text-white mb-4 sm:mb-6 tracking-tight drop-shadow-lg">
                    {project.title}
                  </h3>
                  
                  <p className="text-white/70 leading-relaxed font-light mb-8 sm:mb-10 drop-shadow-lg text-sm sm:text-base">
                    {project.description}
                  </p>

                  {/* Project Stats */}
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
                    <div>
                      <div className="text-xl sm:text-2xl font-extralight text-orange-400 mb-1 sm:mb-2 drop-shadow-lg">
                        {project.annual_savings_amount ? `NLe ${project.annual_savings_amount.toLocaleString()}/year` : 'N/A'}
                      </div>
                      <div className="text-xs sm:text-sm text-white/60">Annual Savings</div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-extralight text-orange-400 mb-1 sm:mb-2 drop-shadow-lg">
                        {project.panel_count ? `${project.panel_count} panels` : 'N/A'}
                      </div>
                      <div className="text-xs sm:text-sm text-white/60">Solar Panels</div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-extralight text-orange-400 mb-1 sm:mb-2 drop-shadow-lg">
                        {project.system_size_kw ? `${project.system_size_kw} kW` : 'N/A'}
                      </div>
                      <div className="text-xs sm:text-sm text-white/60">System Power</div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-extralight text-orange-400 mb-1 sm:mb-2 drop-shadow-lg">
                        {project.location}
                      </div>
                      <div className="text-xs sm:text-sm text-white/60">Location</div>
                    </div>
                  </div>

                  <Button 
                    onClick={() => router.push(`/portfolio/${project.id}`)}
                    className="bg-orange-500 text-white hover:bg-orange-600 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium rounded-none border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 w-full sm:w-auto"
                  >
                    View Details
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* No Projects State */}
        {!isLoading && featuredProjects.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-800 rounded-none flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-10 h-10 text-white/30" />
            </div>
            <h3 className="text-2xl font-light text-white mb-4">No projects available yet</h3>
            <p className="text-white/60 mb-8 text-lg">Check back soon for our latest solar installations.</p>
          </div>
        )}

        {/* CTA Section */}
        <div className="text-center mt-20 sm:mt-24 md:mt-32">
          <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/10 backdrop-blur-md p-12 sm:p-16 md:p-20 lg:p-24 border border-orange-500/20 shadow-2xl">
            <h3 className="text-3xl sm:text-4xl font-extralight text-white mb-6 sm:mb-8 tracking-tight drop-shadow-lg">
              Ready to Start Your <span className="text-orange-400">Project?</span>
            </h3>
            <p className="text-lg sm:text-xl text-white/80 mb-10 sm:mb-12 max-w-3xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
              Join our portfolio of successful solar installations. Get a free consultation and quote today.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 justify-center">
              <Button 
                size="lg" 
                className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[220px] transform hover:scale-105"
              >
                Get Free Quote
                <ArrowRight className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <Button 
                size="lg" 
                onClick={() => router.push('/portfolio')}
                className="border-2 border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-white px-8 sm:px-10 md:px-12 py-5 sm:py-6 text-base sm:text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 shadow-2xl hover:shadow-3xl transform hover:scale-105 w-full sm:w-auto min-w-[200px] sm:min-w-[220px] bg-transparent"
              >
                <TrendingUp className="mr-2 sm:mr-3 w-4 h-4 sm:w-5 sm:h-5" />
                View All Projects
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection;
