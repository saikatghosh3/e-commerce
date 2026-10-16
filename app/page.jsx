import HeroSection from '@/components/home/HeroSection';
import TrustSection from '@/components/home/TrustSection';
import FeaturedCategoriesSection from '@/components/home/FeaturedCategoriesSection';
import FeaturedProductsSection from '@/components/home/FeaturedProductsSection';
import BestSellingProductsSection from '@/components/home/BestSellingProductsSection';
import FAQSection from '@/components/home/FAQSection';
import AdvertisementSlot from '@/components/home/AdvertisementSlot';
import SideCartButton from '@/components/home/SideCartButton';
import {
  getFeaturedProducts,
  getBestSellingProducts,
  getActiveAdvertisements,
  getFeaturedCategories,
} from '@/lib/queries';

export default async function Home() {
  const [featuredProducts, bestSellingProducts, advertisements, featuredCategories] =
    await Promise.all([
      getFeaturedProducts(200),
      getBestSellingProducts(8),
      getActiveAdvertisements(),
      getFeaturedCategories(12),
    ]);

  return (
    <main>
      <HeroSection />
      <SideCartButton />
      <AdvertisementSlot advertisements={advertisements} position="after-hero" />
      <TrustSection />
      <FeaturedCategoriesSection categories={featuredCategories} />
      <BestSellingProductsSection products={bestSellingProducts} loading={false} />
      <AdvertisementSlot advertisements={advertisements} position="after-trust" />
      <FeaturedProductsSection featuredProducts={featuredProducts} loading={false} />
      <AdvertisementSlot advertisements={advertisements} position="after-products" />
      <FAQSection />
    </main>
  );
}
