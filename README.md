# UPS Systems Rescue - Solar Company Website

A modern, professional website for UPS Systems Rescue, a solar installation company. Built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui components.

## 🚀 Features

### Landing Page
- **Hero Section**: Compelling solar energy messaging with modern design
- **Services Section**: Showcase of solar installation, maintenance, and consultation services
- **Responsive Navigation**: Mobile-friendly navigation with dropdown menus
- **Modern Footer**: Company information, links, and contact details

### Shop Page
- **Product Catalog**: Grid layout of solar equipment and accessories
- **Search & Filtering**: Category-based filtering and search functionality
- **Product Cards**: Detailed product information with ratings and pricing
- **Wishlist & Cart**: Interactive shopping features

### Dashboard
- **Overview Dashboard**: Key business metrics and recent activity
- **Order Management**: Track and manage customer orders
- **Product Management**: Manage product catalog and inventory
- **Analytics**: Business performance insights and reporting

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom solar-themed design system
- **UI Components**: shadcn/ui components
- **Icons**: Material-UI Icons
- **State Management**: React hooks for local state
- **Responsive Design**: Mobile-first approach with responsive breakpoints

## 🎨 Design Principles

- **Modern Aesthetics**: Clean, professional design that doesn't look AI-generated
- **Visual Hierarchy**: Clear information architecture and typography scale
- **Solar Theme**: Custom color palette with solar yellow, orange, and blue
- **Accessibility**: Proper contrast ratios and semantic HTML
- **Performance**: Optimized images and efficient component rendering

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── page.tsx          # Landing page
│   ├── shop/             # Shop page
│   ├── dashboard/        # Dashboard page
│   └── globals.css       # Global styles and CSS variables
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components (Navigation, Footer)
│   └── sections/         # Page sections (Hero, Services)
└── lib/                  # Utility functions
    └── utils.ts          # shadcn/ui utilities
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ups-system-rescue
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Key Components

### Navigation Component
- Fixed header with solar-themed logo
- Responsive navigation menu
- Mobile-friendly hamburger menu
- Call-to-action buttons

### Hero Section
- Compelling headline with gradient text
- Interactive floating cards
- Statistics display
- Call-to-action buttons

### Services Section
- Service cards with icons and descriptions
- Feature lists for each service
- Hover effects and animations
- Call-to-action section

### Shop Page
- Product grid with filtering
- Search functionality
- Product ratings and reviews
- Add to cart and wishlist features

### Dashboard
- Tabbed interface for different sections
- Statistics cards with icons
- Data tables for orders and products
- Analytics and insights

## 🎨 Custom Design System

### Color Palette
- **Solar Yellow**: `#FFD700` - Primary accent color
- **Solar Orange**: `#FF8C00` - Secondary accent color  
- **Solar Blue**: `#0080FF` - Primary brand color
- **Neutral Grays**: Professional grays for text and backgrounds

### Typography
- **Headings**: Bold, clear hierarchy with solar gradient accents
- **Body Text**: Readable sans-serif fonts with proper line heights
- **Buttons**: Consistent button styles with hover effects

### Spacing & Layout
- **Grid System**: Responsive grid layouts using Tailwind CSS
- **Spacing Scale**: Consistent spacing using Tailwind's spacing scale
- **Container Widths**: Max-width containers for optimal reading experience

## 📱 Responsive Design

- **Mobile First**: Designed for mobile devices first
- **Breakpoints**: Responsive breakpoints for tablet and desktop
- **Touch Friendly**: Proper touch targets for mobile devices
- **Flexible Layouts**: Grid and flexbox layouts that adapt to screen sizes

## 🔧 Customization

### Adding New Pages
1. Create a new directory in `src/app/`
2. Add `page.tsx` file
3. Import and use Navigation and Footer components
4. Add routing in the navigation menu

### Modifying Colors
1. Update CSS variables in `src/app/globals.css`
2. Modify Tailwind config in `tailwind.config.ts`
3. Update component classes to use new color variables

### Adding New Components
1. Create component file in appropriate directory
2. Export component with proper TypeScript types
3. Import and use in pages as needed

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Environment Variables
Create a `.env.local` file for any environment-specific configurations.

## 📝 License

This project is proprietary software for UPS Systems Rescue.

## 🤝 Contributing

This is a private project for UPS Systems Rescue. For questions or support, please contact the development team.

---

**Built with ❤️ for the solar energy industry**
