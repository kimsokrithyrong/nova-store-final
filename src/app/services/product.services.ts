import { Injectable } from '@angular/core';
import { ProductModel, ProductType } from '../models/product.model';

const STORAGE_KEY = 'nova_pc_products_v4';

/**
 * The product names, prices and stock come from the DummyJSON API:
 * https://dummyjson.com/products/category/laptops (also tablets and mobile-accessories).
 * The photos are files in public/assets, so they work without the internet.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductServices {
  products: ProductModel[] = [];

  private defaultProducts: ProductModel[] = [
    // ---------- laptops ----------
    {
      id: 78,
      type: 'laptop',
      name: 'Apple MacBook Pro 14 Inch Space Grey',
      brand: 'Apple',
      price: 1999.99,
      category: 'Laptops',
      color: 'Grey',
      image: 'assets/laptops/macbook-pro-14.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 year warranty'],
      stock: 24,
      description:
        'The MacBook Pro 14 Inch in Space Grey is a powerful and sleek laptop, featuring Apple\'s M1 Pro chip for exceptional performance and a stunning Retina display.',
    },
    {
      id: 79,
      type: 'laptop',
      name: 'Asus Zenbook Pro Dual Screen Laptop',
      brand: 'Asus',
      price: 1799.99,
      category: 'Laptops',
      color: 'Grey',
      image: 'assets/laptops/asus-zenbook-duo.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 year warranty'],
      stock: 45,
      description:
        'The Asus Zenbook Pro Dual Screen Laptop is a high-performance device with dual screens, providing productivity and versatility for creative professionals.',
    },
    {
      id: 80,
      type: 'laptop',
      name: 'Huawei Matebook X Pro',
      brand: 'Huawei',
      price: 1399.99,
      category: 'Laptops',
      color: 'Grey',
      image: 'assets/laptops/huawei-matebook.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['No warranty'],
      stock: 75,
      description:
        'The Huawei Matebook X Pro is a slim and stylish laptop with a high-resolution touchscreen display, offering a premium experience for users on the go.',
    },
    {
      id: 81,
      type: 'laptop',
      name: 'Lenovo Yoga 920',
      brand: 'Lenovo',
      price: 1099.99,
      category: 'Laptops',
      color: 'Grey',
      image: 'assets/laptops/lenovo-yoga.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['6 months warranty'],
      stock: 40,
      description:
        'The Lenovo Yoga 920 is a 2-in-1 convertible laptop with a flexible hinge, allowing you to use it as a laptop or tablet, offering versatility and portability.',
    },
    {
      id: 82,
      type: 'laptop',
      name: 'New DELL XPS 13 9300 Laptop',
      brand: 'Dell',
      price: 1499.99,
      category: 'Laptops',
      color: 'Grey',
      image: 'assets/laptops/dell-xps-13.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['2 year warranty'],
      stock: 74,
      description:
        'The New DELL XPS 13 9300 Laptop is a compact and powerful device, featuring a virtually borderless InfinityEdge display and high-end performance for various tasks.',
    },
    // ---------- tablets ----------
    {
      id: 159,
      type: 'tablet',
      name: 'iPad Mini 2021 Starlight',
      brand: 'Apple',
      price: 499.99,
      category: 'Tablets',
      color: 'Grey',
      image: 'assets/tablets/ipad-mini.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['2 year warranty'],
      stock: 47,
      description:
        'The iPad Mini 2021 in Starlight is a compact and powerful tablet from Apple. Featuring a stunning Retina display, powerful A-series chip, and a sleek design, it offers a premium tablet experience.',
    },
    {
      id: 160,
      type: 'tablet',
      name: 'Samsung Galaxy Tab S8 Plus Grey',
      brand: 'Samsung',
      price: 599.99,
      category: 'Tablets',
      color: 'Grey',
      image: 'assets/tablets/samsung-galaxy-tab-s8.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 months warranty'],
      stock: 62,
      description:
        'The Samsung Galaxy Tab S8 Plus in Grey is a high-performance Android tablet by Samsung. With a large AMOLED display, powerful processor, and S Pen support, it\'s ideal for productivity and entertainment.',
    },
    {
      id: 161,
      type: 'tablet',
      name: 'Samsung Galaxy Tab White',
      brand: 'Samsung',
      price: 349.99,
      category: 'Tablets',
      color: 'White',
      image: 'assets/tablets/samsung-galaxy-tab.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 months warranty'],
      stock: 92,
      description:
        'The Samsung Galaxy Tab in White is a sleek and versatile Android tablet. With a vibrant display, long-lasting battery, and a range of features, it offers a great user experience for various tasks.',
    },
    // ---------- mobile accessories ----------
    {
      id: 99,
      type: 'accessory',
      name: 'Amazon Echo Plus',
      brand: 'Amazon',
      price: 99.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/amazon-echo-plus.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['6 months warranty'],
      stock: 61,
      description:
        'The Amazon Echo Plus is a smart speaker with built-in Alexa voice control. It features premium sound quality and serves as a hub for controlling smart home devices.',
    },
    {
      id: 100,
      type: 'accessory',
      name: 'Apple Airpods',
      brand: 'Apple',
      price: 129.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/apple-airpods.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 year warranty'],
      stock: 67,
      description:
        'The Apple Airpods offer a seamless wireless audio experience. With easy pairing, high-quality sound, and Siri integration, they are perfect for on-the-go listening.',
    },
    {
      id: 101,
      type: 'accessory',
      name: 'Apple AirPods Max Silver',
      brand: 'Apple',
      price: 549.99,
      category: 'Mobile Accessories',
      color: 'Silver',
      image: 'assets/accessories/airpods-max.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['No warranty'],
      stock: 59,
      description:
        'The Apple AirPods Max in Silver are premium over-ear headphones with high-fidelity audio, adaptive EQ, and active noise cancellation. Experience immersive sound in style.',
    },
    {
      id: 102,
      type: 'accessory',
      name: 'Apple Airpower Wireless Charger',
      brand: 'Apple',
      price: 79.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/wireless-charger.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['2 year warranty'],
      stock: 1,
      description:
        'The Apple AirPower Wireless Charger provides a convenient way to charge your compatible Apple devices wirelessly. Simply place your devices on the charging mat for effortless charging.',
    },
    {
      id: 103,
      type: 'accessory',
      name: 'Apple HomePod Mini Cosmic Grey',
      brand: 'Apple',
      price: 99.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/homepod-mini.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 months warranty'],
      stock: 27,
      description:
        'The Apple HomePod Mini in Cosmic Grey is a compact smart speaker that delivers impressive audio and integrates seamlessly with the Apple ecosystem for a smart home experience.',
    },
    {
      id: 104,
      type: 'accessory',
      name: 'Apple iPhone Charger',
      brand: 'Apple',
      price: 19.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/iphone-charger.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['1 year warranty'],
      stock: 31,
      description:
        'The Apple iPhone Charger is a high-quality charger designed for fast and efficient charging of your iPhone. Ensure your device stays powered up and ready to go.',
    },
    {
      id: 105,
      type: 'accessory',
      name: 'Apple MagSafe Battery Pack',
      brand: 'Apple',
      price: 99.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/battery-pack.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['2 year warranty'],
      stock: 1,
      description:
        'The Apple MagSafe Battery Pack is a portable and convenient way to add extra battery life to your MagSafe-compatible iPhone. Attach it magnetically for a secure connection.',
    },
    {
      id: 106,
      type: 'accessory',
      name: 'Apple Watch Series 4 Gold',
      brand: 'Apple',
      price: 349.99,
      category: 'Mobile Accessories',
      color: 'Gold',
      image: 'assets/accessories/apple-watch-4.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['6 months warranty'],
      stock: 33,
      description:
        'The Apple Watch Series 4 in Gold is a stylish and advanced smartwatch with features like heart rate monitoring, fitness tracking, and a beautiful Retina display.',
    },
    {
      id: 107,
      type: 'accessory',
      name: 'Beats Flex Wireless Earphones',
      brand: 'Beats',
      price: 49.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/beats-headphones.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['1 year warranty'],
      stock: 50,
      description:
        'The Beats Flex Wireless Earphones offer a comfortable and versatile audio experience. With magnetic earbuds and up to 12 hours of battery life, they are ideal for everyday use.',
    },
    {
      id: 108,
      type: 'accessory',
      name: 'iPhone 12 Silicone Case with MagSafe Plum',
      brand: 'Apple',
      price: 29.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/iphone-silicone-case.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 months warranty'],
      stock: 69,
      description:
        'The iPhone 12 Silicone Case with MagSafe in Plum is a stylish and protective case designed for the iPhone 12. It features MagSafe technology for easy attachment of accessories.',
    },
    {
      id: 109,
      type: 'accessory',
      name: 'Monopod',
      brand: 'TechGear',
      price: 19.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/monopod.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['1 year warranty'],
      stock: 48,
      description:
        'The Monopod is a versatile camera accessory for stable and adjustable shooting. Perfect for capturing selfies, group photos, and videos with ease.',
    },
    {
      id: 110,
      type: 'accessory',
      name: 'Selfie Lamp with iPhone',
      brand: 'GadgetMaster',
      price: 14.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/ring-light.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['Lifetime warranty'],
      stock: 58,
      description:
        'The Selfie Lamp with iPhone is a portable and adjustable LED light designed to enhance your selfies and video calls. Attach it to your iPhone for well-lit photos.',
    },
    {
      id: 111,
      type: 'accessory',
      name: 'Selfie Stick Monopod',
      brand: 'SnapTech',
      price: 12.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/selfie-stick.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 year warranty'],
      stock: 11,
      description:
        'The Selfie Stick Monopod is a extendable and foldable device for capturing the perfect selfie or group photo. Compatible with smartphones and cameras.',
    },
    {
      id: 112,
      type: 'accessory',
      name: 'TV Studio Camera Pedestal',
      brand: 'ProVision',
      price: 499.99,
      category: 'Mobile Accessories',
      color: 'Grey',
      image: 'assets/accessories/camera-tripod.jpg',
      cpu: '',
      ram: '',
      storage: '',
      display: '',
      variants: ['3 months warranty'],
      stock: 15,
      description:
        'The TV Studio Camera Pedestal is a professional-grade camera support system for smooth and precise camera movements in a studio setting. Ideal for broadcast and production.',
    },
  ];

  constructor() {
    this.products = this.loadFromStorage();
    this.saveToStorage(this.products);
  }

  private copyDefaultProducts(): ProductModel[] {
    const copy: ProductModel[] = [];
    for (let i = 0; i < this.defaultProducts.length; i++) {
      const original = this.defaultProducts[i];
      copy.push({
        id: original.id,
        type: original.type,
        name: original.name,
        brand: original.brand,
        price: original.price,
        category: original.category,
        color: original.color,
        image: original.image,
        photos: this.photosOf(original),
        cpu: original.cpu,
        ram: original.ram,
        storage: original.storage,
        display: original.display,
        variants: original.variants.slice(),
        stock: original.stock,
        description: original.description,
      });
    }
    return copy;
  }

  private loadFromStorage(): ProductModel[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return this.copyDefaultProducts();
      }
      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed) || parsed.length === 0 || !('image' in parsed[0])) {
        return this.copyDefaultProducts();
      }

      const cleaned: ProductModel[] = [];
      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        const variantList: string[] = [];
        if (Array.isArray(item.variants)) {
          for (let j = 0; j < item.variants.length; j++) {
            variantList.push(String(item.variants[j]));
          }
        }
        item.variants = variantList;
        cleaned.push(item);
      }
      return cleaned;
    } catch {
      return this.copyDefaultProducts();
    }
  }

  private saveToStorage(list: ProductModel[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch {
      return false;
    }
  }

  getAllProducts(): ProductModel[] {
    return this.products;
  }

  getByType(type: ProductType): ProductModel[] {
    const matches: ProductModel[] = [];
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].type === type) {
        matches.push(this.products[i]);
      }
    }
    return matches;
  }

  getProductById(id: number): ProductModel | undefined {
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === id) {
        return this.products[i];
      }
    }
    return undefined;
  }

  getBrands(): string[] {
    const brandList: string[] = [];
    for (let i = 0; i < this.products.length; i++) {
      const brand = this.products[i].brand;
      if (!brandList.includes(brand)) {
        brandList.push(brand);
      }
    }
    brandList.sort();
    return brandList;
  }

  /**
   * An option can carry its own price in brackets, e.g. "White ($405)".
   * If it does, use that price. If not, use the normal product price.
   */
  fullPriceOf(product: ProductModel, variant: string): number {
    const start = variant.indexOf('($');
    const end = variant.indexOf(')', start);
    if (start === -1 || end === -1) {
      return product.price;
    }
    const optionPrice = Number(variant.substring(start + 2, end).replace(',', ''));
    if (optionPrice > 0) {
      return optionPrice;
    }
    return product.price;
  }

  discountOf(product: ProductModel): number {
    if (product.discount === undefined || product.discount === null) {
      return 0;
    }
    return product.discount;
  }

  /** What the customer pays: the full price minus the sale discount. */
  priceOf(product: ProductModel, variant: string): number {
    const fullPrice = this.fullPriceOf(product, variant);
    const price = (fullPrice * (100 - this.discountOf(product))) / 100;
    return Math.round(price * 100) / 100;
  }

  salePrice(product: ProductModel): number {
    return this.priceOf(product, '');
  }

  photosOf(product: ProductModel): string[] {
    if (product.photos !== undefined && product.photos.length > 0) {
      return product.photos.slice();
    }
    if (product.image !== '') {
      return [product.image];
    }
    return [];
  }

  stockOf(id: number): number {
    const product = this.getProductById(id);
    if (product === undefined) {
      return 0;
    }
    return product.stock;
  }

  reduceStock(id: number, quantity: number) {
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === id) {
        this.products[i].stock = this.products[i].stock - quantity;
      }
    }
    this.saveToStorage(this.products);
  }

  addProduct(product: ProductModel): boolean {
    let highestId = 0;
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id > highestId) {
        highestId = this.products[i].id;
      }
    }
    product.id = highestId + 1;

    this.products.push(product);
    if (!this.saveToStorage(this.products)) {
      this.products.pop();
      return false;
    }
    return true;
  }

  updateProduct(updatedProduct: ProductModel): boolean {
    const newList: ProductModel[] = [];
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id === updatedProduct.id) {
        newList.push(updatedProduct);
      } else {
        newList.push(this.products[i]);
      }
    }
    if (!this.saveToStorage(newList)) {
      return false;
    }
    this.products = newList;
    return true;
  }

  deleteProduct(id: number) {
    const remaining: ProductModel[] = [];
    for (let i = 0; i < this.products.length; i++) {
      if (this.products[i].id !== id) {
        remaining.push(this.products[i]);
      }
    }
    this.products = remaining;
    this.saveToStorage(this.products);
  }

  resetToDefault() {
    this.products = this.copyDefaultProducts();
    this.saveToStorage(this.products);
  }

  stockValue(): number {
    let total = 0;
    for (let i = 0; i < this.products.length; i++) {
      total = total + this.products[i].price * this.products[i].stock;
    }
    return total;
  }
}
