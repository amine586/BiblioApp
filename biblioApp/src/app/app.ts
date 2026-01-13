import { Component, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { 
  heroBookOpen, 
  heroHeart, 
  heroChartBar,
  heroPlusCircle,
  heroCalendar 
} from '@ng-icons/heroicons/outline';
import { octHomeFill } from '@ng-icons/octicons';
import { AuthService, User } from './auth.service';

interface FloatingCard {
  title: string;
  subtitle: string;
  icon: string;
  class: string;
}

interface Feature {
  icon: string;
  title: string;
  description: string;
  linkText: string;
  borderColor: string;
  bgColor: string;
  gradientColor: string;
  textColor: string;
}

interface Stat {
  value: string;
  label: string;
}

interface Testimonial {
  name: string;
  role: string;
  initials: string;
  quote: string;
  bgColor: string;
  borderColor: string;
  avatarColor: string;
}

interface FooterSection {
  title: string;
  links: string[];
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterModule, NgIconComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  providers: [
    provideIcons({ 
      octHomeFill,
      heroBookOpen, 
      heroHeart, 
      heroChartBar,
      heroPlusCircle,
      heroCalendar 
    })
  ]
})
export class App {
  protected readonly title = signal('biblioApp');
  hasRoute = false;
  currentUser: User | null = null;
  
  constructor(private router: Router, private authService: AuthService, private location: Location) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.hasRoute = event.url !== '/';
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    this.authService.logout();
  }

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }
  
  // User Info
  userName = 'John Doe';
  userInitials = 'JD';
  readingStreak = 12;
  
  // Quick Stats
  stats = {
    books: '10K',
    readers: '5K',
    rating: '4.9'
  };
  
  // Floating Cards Data
  floatingCards: FloatingCard[] = [
    {
      title: 'Classic',
      subtitle: 'Literature',
      icon: '📖',
      class: 'top-0 left-10 from-indigo-500 to-purple-600 -rotate-12'
    },
    {
      title: 'Sci-Fi',
      subtitle: 'Adventure',
      icon: '🚀',
      class: 'top-10 right-10 from-purple-500 to-pink-600 rotate-12'
    },
    {
      title: 'Drama',
      subtitle: 'Fiction',
      icon: '🎭',
      class: 'bottom-0 left-1/2 -translate-x-1/2 from-pink-500 to-rose-600'
    }
  ];
  
  // Features Data
  features: Feature[] = [
    {
      icon: '📖',
      title: 'Extensive Collection',
      description: 'Browse through thousands of books across all genres, from timeless classics to contemporary bestsellers.',
      linkText: 'Explore Books',
      borderColor: 'border-indigo-500',
      bgColor: 'bg-indigo-100',
      gradientColor: 'from-indigo-500 to-indigo-600',
      textColor: 'text-indigo-600'
    },
    {
      icon: '🔍',
      title: 'Smart Search',
      description: 'Find any book instantly with advanced filters, intelligent tags, and powerful search algorithms.',
      linkText: 'Try Search',
      borderColor: 'border-purple-500',
      bgColor: 'bg-purple-100',
      gradientColor: 'from-purple-500 to-purple-600',
      textColor: 'text-purple-600'
    },
    {
      icon: '📊',
      title: 'Track Progress',
      description: 'Monitor your reading progress, create wish lists, and receive personalized book recommendations.',
      linkText: 'View Stats',
      borderColor: 'border-pink-500',
      bgColor: 'bg-pink-100',
      gradientColor: 'from-pink-500 to-pink-600',
      textColor: 'text-pink-600'
    },
    {
      icon: '🤝',
      title: 'Community',
      description: 'Connect with fellow readers, share reviews, and discover new books through community recommendations.',
      linkText: 'Join Now',
      borderColor: 'border-blue-500',
      bgColor: 'bg-blue-100',
      gradientColor: 'from-blue-500 to-blue-600',
      textColor: 'text-blue-600'
    },
    {
      icon: '☁️',
      title: 'Cloud Sync',
      description: 'Access your library anywhere with automatic cloud synchronization across all your devices.',
      linkText: 'Learn More',
      borderColor: 'border-green-500',
      bgColor: 'bg-green-100',
      gradientColor: 'from-green-500 to-green-600',
      textColor: 'text-green-600'
    },
    {
      icon: '🎯',
      title: 'Reading Goals',
      description: 'Set annual reading goals, track milestones, and celebrate achievements with our gamified system.',
      linkText: 'Set Goals',
      borderColor: 'border-orange-500',
      bgColor: 'bg-orange-100',
      gradientColor: 'from-orange-500 to-orange-600',
      textColor: 'text-orange-600'
    }
  ];
  
  // Global Stats
  globalStats: Stat[] = [
    { value: '10,000+', label: 'Books Available' },
    { value: '5,000+', label: 'Active Readers' },
    { value: '99%', label: 'Satisfaction Rate' },
    { value: '50+', label: 'Countries' }
  ];
  
  // Testimonials Data
  testimonials: Testimonial[] = [
    {
      name: 'Sarah Martinez',
      role: 'Avid Reader',
      initials: 'SM',
      quote: 'Biblio has completely transformed how I manage my reading. The tracking features are incredible!',
      bgColor: 'bg-gradient-to-br from-indigo-50 to-purple-50',
      borderColor: 'border-indigo-100',
      avatarColor: 'from-indigo-500 to-purple-600'
    },
    {
      name: 'James Chen',
      role: 'Book Blogger',
      initials: 'JC',
      quote: 'The smart search feature saves me so much time. I can find exactly what I\'m looking for instantly.',
      bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
      borderColor: 'border-purple-100',
      avatarColor: 'from-purple-500 to-pink-600'
    },
    {
      name: 'Emma Peterson',
      role: 'Teacher',
      initials: 'EP',
      quote: 'Perfect for organizing my classroom library. My students love exploring new books through this platform!',
      bgColor: 'bg-gradient-to-br from-pink-50 to-rose-50',
      borderColor: 'border-pink-100',
      avatarColor: 'from-pink-500 to-rose-600'
    }
  ];
  
  // Footer Sections
  footerSections: FooterSection[] = [
    {
      title: 'Product',
      links: ['Features', 'Pricing', 'API', 'Integrations']
    },
    {
      title: 'Company',
      links: ['About', 'Blog', 'Careers', 'Contact']
    },
    {
      title: 'Legal',
      links: ['Privacy', 'Terms', 'Security', 'Cookies']
    }
  ];
}
