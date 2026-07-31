"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowForward, Phone, Email, LocationOn, Schedule, WhatsApp } from "@mui/icons-material";

const ContactSection = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    service: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Format the message for WhatsApp
      const whatsappMessage = `*New Contact Form Submission*

*Name:* ${formData.firstName} ${formData.lastName}
*Email:* ${formData.email}
*Phone:* ${formData.phone}
*Service:* ${formData.service}
*Message:* ${formData.message}

*Submitted via website contact form*`;

      // Encode the message for WhatsApp URL
      const encodedMessage = encodeURIComponent(whatsappMessage);
      
      // WhatsApp API URL with the Sierra Leone number
      const whatsappUrl = `https://wa.me/23274762243?text=${encodedMessage}`;
      
      // Open WhatsApp with the pre-filled message
      window.open(whatsappUrl, '_blank');
      
      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        service: '',
        message: ''
      });

      // Show success feedback (you can add a toast notification here)
      alert('Message sent successfully! Opening WhatsApp...');
      
    } catch (error) {
      console.error('Error sending message:', error);
      alert('There was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 md:py-32 bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-16 sm:mb-20 md:mb-24">
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extralight text-white mb-12 sm:mb-16 leading-tight tracking-tight drop-shadow-2xl">
            Get In
            <br />
            <span className="font-light text-orange-400">Touch</span>
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 max-w-4xl mx-auto leading-relaxed font-light drop-shadow-lg px-4">
            Ready to start your solar journey? Contact us for a free consultation and quote.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 sm:gap-16 md:gap-20">
          {/* Contact Form */}
          <div>
            <Card className="border border-white/20 shadow-lg bg-gray-900/50 backdrop-blur-sm rounded-none">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl sm:text-3xl font-light text-white">
                  Send us a Message
                </CardTitle>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label htmlFor="firstName" className="text-sm font-medium text-white/80">
                        First Name *
                      </Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        type="text"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="mt-2 border-white/20 bg-gray-800 text-white rounded-none focus:border-white focus:ring-white placeholder:text-white/50"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-sm font-medium text-white/80">
                        Last Name *
                      </Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        type="text"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="mt-2 border-white/20 bg-gray-800 text-white rounded-none focus:border-white focus:ring-white placeholder:text-white/50"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-white/80">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="mt-2 border-white/20 bg-gray-800 text-white rounded-none focus:border-white focus:ring-white placeholder:text-white/50"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-white/80">
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+232 74 123 456"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="mt-2 border-white/20 bg-gray-800 text-white rounded-none focus:border-white focus:ring-white placeholder:text-white/50"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="service" className="text-sm font-medium text-white/80">
                      Service Needed *
                    </Label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={handleInputChange}
                      required
                      className="mt-2 w-full border border-white/20 bg-gray-800 text-white rounded-none px-3 py-2 focus:border-white focus:ring-white"
                    >
                      <option value="">Select a service</option>
                      <option value="Residential Solar Installation">Residential Solar Installation</option>
                      <option value="Commercial Solar Installation">Commercial Solar Installation</option>
                      <option value="Maintenance & Repair">Maintenance & Repair</option>
                      <option value="Consultation & Design">Consultation & Design</option>
                      <option value="Emergency Service">Emergency Service</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <Label htmlFor="message" className="text-sm font-medium text-white/80">
                      Message *
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Tell us about your project, location, and requirements..."
                      rows={4}
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      className="mt-2 border-white/20 bg-gray-800 text-white rounded-none focus:border-white focus:ring-white placeholder:text-white/50"
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-orange-500 text-white hover:bg-orange-600 py-4 sm:py-6 text-sm sm:text-base font-medium rounded-none border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        Send via WhatsApp
                        <WhatsApp className="ml-2 w-4 h-4" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </form>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-8 sm:space-y-12">
            {/* Company Info */}
            <div>
              <h3 className="text-2xl sm:text-3xl font-light text-white mb-6 sm:mb-8 tracking-tight">
                Contact Information
              </h3>
              
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-medium text-white mb-1">Phone</div>
                    <div className="text-sm sm:text-base text-white/70">+232 74 762 243</div>
                    <div className="text-sm sm:text-base text-white/70">Available 24/7</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
                    <Email className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-medium text-white mb-1">Email</div>
                    <div className="text-sm sm:text-base text-white/70">info@upssystemsrescue.com</div>
                    <div className="text-sm sm:text-base text-white/70">support@upssystemsrescue.com</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
                    <LocationOn className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-medium text-white mb-1">Address</div>
                    <div className="text-sm sm:text-base text-white/70">3 Benjamin Lane</div>
                    <div className="text-sm sm:text-base text-white/70">Freetown, Sierra Leone</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-none flex items-center justify-center flex-shrink-0">
                    <Schedule className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-medium text-white mb-1">Business Hours</div>
                    <div className="text-sm sm:text-base text-white/70">Monday - Friday: 8:00 AM - 6:00 PM</div>
                    <div className="text-sm sm:text-base text-white/70">Saturday: 9:00 AM - 4:00 PM</div>
                    <div className="text-sm sm:text-base text-white/70">Sunday: Closed</div>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Contact */}
            <div className="bg-green-600/20 backdrop-blur-sm p-6 sm:p-8 border border-green-500/30">
              <div className="flex items-center gap-3 mb-4">
                <WhatsApp className="w-6 h-6 text-green-400" />
                <h4 className="text-xl sm:text-2xl font-light text-white tracking-tight">
                  WhatsApp Contact
                </h4>
              </div>
              <p className="text-white/70 mb-4 sm:mb-6 font-light text-sm sm:text-base">
                Prefer to chat directly? Send us a WhatsApp message for instant response.
              </p>
              <Button 
                onClick={() => window.open('https://wa.me/23274762243?text=Hi! I\'m interested in solar services.', '_blank')}
                className="w-full bg-green-600 hover:bg-green-700 text-white border-0 py-3 sm:py-4 text-sm sm:text-base font-medium rounded-none shadow-lg hover:shadow-xl transition-all duration-500 transform hover:scale-105"
              >
                <WhatsApp className="mr-2 w-4 h-4" />
                Chat on WhatsApp
              </Button>
            </div>

            {/* Emergency Contact */}
            <div className="bg-gray-900/50 backdrop-blur-sm p-6 sm:p-8 border border-white/20">
              <h4 className="text-xl sm:text-2xl font-light text-white mb-3 sm:mb-4 tracking-tight">
                Emergency Service
              </h4>
              <p className="text-white/70 mb-4 sm:mb-6 font-light text-sm sm:text-base">
                For urgent maintenance or emergency repairs, call our 24/7 hotline.
              </p>
              <div className="text-xl sm:text-2xl font-medium text-white mb-2">
                +232 74 762 243
              </div>
              <div className="text-xs sm:text-sm text-white/60">
                Available 24 hours, 7 days a week
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
