export interface User {
  uid: string;
  username?: string;
  email: string;
  avatar?: string;
  photo_url?: string;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string;
  description: string;
  createdAt?: string;
}

export interface TryOnRecord {
  id: string;
  userId: string;
  productId: string;
  inputPhoto: string;
  productImage: string;
  outputPhoto: string;
  createdAt: string;
}
