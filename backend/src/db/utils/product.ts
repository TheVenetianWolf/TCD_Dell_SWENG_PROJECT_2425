import {ProductData} from "../product.model";

// Get all products
export const fetchAllProducts = async () => {
  try {
    return await ProductData.find({});
  } catch (error) {
    throw new Error(error as any);
  }
};

// Get a single product by ID
export const fetchProductById = async (id: string) => {
  try {
    return await ProductData.findById(id);
  } catch (error) {
    throw new Error(error as any);
  }
};

// Add a new product
export const createProduct = async (productData: any) => {
  try {
    return await ProductData.create(productData);
  } catch (error) {
    throw new Error(error as any);
  }
};

// Update a product by ID
export const modifyProduct = async (id: string, updateData: any) => {
  try {
    return await ProductData.findByIdAndUpdate(id, updateData, { new: true });
  } catch (error) {
    throw new Error(error as any);
  }
};

// Delete a product by ID
export const removeProduct = async (id: string) => {
  try {
    return await ProductData.findByIdAndDelete(id);
  } catch (error) {
    throw new Error(error as any);
  }
};
