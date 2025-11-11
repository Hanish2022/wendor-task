import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load products data
let productsData = null;

export function loadProducts() {
  if (!productsData) {
    try {
      // Try root folder first, then backend folder
      const rootDataPath = join(__dirname, '..', '..', 'data.json');
      const backendDataPath = join(__dirname, '..', 'data.json');
      let dataPath;
      
      try {
        readFileSync(rootDataPath, 'utf-8');
        dataPath = rootDataPath;
        console.log('Loading products from root data.json');
      } catch {
        dataPath = backendDataPath;
        console.log('Loading products from backend/data.json');
      }
      
      const rawData = readFileSync(dataPath, 'utf-8');
      const data = JSON.parse(rawData);
      
      // Transform data to match API schema
      productsData = data
        .filter(product => product.is_active === true) // Only active products
        .map(product => ({
          id: parseInt(product.product_id),
          name: product.product_name,
          price: parseFloat(product.product_price),
          image_url: product.image || product.image_mini || '',
          category: product.brand_name || 'Uncategorized',
          meta_data: {
            brand_id: product.brand_id,
            brand_name: product.brand_name,
            sku_id: product.sku_id,
            barcode: product.barcode,
            description: product.description,
            weight: product.weight,
            unit_of_measurement: product.unit_of_measurement,
            is_active: product.is_active,
            shelf_life_duration: product.shelf_life_duration,
            shelf_life_count: product.shelf_life_count,
            organisation_id: product.organisation_id
          }
        }));
    } catch (error) {
      console.error('Error loading products data:', error);
      productsData = [];
    }
  }
  return productsData;
}

export function getProductById(id) {
  const products = loadProducts();
  return products.find(p => p.id === parseInt(id));
}

export function getAllProducts() {
  return loadProducts();
}

// Function to clear cache and reload products (useful for development)
export function reloadProducts() {
  productsData = null;
  return loadProducts();
}

