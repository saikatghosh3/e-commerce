import { getProducts, getCategories, getSearchSuggestions } from '@/lib/queries';
import ProductsClient from '@/components/ProductsClient';

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const category = params?.category || undefined;
  const subCategory = params?.subCategory || undefined;
  const search = params?.search || undefined;
  const minPrice = params?.minPrice || undefined;
  const maxPrice = params?.maxPrice || undefined;
  const page = Number(params?.page) || 1;

  const [productsData, categories] = await Promise.all([
    getProducts({ category, subCategory, search, minPrice, maxPrice, page, limit: 12 }),
    getCategories(),
  ]);

  // Zero results = marketing opportunity: always suggest alternatives instead
  // of showing a dead end (relaxed match first, then popular products).
  let suggestions = { products: [], source: 'popular' };
  if (productsData.products.length === 0) {
    suggestions = await getSearchSuggestions(search, 8);
  }

  return (
    <ProductsClient
      initialProducts={productsData.products}
      initialPagination={productsData.pagination}
      serverCategories={categories}
      searchQuery={search || ''}
      suggestions={suggestions.products}
      suggestionSource={suggestions.source}
    />
  );
}
