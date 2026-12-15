import {
  Briefcase,
  Car,
  Film,
  Gift,
  HeartPulse,
  Home,
  Laptop,
  Receipt,
  Repeat,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

interface CategoryIconProps {
  icon: string;
  className?: string;
}

export function CategoryIcon({ icon, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (icon) {
    case 'home':
      return <Home className={className} />;
    case 'shopping-cart':
      return <ShoppingCart className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'receipt':
      return <Receipt className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    default:
      return <Tag className={className} />;
  }
}
