"use client";

import { Button } from "@/components/ui/button";
import { 
  Lightbulb, 
  Build, 
  Settings, 
  Emergency,
  ArrowForward,
  CheckCircle
} from "@mui/icons-material";

const services = [
  {
    icon: Lightbulb,
    title: "Solar Installation",
    description: "Professional installation of high-efficiency solar panels for residential and commercial properties.",
    image: "https://images.pexels.com/photos/8853536/pexels-photo-8853536.jpeg?auto=compress&cs=tinysrgb&w=800",
    features: ["Custom system design", "Professional installation", "25-year warranty"]
  },
  {
    icon: Build,
    title: "Maintenance & Repair",
    description: "Regular maintenance services to ensure your solar system operates at peak efficiency.",
    image: "https://images.pexels.com/photos/35237907/pexels-photo-35237907.jpeg?auto=compress&cs=tinysrgb&w=800",
    features: ["Performance monitoring", "Cleaning services", "Component replacement"]
  },
  {
    icon: Settings,
    title: "Consultation & Design",
    description: "Expert advice and custom system design tailored to your specific energy needs and property.",
    image: "https://images.pexels.com/photos/3862135/pexels-photo-3862135.jpeg?auto=compress&cs=tinysrgb&w=800",
    features: ["Energy audit", "System sizing", "ROI analysis"]
  },
  {
    icon: Emergency,
    title: "Emergency Services",
    description: "24/7 emergency repair services for critical system failures and urgent maintenance needs.",
    image: "https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?auto=compress&cs=tinysrgb&w=800",
    features: ["24/7 availability", "Rapid response", "Emergency repairs"]
  }
];

const ServicesSection = () => {
  return (
    <section id="services" className="py-20 sm:py-24 md:py-32 bg-gray-900 text-white">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6">
        {/* Section Header - Tesla style */}
        <div className="text-center mb-16 sm:mb-20 md:mb-24">
          <div className="inline-flex items-center space-x-2 bg-orange-500/20 backdrop-blur-md text-orange-400 px-6 sm:px-8 py-3 sm:py-4 rounded-none text-sm font-medium mb-12 sm:mb-16 border border-orange-500/30 shadow-2xl">
            <CheckCircle className="w-5 h-5" />
            <span>Our Services</span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl 2xl:text-8xl font-extralight text-white mb-12 sm:mb-16 leading-tight tracking-tight drop-shadow-2xl">
            Complete Solar{' '}
            <span className="font-light text-orange-400">Solutions</span>
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            From initial consultation to ongoing maintenance, we provide end-to-end solar solutions 
            that maximize your energy savings and minimize your environmental impact.
          </p>
        </div>

        {/* Services Grid - Clean Tesla style */}
        <div className="space-y-16 sm:space-y-20">
          {services.map((service, index) => (
            <div key={index} className={`grid md:grid-cols-2 gap-12 sm:gap-16 items-center ${
              index % 2 === 1 ? 'md:grid-flow-col-dense' : ''
            }`}>
              {/* Service Image */}
              <div className={`${index % 2 === 1 ? 'md:col-start-2' : ''}`}>
                <div className="relative overflow-hidden rounded-2xl shadow-2xl">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-64 sm:h-80 md:h-96 lg:h-[400px] 2xl:h-[480px] object-cover hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>
              </div>

              {/* Service Content */}
              <div className={`${index % 2 === 1 ? 'md:col-start-1' : ''}`}>
                <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center">
                    <service.icon className="w-6 h-6 sm:w-8 sm:h-8 text-orange-400" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-extralight text-white tracking-tight drop-shadow-lg">
                    {service.title}
                  </h3>
                </div>
                
                <p className="text-base sm:text-lg text-white/70 leading-relaxed font-light mb-6 sm:mb-8 drop-shadow-lg">
                  {service.description}
                </p>

                <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm sm:text-base text-white/80">
                      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400 mr-3 sm:mr-4 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button 
                  className="bg-orange-500 text-white hover:bg-orange-600 px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium rounded-none border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 w-full sm:w-auto"
                >
                  Learn More
                  <ArrowForward className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section - Tesla style */}
        <div className="text-center mt-20 sm:mt-24 md:mt-32">
          <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/10 backdrop-blur-md rounded-none p-12 sm:p-16 md:p-20 lg:p-24 border border-orange-500/20 shadow-2xl">
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-extralight text-white mb-6 sm:mb-8 md:mb-10 tracking-tight drop-shadow-lg">
              Ready to Go <span className="text-orange-400">Solar?</span>
            </h3>
            <p className="text-lg sm:text-xl text-white/80 mb-10 sm:mb-12 md:mb-14 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
              Join hundreds of satisfied customers who have already made the switch to clean, 
              renewable solar energy. Get your free consultation today.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 justify-center">
              <Button 
                size="lg" 
                className="bg-orange-500 text-white hover:bg-orange-600 px-8 sm:px-10 md:px-12 lg:px-14 py-5 sm:py-6 md:py-7 text-base sm:text-lg font-medium rounded-none border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] transform hover:scale-105"
              >
                Get Free Consultation
                <ArrowForward className="ml-2 sm:ml-3 w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <Button 
                size="lg" 
                className="border-2 border-white/40 text-white hover:bg-white/10 px-8 sm:px-10 md:px-12 lg:px-14 py-5 sm:py-6 md:py-7 text-base sm:text-lg font-medium rounded-none backdrop-blur-md transition-all duration-500 w-full sm:w-auto min-w-[200px] sm:min-w-[240px] shadow-2xl hover:shadow-3xl transform hover:scale-105 bg-transparent"
              >
                View Our Portfolio
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
