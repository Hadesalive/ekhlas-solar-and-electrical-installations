"use client";

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NavBar } from '@/components/ui/tubelight-navbar';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Star, 
  CheckCircle,
  ExternalLink,
  Phone,
  Mail,
  MessageCircle
} from 'lucide-react';
import { usePortfolioProject } from '@/hooks/usePortfolio';

export default function PortfolioDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);

  // Fetch portfolio item from database
  const { data: portfolioItem, isLoading, error } = usePortfolioProject(params.id as string);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <h1 className="text-2xl font-light mb-4">Loading Project...</h1>
        </div>
      </div>
    );
  }

  if (error || !portfolioItem) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-2xl font-light mb-4">Project Not Found</h1>
          <p className="text-white/60 mb-6">The project you're looking for doesn't exist or there was an error loading it.</p>
          <Button onClick={() => router.push('/portfolio')} className="bg-orange-500 hover:bg-orange-600">
            Back to Portfolio
          </Button>
        </div>
      </div>
    );
  }

  const allImages = [portfolioItem.main_image_url, ...(portfolioItem.before_photos || []), ...(portfolioItem.after_photos || [])];

  return (
    <div className="min-h-screen bg-black">
      <NavBar />
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden bg-black pt-16 sm:pt-20">
        <div className="absolute inset-0 w-full h-full">
          <img
            src={portfolioItem.main_image_url}
            alt={portfolioItem.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/60" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center text-white">
          <Badge className="bg-orange-500/90 text-white px-4 py-2 rounded-none text-lg mb-6">
            {portfolioItem.category}
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight text-white leading-tight mb-6 sm:mb-8 tracking-tight drop-shadow-2xl">
            {portfolioItem.title}
          </h1>

          <div className="flex items-center justify-center gap-6 mb-8 text-white/80">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              {portfolioItem.location}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {new Date(portfolioItem.completion_date).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400 fill-current" />
              {portfolioItem.rating} ({portfolioItem.review_count} reviews)
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setShowContactModal(true)}
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 py-4 text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500"
            >
              Get Similar Quote
              <ExternalLink className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              onClick={() => router.push('/shop')}
              className="border-2 border-white/20 text-white hover:bg-white/10 px-8 py-4 text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 bg-transparent"
            >
              Shop Equipment
            </Button>
          </div>
        </div>
      </section>

      {/* Project Details */}
      <section className="py-16 sm:py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-12">
              {/* Project Description */}
              <div>
                <h2 className="text-3xl font-light text-white mb-6">Project Overview</h2>
                <p className="text-white/80 text-lg leading-relaxed">
                  {portfolioItem.description}
                </p>
              </div>

              {/* Image Gallery */}
              {allImages.length > 1 && (
                <div>
                  <h3 className="text-2xl font-light text-white mb-6">Project Gallery</h3>
                  <div className="space-y-6">
                    {/* Main Image */}
                    <div className="relative">
                      <img
                        src={allImages[activeImage]}
                        alt={`${portfolioItem.title} - Image ${activeImage + 1}`}
                        className="w-full h-64 sm:h-80 md:h-96 object-cover rounded-none"
                      />
                    </div>
                    
                    {/* Thumbnail Navigation */}
                    <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-4">
                      {allImages.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setActiveImage(index)}
                          className={`flex-shrink-0 w-16 h-16 sm:w-24 sm:h-24 rounded-none overflow-hidden border-2 transition-all duration-200 ${
                            activeImage === index 
                              ? 'border-orange-400' 
                              : 'border-gray-600 hover:border-gray-400'
                          }`}
                        >
                          <img
                            src={image}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Project Highlights */}
              <div>
                <h3 className="text-2xl font-light text-white mb-6">Project Highlights</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-gray-800 p-4 rounded-none">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-white">Solar Panel Installation</span>
                    </div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-none">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-white">Professional Setup</span>
                    </div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-none">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-white">Quality Assurance</span>
                    </div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-none">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-white">Customer Satisfaction</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Quick Stats */}
              <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                <h3 className="text-xl font-light text-white mb-6">Project Statistics</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">System Capacity</span>
                    <span className="text-white font-medium">{portfolioItem.system_size_kw} kW</span>
                  </div>
                  {portfolioItem.panel_count && (
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Panel Count</span>
                      <span className="text-white font-medium">{portfolioItem.panel_count} panels</span>
                    </div>
                  )}
                  {portfolioItem.battery_capacity_kwh && (
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Battery Storage</span>
                      <span className="text-white font-medium">{portfolioItem.battery_capacity_kwh} kWh</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Installation Time</span>
                    <span className="text-white font-medium">5-12 days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Warranty</span>
                    <span className="text-white font-medium">25 years</span>
                  </div>
                </div>
              </div>

              {/* Financial Benefits */}
              <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                <h3 className="text-xl font-light text-white mb-6">Financial Benefits</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Project Cost</span>
                    <span className="text-white font-medium">NLe {portfolioItem.project_cost?.toLocaleString() || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Annual Savings</span>
                    <span className="text-orange-400 font-medium">NLe {portfolioItem.annual_savings_amount?.toLocaleString() || 'N/A'}</span>
                  </div>
                  {portfolioItem.payback_period_years && (
                    <div className="flex items-center justify-between">
                      <span className="text-white/60">Payback Period</span>
                      <span className="text-green-400 font-medium">{portfolioItem.payback_period_years} years</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Cost Reduction</span>
                    <span className="text-green-400 font-medium">NLe {portfolioItem.annual_savings_amount ? `${((portfolioItem.annual_savings_amount / (portfolioItem.project_cost || 1)) * 100).toFixed(1)}%` : 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Environmental Impact */}
              <div className="bg-gray-800 border border-gray-700 rounded-none p-6">
                <h3 className="text-xl font-light text-white mb-6">Environmental Impact</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Energy Generated</span>
                    <span className="text-white font-medium">1,000-5,000 kWh/month</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Carbon Offset</span>
                    <span className="text-green-400 font-medium">2-44 tons CO2/year</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">System Efficiency</span>
                    <span className="text-blue-400 font-medium">90-95%</span>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="space-y-4">
                <Button
                  onClick={() => setShowContactModal(true)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-4 text-lg rounded-none"
                >
                  Get Similar Quote
                </Button>
                <Button
                  onClick={() => router.push('/shop')}
                  className="w-full border-2 border-white/20 text-white hover:bg-white/10 rounded-none py-4 text-lg bg-transparent"
                >
                  Shop Equipment
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-none shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-light text-white">Get a Quote</h2>
              <Button 
                onClick={() => setShowContactModal(false)}
                className="p-2 hover:bg-gray-800 rounded-none text-white/70 hover:text-white bg-transparent"
              >
                ×
              </Button>
            </div>
            
            <div className="p-6">
              <p className="text-white/80 mb-6">
                Interested in a similar solar installation? Contact us for a personalized quote.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-white/80">
                  <Phone className="w-5 h-5 text-orange-400" />
                  <span>+232 88 123 456</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <Mail className="w-5 h-5 text-orange-400" />
                  <span>info@upssystemsrescue.com</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <MessageCircle className="w-5 h-5 text-orange-400" />
                  <span>WhatsApp: +232 88 123 456</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-700">
                <Button
                  onClick={() => router.push('/#contact')}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 py-3 rounded-none"
                >
                  Contact Us
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="fixed top-20 sm:top-24 left-4 sm:left-6 z-40">
        <Button
          onClick={() => router.push('/portfolio')}
          className="bg-gray-800/80 hover:bg-gray-700/80 text-white border border-gray-600 rounded-none backdrop-blur-sm text-sm sm:text-base px-3 sm:px-4 py-2 sm:py-3"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
          <span className="hidden sm:inline">Back to Portfolio</span>
          <span className="sm:hidden">Back</span>
        </Button>
      </div>
    </div>
  );
}
